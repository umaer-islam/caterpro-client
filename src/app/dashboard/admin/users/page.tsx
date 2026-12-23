"use client";

import { Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StyledSelect } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import type { UserProfile, UserRole, UserStatus } from "@/lib/types";

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.users.listAdmin({
        search: search || undefined,
        role: roleFilter || undefined,
        limit: 50,
      });
      setUsers(res.items);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load users",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, showToast]);

  useEffect(() => {
    let active = true;
    api.users
      .listAdmin({
        search: search || undefined,
        role: roleFilter || undefined,
        limit: 50,
      })
      .then((res) => {
        if (active) setUsers(res.items);
      })
      .catch((err) => {
        if (active) {
          showToast(
            err instanceof Error ? err.message : "Failed to load users",
            "error"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, roleFilter, showToast]);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    setBusyId(userId);
    try {
      await api.users.updateRole(userId, role);
      showToast(`User role updated to ${role}`, "success");
      await loadUsers();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update role",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusToggle = async (userId: string, current: UserStatus) => {
    const next: UserStatus = current === "active" ? "suspended" : "active";
    setBusyId(userId);
    try {
      await api.users.updateStatus(userId, next);
      showToast(`Account ${next}`, "success");
      await loadUsers();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update status",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          Users &amp; Manager Authorization
        </h1>
        <p className="text-sm text-stone-500">
          Authorize catering managers, update user roles, and manage account access. All changes are audit logged.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-60">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search by name, email, or business..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
          />
        </div>
        <StyledSelect
          value={roleFilter}
          onValueChange={setRoleFilter}
          placeholder="All Roles"
          className="w-40"
          options={[
            { value: "", label: "All Roles" },
            { value: "customer", label: "Customer" },
            { value: "manager", label: "Manager" },
            { value: "admin", label: "Admin" },
          ]}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
              <tr>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, r) => (
                  <tr key={r}>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-40 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-6 w-20 rounded-full" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-5 w-16 rounded-full" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-8 w-24 rounded-xl" /></td>
                  </tr>
                ))
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-stone-900">{u.name}</p>
                      <p className="text-xs text-stone-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <StyledSelect
                        value={u.role}
                        disabled={busyId === u.id}
                        onValueChange={(val) =>
                          void handleRoleChange(u.id, val as UserRole)
                        }
                        className="h-8 w-32 text-xs font-semibold"
                        options={[
                          { value: "customer", label: "Customer" },
                          { value: "manager", label: "Manager" },
                          { value: "admin", label: "Admin" },
                        ]}
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        tone={u.status === "active" ? "emerald" : "rose"}
                      >
                        {u.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Button
                        variant={u.status === "active" ? "outline" : "secondary"}
                        size="sm"
                        loading={busyId === u.id}
                        onClick={() => void handleStatusToggle(u.id, u.status)}
                      >
                        {u.status === "active" ? "Suspend" : "Activate"}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
