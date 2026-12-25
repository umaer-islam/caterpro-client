"use client";

import { usePathname } from "next/navigation";
import GradualBlur from "@/components/react-bits/GradualBlur";

/**
 * Progressive edge blur along the top and bottom viewport edges on public
 * scrolling pages. Automatically hides at scroll boundaries and disables
 * itself on the full-height /assistant workspace so the chat composer stays
 * razor sharp.
 */
export function PublicGradualBlur() {
  const pathname = usePathname();

  if (pathname === "/assistant") return null;

  return (
    <>
      <GradualBlur
        target="page"
        position="top"
        height="9rem"
        strength={1.5}
        layers={7}
        curve="bezier"
        exponential
        autoHide
        zIndex={35}
      />
      <GradualBlur
        target="page"
        position="bottom"
        height="8rem"
        strength={1.4}
        layers={7}
        curve="bezier"
        exponential
        autoHide
        zIndex={25}
      />
    </>
  );
}
