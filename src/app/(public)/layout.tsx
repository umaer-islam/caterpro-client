import { FloatingChatHead } from "@/components/ai/FloatingChatHead";
import { Navbar } from "@/components/layout/Navbar";
import { PublicFooterGate } from "@/components/layout/PublicFooterGate";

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
      <FloatingChatHead />
    </div>
  );
}
