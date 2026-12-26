"use client";

import { Search, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { StyledSelect } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import type { PaginationMeta, UserProfile, UserRole, UserStatus } from "@/lib/types";

const DEFAULT_LIMIT = 12;

export default function AdminUsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.users.listAdmin({
        search: search || undefined,
        role: roleFilter || undefined,
        page,
        limit,
      });
      setUsers(res.items);
      setPagination(res.pagination);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load users",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, page, limit, showToast]);

  useEffect(() => {
    let active = true;
    api.users
      .listAdmin({
        search: search || undefined,
        role: roleFilter || undefined,
        page,
        limit,
      })
      .then((res) => {
        if (!active) return;
        setUsers(res.items);
        setPagination(res.pagination);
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
  }, [search, roleFilter, page, limit, showToast]);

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
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          Users &amp; Manager Authorization
        </h1>
        <p className="text-sm text-stone-500">
          Authorize catering managers, update user roles, and manage account
          access. All changes are audit logged.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search by name, email, or business..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-xl border border-stone-300 bg-white pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
          />
        </div>
        <StyledSelect
          value={roleFilter}
          onValueChange={(v) => {
            setRoleFilter(v);
            setPage(1);
          }}
          placeholder="All Roles"
          className="w-full sm:w-44"
          options={[
            { value: "", label: "All Roles" },
            { value: "customer", label: "Customer" },
            { value: "manager", label: "Manager" },
            { value: "admin", label: "Admin" },
          ]}
        />
      </div>

      {loading ? (
        <Card className="space-y-3 p-4 sm:p-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </Card>
      ) : users.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No users found"
          description="Try clearing your search or role filter."
        />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {users.map((u) => (
              <Card key={u.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-stone-900">{u.name}</p>
                    <p className="truncate text-xs text-stone-500">{u.email}</p>
                  </div>
                  <Badge tone={u.status === "active" ? "emerald" : "rose"}>
                    {u.status}
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-2.5">
                  <StyledSelect
                    value={u.role}
                    disabled={busyId === u.id}
                    onValueChange={(val) =>
                      void handleRoleChange(u.id, val as UserRole)
                    }
                    className="h-9 flex-1 min-w-[120px] text-xs font-semibold"
                    options={[
                      { value: "customer", label: "Customer" },
                      { value: "manager", label: "Manager" },
                      { value: "admin", label: "Admin" },
                    ]}
                  />
                  <Button
                    variant={u.status === "active" ? "outline" : "secondary"}
                    size="sm"
                    loading={busyId === u.id}
                    onClick={() => void handleStatusToggle(u.id, u.status)}
                  >
                    {u.status === "active" ? "Suspend" : "Activate"}
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop Table */}
          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
                  <tr>
                    <th className="whitespace-nowrap px-5 py-3.5">User</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Role</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Status</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-stone-50/60">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-stone-900">{u.name}</p>
                        <p className="text-xs text-stone-500">{u.email}</p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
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
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <Badge tone={u.status === "active" ? "emerald" : "rose"}>
                          {u.status}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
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
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Pagination
            pagination={pagination}
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
            limitOptions={[12, 24, 50]}
            itemLabel="users"
            disabled={loading}
          />
        </>
      )}
    </div>
  );
}
