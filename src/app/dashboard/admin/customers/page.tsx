"use client";

import { Search, Users } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { StyledSelect } from "@/components/ui/select";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { PaginationMeta, UserProfile, UserRole } from "@/lib/types";

const DEFAULT_LIMIT = 12;

export default function AdminCustomersPage() {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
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
  const [selected, setSelected] = useState<UserProfile | null>(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.users.listAdmin({
        role: "customer",
        search: search || undefined,
        page,
        limit,
      });
      setCustomers(res.items);
      setPagination(res.pagination);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load customers",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [search, page, limit, showToast]);

  useEffect(() => {
    let active = true;
    api.users
      .listAdmin({
        role: "customer",
        search: search || undefined,
        page,
        limit,
      })
      .then((res) => {
        if (!active) return;
        setCustomers(res.items);
        setPagination(res.pagination);
      })
      .catch((err) => {
        if (active) {
          showToast(
            err instanceof Error ? err.message : "Failed to load customers",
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
  }, [search, page, limit, showToast]);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    setBusyId(userId);
    try {
      await api.users.updateRole(userId, role);
      showToast(`Customer promoted to ${role}`, "success");
      await loadCustomers();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to change role",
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
          Manage Customers
        </h1>
        <p className="text-sm text-stone-500">
          View registered customers, search by name or email, inspect profiles,
          and promote eligible accounts to Manager or Admin.
        </p>
      </div>

      <div className="relative w-full max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
        <input
          type="text"
          placeholder="Search customers by name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="h-10 w-full rounded-xl border border-stone-300 bg-white pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
        />
      </div>

      {loading ? (
        <TableSkeleton rows={6} columns={5} />
      ) : customers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No customers found"
          description="Registered customer accounts will appear here."
        />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {customers.map((c) => (
              <Card key={c.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-bold text-stone-900">{c.name}</p>
                    <p className="truncate text-xs text-stone-500">{c.email}</p>
                    {c.phone && (
                      <p className="mt-0.5 text-xs text-stone-500">{c.phone}</p>
                    )}
                  </div>
                  <Badge tone={c.status === "active" ? "emerald" : "rose"}>
                    {c.status}
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-2.5">
                  <StyledSelect
                    value={c.role}
                    disabled={busyId === c.id}
                    onValueChange={(val) =>
                      void handleRoleChange(c.id, val as UserRole)
                    }
                    className="h-9 flex-1 min-w-[120px] text-xs font-semibold"
                    options={[
                      { value: "customer", label: "Customer" },
                      { value: "manager", label: "Manager" },
                      { value: "admin", label: "Admin" },
                    ]}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelected(c)}
                  >
                    Profile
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
                    <th className="whitespace-nowrap px-5 py-3.5">Customer</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Phone</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Status</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Change Role</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {customers.map((c) => (
                    <tr key={c.id} className="hover:bg-stone-50/60">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-stone-900">{c.name}</p>
                        <p className="text-xs text-stone-500">{c.email}</p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-stone-600">
                        {c.phone || "—"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <Badge tone={c.status === "active" ? "emerald" : "rose"}>
                          {c.status}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <StyledSelect
                          value={c.role}
                          disabled={busyId === c.id}
                          onValueChange={(val) =>
                            void handleRoleChange(c.id, val as UserRole)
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
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelected(c)}
                        >
                          View Profile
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
            itemLabel="customers"
            disabled={loading}
          />
        </>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || "Customer Info"}
        description={selected?.email}
      >
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between gap-3 border-b border-stone-100 pb-2">
              <span className="text-stone-500">Role</span>
              <Badge tone="amber">{selected.role}</Badge>
            </div>
            <div className="flex justify-between gap-3 border-b border-stone-100 pb-2">
              <span className="text-stone-500">Status</span>
              <Badge tone={selected.status === "active" ? "emerald" : "rose"}>
                {selected.status}
              </Badge>
            </div>
            <div className="flex justify-between gap-3 border-b border-stone-100 pb-2">
              <span className="text-stone-500">Phone</span>
              <span>{selected.phone || "Not provided"}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-stone-500">Joined</span>
              <span>{selected.createdAt ? formatDate(selected.createdAt) : "—"}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
