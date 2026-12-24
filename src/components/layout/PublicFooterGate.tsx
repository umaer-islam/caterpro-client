"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/layout/Footer";

export function PublicFooterGate() {
  const pathname = usePathname();
  if (pathname === "/assistant") return null;
  return <Footer />;
}
