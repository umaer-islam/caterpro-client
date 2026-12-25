import { FloatingChatHead } from "@/components/ai/FloatingChatHead";
import { Navbar } from "@/components/layout/Navbar";
import { PublicFooterGate } from "@/components/layout/PublicFooterGate";
import { PublicGradualBlur } from "@/components/layout/PublicGradualBlur";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <PublicFooterGate />
      <PublicGradualBlur />
      <FloatingChatHead />
    </div>
  );
}
