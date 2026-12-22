"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type { CateringPackage, PackageStatus } from "@/lib/types";

export default function AdminPackagesPage() {
  const { showToast } = useToast();
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPackages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.packages.search({ includeAll: true, limit: 50 });
      setPackages(res.items);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load packages",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    api.packages
      .search({ includeAll: true, limit: 50 })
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
  }, [showToast]);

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          Platform Packages Oversight
        </h1>
        <p className="text-sm text-stone-500">
          Review and moderate published, draft, or archived catering packages.
        </p>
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
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-stone-500">
                    Loading packages...
                  </td>
                </tr>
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
                    <td className="px-5 py-3.5 flex gap-2">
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
