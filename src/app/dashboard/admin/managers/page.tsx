"use client";

import { ChefHat, Package, Plus, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type {
  Booking,
  CateringPackage,
  UserProfile,
  UserStatus,
} from "@/lib/types";

export default function AdminManagersPage() {
  const { showToast } = useToast();
  const [managers, setManagers] = useState<UserProfile[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [promoteOpen, setPromoteOpen] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");

  const [detailManager, setDetailManager] = useState<UserProfile | null>(null);
  const [mgrPackages, setMgrPackages] = useState<CateringPackage[]>([]);
  const [mgrBookings, setMgrBookings] = useState<Booking[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const loadManagers = useCallback(async () => {
    setLoading(true);
    try {
      const [mgrRes, custRes] = await Promise.all([
        api.users.listAdmin({
          role: "manager",
          search: search || undefined,
          limit: 100,
        }),
        api.users.listAdmin({ role: "customer", limit: 100 }),
      ]);
      setManagers(mgrRes.items);
      setCustomers(custRes.items);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load managers",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [search, showToast]);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.users.listAdmin({
        role: "manager",
        search: search || undefined,
        limit: 100,
      }),
      api.users.listAdmin({ role: "customer", limit: 100 }),
    ])
      .then(([mgrRes, custRes]) => {
        if (!active) return;
        setManagers(mgrRes.items);
        setCustomers(custRes.items);
      })
      .catch((err) => {
        if (active) {
          showToast(
            err instanceof Error ? err.message : "Failed to load managers",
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
  }, [search, showToast]);

  const handleStatusToggle = async (manager: UserProfile) => {
    const next: UserStatus =
      manager.status === "active" ? "suspended" : "active";
    setBusyId(manager.id);
    try {
      await api.users.updateStatus(manager.id, next);
      showToast(
        `Manager account ${next === "active" ? "activated" : "deactivated"}`,
        "success"
      );
      await loadManagers();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update status",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleAuthorizeManager = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) return;
    setBusyId(selectedCustomerId);
    try {
      await api.users.updateRole(selectedCustomerId, "manager");
      showToast("Customer authorized as Catering Manager", "success");
      setPromoteOpen(false);
      setSelectedCustomerId("");
      await loadManagers();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Authorization failed",
        "error"
      );
    } finally {
      setBusyId(null);
    }
  };

  const openManagerDetails = async (manager: UserProfile) => {
    setDetailManager(manager);
    setDetailLoading(true);
    try {
      const [pkgRes, bookRes] = await Promise.all([
        api.packages.search({ includeAll: true, limit: 100 }),
        api.bookings.listAdmin({ managerId: manager.id, limit: 50 }),
      ]);
      setMgrPackages(pkgRes.items.filter((p) => p.managerId === manager.id));
      setMgrBookings(bookRes.items);
    } catch {
      setMgrPackages([]);
      setMgrBookings([]);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Manage Catering Managers
          </h1>
          <p className="text-sm text-stone-500">
            Authorize new catering managers, review business details, toggle
            account status, and inspect associated packages &amp; bookings.
          </p>
        </div>
        <Button onClick={() => setPromoteOpen(true)}>
          <Plus className="h-4 w-4" />
          Authorize Manager
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
        <input
          type="text"
          placeholder="Search managers by name, email, or business..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-2xl bg-white" />
      ) : managers.length === 0 ? (
        <EmptyState
          icon={<ChefHat className="h-6 w-6" />}
          title="No catering managers found"
          description="Authorize a registered customer account to onboard them as a Catering Manager."
          action={
            <Button onClick={() => setPromoteOpen(true)}>
              Authorize Manager
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {managers.map((m) => (
            <Card key={m.id} className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-stone-900">
                      {m.businessName || m.name}
                    </h3>
                    <p className="text-xs text-stone-500">
                      Manager: {m.name} • {m.email}
                    </p>
                    {m.phone && (
                      <p className="mt-1 text-xs text-stone-600">
                        Phone: {m.phone}
                      </p>
                    )}
                    {m.businessAddress && (
                      <p className="mt-0.5 text-xs text-stone-500">
                        {m.businessAddress}
                      </p>
                    )}
                  </div>
                  <Badge tone={m.status === "active" ? "emerald" : "rose"}>
                    {m.status}
                  </Badge>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-100 pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void openManagerDetails(m)}
                >
                  View Details &amp; Packages
                </Button>
                <Button
                  variant={m.status === "active" ? "danger" : "secondary"}
                  size="sm"
                  loading={busyId === m.id}
                  onClick={() => void handleStatusToggle(m)}
                >
                  {m.status === "active" ? "Deactivate" : "Activate"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Authorize Manager Modal */}
      <Modal
        open={promoteOpen}
        onClose={() => setPromoteOpen(false)}
        title="Authorize Catering Manager"
        description="Select a registered customer account to grant Catering Manager permissions. Action is audit logged."
      >
        <form onSubmit={handleAuthorizeManager} className="space-y-4">
          <select
            required
            value={selectedCustomerId}
            onChange={(e) => setSelectedCustomerId(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="">Select customer account...</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.email})
              </option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPromoteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={busyId === selectedCustomerId && Boolean(selectedCustomerId)}
            >
              Authorize as Manager
            </Button>
          </div>
        </form>
      </Modal>

      {/* Manager Details Modal */}
      <Modal
        open={Boolean(detailManager)}
        onClose={() => setDetailManager(null)}
        title={detailManager?.businessName || detailManager?.name || "Manager"}
        description={detailManager?.email}
        maxWidth="max-w-3xl"
      >
        {detailManager && (
          <div className="space-y-5 text-sm">
            {detailManager.businessDescription && (
              <p className="rounded-xl bg-stone-50 p-3 text-stone-700">
                {detailManager.businessDescription}
              </p>
            )}
            {detailLoading ? (
              <div className="h-32 animate-pulse rounded-xl bg-stone-100" />
            ) : (
              <>
                <div>
                  <h4 className="flex items-center gap-1.5 font-bold text-stone-900">
                    <Package className="h-4 w-4 text-amber-700" />
                    Associated Packages ({mgrPackages.length})
                  </h4>
                  {mgrPackages.length === 0 ? (
                    <p className="mt-1 text-xs text-stone-500">
                      No packages created yet.
                    </p>
                  ) : (
                    <div className="mt-2 space-y-2">
                      {mgrPackages.map((p) => (
                        <div
                          key={p._id}
                          className="flex items-center justify-between rounded-xl border border-stone-200 px-3 py-2 text-xs"
                        >
                          <span className="font-semibold text-stone-900">
                            {p.title}
                          </span>
                          <span className="text-stone-600">
                            {formatBDT(p.pricePerPerson)} / person · {p.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="font-bold text-stone-900">
                    Associated Bookings ({mgrBookings.length})
                  </h4>
                  {mgrBookings.length === 0 ? (
                    <p className="mt-1 text-xs text-stone-500">
                      No bookings received yet.
                    </p>
                  ) : (
                    <div className="mt-2 space-y-2">
                      {mgrBookings.map((b) => (
                        <div
                          key={b._id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 px-3 py-2 text-xs"
                        >
                          <span>
                            <strong className="font-mono">{b.bookingCode}</strong>{" "}
                            · {b.customerName} ({formatDate(b.eventDate)})
                          </span>
                          <span className="font-semibold text-amber-800">
                            {formatBDT(b.totalAmount)} · {b.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
