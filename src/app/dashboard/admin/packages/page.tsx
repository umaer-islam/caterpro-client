"use client";

import { Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { StyledSelect } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { CateringPackage, PackageStatus } from "@/lib/types";

export default function AdminPackagesPage() {
  const { showToast } = useToast();
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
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
        limit: 50,
      });
      setPackages(res.items);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load packages",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    let active = true;
    api.packages
      .search({
        includeAll: true,
        search: search || undefined,
        status: (statusFilter || undefined) as PackageStatus | undefined,
        limit: 50,
      })
      .then((res) => {
        if (active) setPackages(res.items);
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
  }, [search, statusFilter, showToast]);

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
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          Platform Packages Oversight
        </h1>
        <p className="text-sm text-stone-500">
          Search, inspect embedded menus, moderate visibility, or remove
          inappropriate catering packages.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-60">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search packages or dishes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <StyledSelect
          value={statusFilter}
          onValueChange={setStatusFilter}
          placeholder="All Statuses"
          className="w-44"
          options={[
            { value: "", label: "All Statuses" },
            { value: "published", label: "Published" },
            { value: "draft", label: "Draft" },
            { value: "archived", label: "Archived" },
          ]}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs font-bold uppercase text-stone-500">
              <tr>
                <th className="px-5 py-3.5">Package</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Rate</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, r) => (
                  <tr key={r}>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-44 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-28 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-4 w-20 rounded-md" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-5 w-20 rounded-full" /></td>
                    <td className="px-5 py-3.5"><Skeleton className="h-8 w-24 rounded-xl" /></td>
                  </tr>
                ))
              ) : (
                packages.map((pkg) => (
                  <tr key={pkg._id}>
                    <td className="px-5 py-3.5 font-bold text-stone-900">
                      {pkg.title}
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">
                      {pkg.categoryName}
                    </td>
                    <td className="px-5 py-3.5 font-semibold">
                      {formatBDT(pkg.pricePerPerson)}
                    </td>
                    <td className="px-5 py-3.5">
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
                    <td className="px-5 py-3.5 flex flex-wrap gap-2">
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
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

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
                  <div className="flex items-center justify-between">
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
        onClose={() => setDeletingPkg(null)}
        title="Remove Catering Package?"
        description={
          deletingPkg
            ? `Are you sure you want to remove "${deletingPkg.title}" from CaterPro?`
            : ""
        }
        confirmLabel="Remove Package"
        loading={deleting}
        onConfirm={async () => {
          if (!deletingPkg) return;
          setDeleting(true);
          try {
            await handleDelete(deletingPkg._id);
          } finally {
            setDeleting(false);
            setDeletingPkg(null);
          }
        }}
      />
    </div>
  );
}
