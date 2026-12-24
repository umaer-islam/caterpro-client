import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { getAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardIndexPage() {
  const auth = await getAuth();
  const reqHeaders = await headers();
  const session = await auth.api.getSession({ headers: reqHeaders });

  if (!session?.user) {
    redirect("/login");
  }

  let role = (session.user as { role?: string }).role || "customer";

  try {
    const tokenRes = await auth.api.getToken({ headers: reqHeaders });
    if (tokenRes?.token) {
      const profile = await api.users.getMe(tokenRes.token);
      role = profile.role;
    }
  } catch {
    // Fallback to session role if backend is temporarily unreachable
  }

  if (role === "admin") redirect("/dashboard/admin");
  if (role === "manager") redirect("/dashboard/manager");
  redirect("/dashboard/customer");
}
