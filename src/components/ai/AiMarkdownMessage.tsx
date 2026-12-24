"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Normalizes messy single-line AI replies into clean Markdown blocks:
 * - Strips ugly raw 24-char MongoDB ObjectIds like "(ID: 6b2b8e...)"
 * - Splits inline numbered lists (": 1. Foo ... 2. Bar ...") onto separate lines
 */
function normalizeMarkdown(raw: string): string {
  let text = raw.replace(/\r\n/g, "\n").trim();

  // Remove inline MongoDB IDs from prose (clickable package cards live right below)
  text = text.replace(/\s*\((?:ID|id):\s*[a-f0-9]{12,32}\)/g, "");
  text = text.replace(/\s*`?(?:ID|id):\s*[a-f0-9]{24}`?/g, "");

  // Ensure inline numbered items after ':' or sentence end start on a new line
  text = text.replace(/([:.?!—])\s+(\d+)\.\s+(?=[A-Z*])/g, "$1\n\n$2. ");

  // Ensure closing policy/summary sentences after a numbered block get breathing room
  text = text.replace(
    /(\.\s+)(Total cost is calculated|No advance|Note:|Recommendation:|Tip:|Let me know)/g,
    ".\n\n$2"
  );

  return text;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Matches: [label](url), **bold**, `code`, *italic*, BDT amounts
  const tokenRegex =
    /(\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*|(BDT\s[\d,]+(?:\.\d+)?))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const key = `${keyPrefix}-${tokenIdx++}`;

    if (match[2] && match[3]) {
      const label = match[2];
      const href = match[3];
      const isSafeRelative = href.startsWith("/") && !href.startsWith("//");
      const isSafeHttp =
        href.startsWith("https://") || href.startsWith("http://");

      if (isSafeRelative) {
        nodes.push(
          <Link
            key={key}
            href={href}
            className="font-semibold text-amber-800 underline decoration-amber-400/70 underline-offset-2 hover:text-amber-900 dark:text-amber-300"
          >
            {label}
          </Link>
        );
      } else if (isSafeHttp) {
        nodes.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-amber-800 underline decoration-amber-400/70 underline-offset-2 hover:text-amber-900 dark:text-amber-300"
          >
            {label}
          </a>
        );
      } else {
        nodes.push(label);
      }
    } else if (match[4]) {
      nodes.push(
        <strong
          key={key}
          className="font-semibold text-stone-900 dark:text-stone-100"
        >
          {renderInline(match[4], key)}
        </strong>
      );
    } else if (match[5]) {
      nodes.push(
        <code
          key={key}
          className="rounded-md bg-stone-100 px-1.5 py-0.5 font-mono text-[11.5px] font-medium text-amber-900 dark:bg-stone-800 dark:text-amber-300"
        >
          {match[5]}
        </code>
      );
    } else if (match[6]) {
      nodes.push(
        <em key={key} className="italic text-stone-700 dark:text-stone-300">
          {match[6]}
        </em>
      );
    } else if (match[7]) {
      nodes.push(
        <span
          key={key}
          className="font-semibold tabular-nums text-amber-800 dark:text-amber-300"
        >
          {match[7]}
        </span>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function splitTableRow(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

/**
 * Formats an inline numbered item body like:
 * "Holud Evening Street-Food Feast — BDT 780 per person, minimum 60 guests (max 600). Best for wedding; dietary tags: halal."
 * into a clean title + scannable detail lines when an em-dash separator exists.
 */
function splitStructuredItem(rawTitle: string): {
  title: string;
  subDetails: string[];
} {
  const dashMatch = rawTitle.match(/^(.+?)\s+[—–-]\s+(.+)$/);
  if (!dashMatch) {
    return { title: rawTitle, subDetails: [] };
  }
  const title = dashMatch[1].trim();
  const rest = dashMatch[2].trim();
  // Split neatly on sentence boundaries and semicolons for readability
  const parts = rest
    .split(/(?<=[a-z0-9)])\.\s+|;\s+/i)
    .map((s) => s.trim().replace(/\.$/, ""))
    .filter(Boolean);
  return { title, subDetails: parts };
}

/**
 * XSS-safe React Markdown renderer for CaterPro Assistant replies.
 * Supports headings, Markdown tables, auto-split inline numbered lists,
 * structured bullets, blockquotes, bold/italic/code, BDT emphasis, and safe links.
 */
export function AiMarkdownMessage({ content }: { content: string }) {
  const lines = normalizeMarkdown(content).split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i += 1;
      continue;
    }

    // Markdown Table (| H1 | H2 | followed by | --- | --- |)
    if (
      line.startsWith("|") &&
      i + 1 < lines.length &&
      /^\|?[\s:-]+\|[\s|:-]+\|?$/.test(lines[i + 1].trim())
    ) {
      const headers = splitTableRow(line);
      i += 2; // Skip header + separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }

      blocks.push(
        <div
          key={`tbl-${i}`}
          className="overflow-x-auto rounded-2xl border border-stone-200/90 bg-white dark:border-stone-800 dark:bg-stone-900/60"
        >
          <table className="w-full min-w-[460px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-stone-200/80 bg-stone-50/90 dark:border-stone-800 dark:bg-stone-800/70">
                {headers.map((header, hIdx) => (
                  <th
                    key={hIdx}
                    className="whitespace-nowrap px-3.5 py-2.5 text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400"
                  >
                    {renderInline(header, `th-${i}-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80">
              {rows.map((cells, rIdx) => (
                <tr
                  key={rIdx}
                  className="transition-colors hover:bg-amber-50/40 dark:hover:bg-stone-800/40"
                >
                  {cells.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`px-3.5 py-2.5 align-top leading-snug ${
                        cIdx === 0
                          ? "font-semibold text-stone-900 dark:text-stone-100"
                          : "text-stone-600 dark:text-stone-300"
                      }`}
                    >
                      {renderInline(cell, `td-${i}-${rIdx}-${cIdx}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Heading (#, ##, ###)
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push(
        <h4
          key={`h-${i}`}
          className="pt-2 font-serif text-[16px] font-bold tracking-tight text-stone-900 dark:text-stone-100"
        >
          {renderInline(headingMatch[2], `h-${i}`)}
        </h4>
      );
      i += 1;
      continue;
    }

    // Blockquote (> note)
    if (line.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="rounded-r-xl border-l-2 border-amber-500 bg-amber-50/60 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-stone-700 dark:bg-amber-950/30 dark:text-stone-300"
        >
          {renderInline(quoteLines.join(" "), `bq-${i}`)}
        </blockquote>
      );
      continue;
    }

    // Numbered items (skip blank lines between contiguous numbered entries)
    if (/^\d+\.\s+/.test(line)) {
      const items: Array<{ num: string; title: string; details: string[] }> = [];

      while (i < lines.length) {
        const cur = lines[i].trim();
        if (!cur) {
          // Peek ahead: keep grouping if next non-empty line is another numbered item
          let peek = i + 1;
          while (peek < lines.length && !lines[peek].trim()) peek += 1;
          if (peek < lines.length && /^\d+\.\s+/.test(lines[peek].trim())) {
            i = peek;
            continue;
          }
          break;
        }

        const nextOrdered = cur.match(/^(\d+)\.\s+(.+)$/);
        if (nextOrdered) {
          const parsed = splitStructuredItem(nextOrdered[2]);
          items.push({
            num: nextOrdered[1],
            title: parsed.title,
            details: [...parsed.subDetails],
          });
          i += 1;

          // Collect immediately following bullet lines
          while (i < lines.length) {
            const sub = lines[i].trim();
            const bulletMatch = sub.match(/^[-*•]\s+(.+)$/);
            if (bulletMatch) {
              items[items.length - 1].details.push(bulletMatch[1]);
              i += 1;
            } else {
              break;
            }
          }
        } else {
          break;
        }
      }

      blocks.push(
        <div key={`ol-${i}`} className="space-y-2.5">
          {items.map((item, idx) => (
            <div
              key={`ol-item-${i}-${idx}`}
              className="rounded-2xl border border-stone-200/80 bg-white px-4 py-3.5 transition-colors hover:border-amber-300/80 dark:border-stone-800 dark:bg-stone-900/60"
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-600 text-[11px] font-bold text-white">
                  {item.num}
                </span>
                <p className="text-[14.5px] font-semibold leading-snug text-stone-900 dark:text-stone-100">
                  {renderInline(item.title, `ol-t-${i}-${idx}`)}
                </p>
              </div>
              {item.details.length > 0 && (
                <ul className="mt-2.5 space-y-1.5 pl-8 text-[13px] leading-relaxed text-stone-600 dark:text-stone-300">
                  {item.details.map((detail, dIdx) => (
                    <li
                      key={`ol-d-${i}-${idx}-${dIdx}`}
                      className="flex items-start gap-2"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500/80" />
                      <span>
                        {renderInline(detail, `ol-d-${i}-${idx}-${dIdx}`)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      );
      continue;
    }

    // Bullet list
    if (/^[-*•]\s+/.test(line)) {
      const bullets: string[] = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        const m = cur.match(/^[-*•]\s+(.+)$/);
        if (m) {
          bullets.push(m[1]);
          i += 1;
        } else {
          break;
        }
      }
      blocks.push(
        <ul
          key={`ul-${i}`}
          className="space-y-1.5 pl-1 text-[14px] leading-relaxed text-stone-700 dark:text-stone-300"
        >
          {bullets.map((b, idx) => (
            <li key={`ul-i-${i}-${idx}`} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
              <span>{renderInline(b, `ul-i-${i}-${idx}`)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Horizontal rule
    if (/^[-*_]{3,}$/.test(line)) {
      blocks.push(
        <hr
          key={`hr-${i}`}
          className="border-stone-200/80 dark:border-stone-800"
        />
      );
      i += 1;
      continue;
    }

    // Paragraph
    const paraLines: string[] = [line];
    i += 1;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        /^#{1,3}\s+/.test(next) ||
        /^>/.test(next) ||
        /^\d+\.\s+/.test(next) ||
        /^[-*•]\s+/.test(next) ||
        next.startsWith("|")
      ) {
        break;
      }
      paraLines.push(next);
      i += 1;
    }
    blocks.push(
      <p
        key={`p-${i}`}
        className="text-[14.5px] leading-[1.68] text-stone-700 dark:text-stone-200"
      >
        {renderInline(paraLines.join(" "), `p-${i}`)}
      </p>
    );
  }

  return <div className="space-y-3.5">{blocks}</div>;
}
