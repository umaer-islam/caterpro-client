import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { getAuth } from "@/lib/auth";
import type { UserRole } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await getAuth();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login?redirect=/dashboard");
  }

  const rawRole = (session.user as { role?: string }).role;
  const role: UserRole =
    rawRole === "admin" || rawRole === "manager" ? rawRole : "customer";

  return (
    <DashboardShell
      initialUser={{
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role,
      }}
    >
      {children}
    </DashboardShell>
  );
}
