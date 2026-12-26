"use client";

import { Package, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { StyledSelect } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { CateringPackage, PackageStatus, PaginationMeta } from "@/lib/types";

const DEFAULT_LIMIT = 12;

export default function AdminPackagesPage() {
  const { showToast } = useToast();
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [selectedPkg, setSelectedPkg] = useState<CateringPackage | null>(null);
  const [deletingPkg, setDeletingPkg] = useState<CateringPackage | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadPackages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.packages.search({
        includeAll: true,
        search: search || undefined,
        status: (statusFilter || undefined) as PackageStatus | undefined,
        page,
        limit,
      });
      setPackages(res.items);
      setPagination(res.pagination);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load packages",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page, limit, showToast]);

  useEffect(() => {
    let active = true;
    api.packages
      .search({
        includeAll: true,
        search: search || undefined,
        status: (statusFilter || undefined) as PackageStatus | undefined,
        page,
        limit,
      })
      .then((res) => {
        if (!active) return;
        setPackages(res.items);
        setPagination(res.pagination);
      })
      .catch((err) => {
        if (active) {
          showToast(
            err instanceof Error ? err.message : "Failed to load packages",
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
  }, [search, statusFilter, page, limit, showToast]);

  const setStatus = async (id: string, status: PackageStatus) => {
    try {
      await api.packages.update(id, { status });
      showToast(`Package set to ${status}`, "success");
      await loadPackages();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update package",
        "error"
      );
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.packages.remove(id);
      showToast("Package removed", "success");
      await loadPackages();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Cannot remove package",
        "error"
      );
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          Platform Packages Oversight
        </h1>
        <p className="text-sm text-stone-500">
          Search, inspect embedded menus, moderate visibility, or remove
          inappropriate catering packages.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search packages or dishes..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-10 w-full rounded-xl border border-stone-300 bg-white pl-9 pr-3 text-sm focus:border-amber-600 focus:outline-none"
          />
        </div>
        <StyledSelect
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          placeholder="All Statuses"
          className="w-full sm:w-44"
          options={[
            { value: "", label: "All Statuses" },
            { value: "published", label: "Published" },
            { value: "draft", label: "Draft" },
            { value: "archived", label: "Archived" },
          ]}
        />
      </div>

      {loading ? (
        <Card className="space-y-3 p-4 sm:p-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-xl" />
          ))}
        </Card>
      ) : packages.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No packages found"
          description="Try clearing your search or status filter."
        />
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {packages.map((pkg) => (
              <Card key={pkg._id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-stone-900">
                      {pkg.title}
                    </h3>
                    <p className="text-xs text-stone-500">
                      {pkg.categoryName} · {formatBDT(pkg.pricePerPerson)} / guest
                    </p>
                  </div>
                  <Badge
                    tone={
                      pkg.status === "published"
                        ? "emerald"
                        : pkg.status === "draft"
                          ? "amber"
                          : "neutral"
                    }
                  >
                    {pkg.status}
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-stone-100 pt-2.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedPkg(pkg)}
                  >
                    Menu ({pkg.menuItems.length})
                  </Button>
                  {pkg.status !== "published" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => void setStatus(pkg._id, "published")}
                    >
                      Publish
                    </Button>
                  )}
                  {pkg.status !== "archived" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => void setStatus(pkg._id, "archived")}
                    >
                      Archive
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDeletingPkg(pkg)}
                    aria-label="Remove package"
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" />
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
                    <th className="whitespace-nowrap px-5 py-3.5">Package</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Category</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Rate</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Status</th>
                    <th className="whitespace-nowrap px-5 py-3.5">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {packages.map((pkg) => (
                    <tr key={pkg._id} className="hover:bg-stone-50/60">
                      <td className="px-5 py-3.5 font-bold text-stone-900">
                        {pkg.title}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-stone-600">
                        {pkg.categoryName}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-semibold tabular-nums">
                        {formatBDT(pkg.pricePerPerson)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <Badge
                          tone={
                            pkg.status === "published"
                              ? "emerald"
                              : pkg.status === "draft"
                                ? "amber"
                                : "neutral"
                          }
                        >
                          {pkg.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedPkg(pkg)}
                          >
                            Menu ({pkg.menuItems.length})
                          </Button>
                          {pkg.status !== "published" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => void setStatus(pkg._id, "published")}
                            >
                              Publish
                            </Button>
                          )}
                          {pkg.status !== "archived" && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => void setStatus(pkg._id, "archived")}
                            >
                              Archive
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeletingPkg(pkg)}
                            aria-label="Remove package"
                          >
                            <Trash2 className="h-4 w-4 text-rose-600" />
                          </Button>
                        </div>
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
            itemLabel="packages"
            disabled={loading}
          />
        </>
      )}

      <Modal
        open={Boolean(selectedPkg)}
        onClose={() => setSelectedPkg(null)}
        title={selectedPkg?.title || "Package Details"}
        description={
          selectedPkg
            ? `${selectedPkg.categoryName} • ${formatBDT(selectedPkg.pricePerPerson)} / person (${selectedPkg.minGuests}–${selectedPkg.maxGuests} guests)`
            : undefined
        }
      >
        {selectedPkg && (
          <div className="space-y-4">
            <p className="text-sm text-stone-600">{selectedPkg.description}</p>
            <div className="space-y-2">
              {selectedPkg.menuItems.map((item, idx) => (
                <div
                  key={item._id || idx}
                  className="rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-stone-900">{item.name}</strong>
                    <Badge tone="neutral">{item.course}</Badge>
                  </div>
                  <p className="mt-1 text-stone-600">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingPkg)}
        onClose={() => {
          if (!deleting) setDeletingPkg(null);
        }}
        onConfirm={() => {
          if (!deletingPkg) return;
          setDeleting(true);
          void handleDelete(deletingPkg._id).finally(() => {
            setDeleting(false);
            setDeletingPkg(null);
          });
        }}
        title="Remove Catering Package?"
        description={
          deletingPkg
            ? `Remove "${deletingPkg.title}" from the platform? Packages linked to historical bookings cannot be deleted.`
            : ""
        }
        confirmLabel="Remove Package"
        destructive
        loading={deleting}
      />
    </div>
  );
}
