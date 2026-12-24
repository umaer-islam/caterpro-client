"use client";

import Link from "next/link";
import type { ReactNode } from "react";

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Matches: [label](url), **bold**, `code`, *italic*
  const tokenRegex =
    /(\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*)/g;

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
          className="font-bold text-stone-900 dark:text-stone-100"
        >
          {renderInline(match[4], key)}
        </strong>
      );
    } else if (match[5]) {
      nodes.push(
        <code
          key={key}
          className="rounded-md border border-stone-200/80 bg-white/90 px-1.5 py-0.5 font-mono text-[11px] font-medium text-amber-900 dark:border-stone-700 dark:bg-stone-800 dark:text-amber-300"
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
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

/**
 * Lightweight, XSS-safe React Markdown renderer for CaterPro Assistant replies.
 * Renders paragraphs, headings, numbered lists, bullet lists, bold, italic,
 * inline code chips, and safe links without dangerouslySetInnerHTML.
 */
export function AiMarkdownMessage({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i += 1;
      continue;
    }

    // Heading (#, ##, ###)
    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push(
        <h4
          key={`h-${i}`}
          className="pt-1 font-serif text-base font-bold text-stone-900 dark:text-stone-100"
        >
          {renderInline(headingMatch[2], `h-${i}`)}
        </h4>
      );
      i += 1;
      continue;
    }

    // Numbered item (e.g. "1. **Royal Heritage...**")
    const orderedMatch = line.match(/^(\d+)\.\s+(.+)$/);
    if (orderedMatch) {
      const items: Array<{ num: string; title: string; details: string[] }> = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        const nextOrdered = cur.match(/^(\d+)\.\s+(.+)$/);
        if (nextOrdered) {
          items.push({ num: nextOrdered[1], title: nextOrdered[2], details: [] });
          i += 1;
          // Attach immediately following bullet lines as indented details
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
        <div key={`ol-${i}`} className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={`ol-item-${i}-${idx}`}
              className="rounded-xl border border-stone-200/80 bg-white/80 p-3.5 shadow-2xs dark:border-stone-700/70 dark:bg-stone-900/60"
            >
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-700 text-[11px] font-bold text-white">
                  {item.num}
                </span>
                <p className="font-medium leading-snug text-stone-900 dark:text-stone-100">
                  {renderInline(item.title, `ol-t-${i}-${idx}`)}
                </p>
              </div>
              {item.details.length > 0 && (
                <ul className="mt-2.5 space-y-1.5 pl-7 text-[13px] leading-relaxed text-stone-600 dark:text-stone-300">
                  {item.details.map((detail, dIdx) => (
                    <li
                      key={`ol-d-${i}-${idx}-${dIdx}`}
                      className="flex items-start gap-2"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                      <span>{renderInline(detail, `ol-d-${i}-${idx}-${dIdx}`)}</span>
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

    // Standalone bullet list (-, *, •)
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
          className="space-y-1.5 pl-1 text-[13.5px] leading-relaxed text-stone-700 dark:text-stone-300"
        >
          {bullets.map((b, idx) => (
            <li key={`ul-i-${i}-${idx}`} className="flex items-start gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
              <span>{renderInline(b, `ul-i-${i}-${idx}`)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Paragraph (join contiguous non-structural lines)
    const paraLines: string[] = [line];
    i += 1;
    while (i < lines.length) {
      const next = lines[i].trim();
      if (
        !next ||
        /^#{1,3}\s+/.test(next) ||
        /^\d+\.\s+/.test(next) ||
        /^[-*•]\s+/.test(next)
      ) {
        break;
      }
      paraLines.push(next);
      i += 1;
    }
    blocks.push(
      <p
        key={`p-${i}`}
        className="leading-relaxed text-stone-700 dark:text-stone-200"
      >
        {renderInline(paraLines.join(" "), `p-${i}`)}
      </p>
    );
  }

  return <div className="space-y-3 text-sm">{blocks}</div>;
}
