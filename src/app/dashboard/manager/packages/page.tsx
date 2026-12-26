"use client";

import { Plus, Trash2, Upload } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { StyledSelect } from "@/components/ui/select";
import { ManagerPackagesSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api, uploadImageToCloudinary } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import type {
  Category,
  CateringPackage,
  EmbeddedMenuItem,
  MenuCourse,
  PackageStatus,
  PaginationMeta,
} from "@/lib/types";

const DEFAULT_LIMIT = 9;

const EMPTY_MENU_ITEM = (): EmbeddedMenuItem => ({
  name: "",
  description: "",
  course: "main",
  dietaryTags: ["halal"],
  isSignature: false,
});

export default function ManagerPackagesPage() {
  const { showToast } = useToast();
  const [packages, setPackages] = useState<CateringPackage[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: DEFAULT_LIMIT,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<CateringPackage | null>(null);
  const [viewingMenuPkg, setViewingMenuPkg] = useState<CateringPackage | null>(null);
  const [deletingPkg, setDeletingPkg] = useState<CateringPackage | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [pricePerPerson, setPricePerPerson] = useState(1200);
  const [minGuests, setMinGuests] = useState(50);
  const [maxGuests, setMaxGuests] = useState(500);
  const [eventTypesText, setEventTypesText] = useState("wedding, corporate");
  const [dietaryTagsText, setDietaryTagsText] = useState("halal");
  const [status, setStatus] = useState<PackageStatus>("published");
  const [menuItems, setMenuItems] = useState<EmbeddedMenuItem[]>([
    EMPTY_MENU_ITEM(),
  ]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pkgRes, catRes] = await Promise.all([
        api.packages.listMine({ page, limit }),
        api.categories.list(),
      ]);
      setPackages(pkgRes.items);
      setPagination(pkgRes.pagination);
      setCategories(catRes);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to load packages",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [page, limit, showToast]);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.packages.listMine({ page, limit }),
      api.categories.list(),
    ])
      .then(([pkgRes, catRes]) => {
        if (!active) return;
        setPackages(pkgRes.items);
        setPagination(pkgRes.pagination);
        setCategories(catRes);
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
  }, [page, limit, showToast]);

  const openCreateModal = () => {
    setEditingPkg(null);
    setTitle("");
    setSlug("");
    setCategoryId(categories[0]?._id || "");
    setDescription("");
    setCoverImage("");
    setPricePerPerson(1200);
    setMinGuests(50);
    setMaxGuests(500);
    setEventTypesText("wedding, corporate");
    setDietaryTagsText("halal");
    setStatus("published");
    setMenuItems([EMPTY_MENU_ITEM()]);
    setModalOpen(true);
  };

  const openEditModal = (pkg: CateringPackage) => {
    setEditingPkg(pkg);
    setTitle(pkg.title);
    setSlug(pkg.slug || "");
    setCategoryId(pkg.categoryId);
    setDescription(pkg.description);
    setCoverImage(pkg.coverImage);
    setPricePerPerson(pkg.pricePerPerson);
    setMinGuests(pkg.minGuests);
    setMaxGuests(pkg.maxGuests);
    setEventTypesText(pkg.eventTypes.join(", "));
    setDietaryTagsText(pkg.dietaryTags.join(", "));
    setStatus(pkg.status);
    setMenuItems(
      pkg.menuItems.length > 0 ? pkg.menuItems : [EMPTY_MENU_ITEM()]
    );
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToCloudinary(file, "caterpro/packages");
      setCoverImage(url);
      showToast("Cover image uploaded to Cloudinary", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Cloudinary upload failed",
        "error"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanSlug = slug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

      const payload = {
        categoryId,
        title,
        ...(cleanSlug ? { slug: cleanSlug } : {}),
        description,
        coverImage,
        pricePerPerson: Number(pricePerPerson),
        minGuests: Number(minGuests),
        maxGuests: Number(maxGuests),
        eventTypes: eventTypesText
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
        dietaryTags: dietaryTagsText
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
        menuItems,
        status,
      };

      if (editingPkg) {
        await api.packages.update(editingPkg._id, payload);
        showToast("Package updated", "success");
      } else {
        await api.packages.create(payload);
        showToast("Package created", "success");
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to save package",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.packages.remove(id);
      showToast("Package deleted", "success");
      await loadData();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Unable to delete package",
        "error"
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">
            Packages &amp; Embedded Menus
          </h1>
          <p className="text-sm text-stone-500">
            Create fixed per-person catering packages with multi-course menus.
          </p>
        </div>
        <Button onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          New Package
        </Button>
      </div>

      {loading ? (
        <ManagerPackagesSkeleton count={4} />
      ) : packages.length === 0 ? (
        <EmptyState
          title="No packages created yet"
          description="Create your first catering package with embedded menu courses."
          action={<Button onClick={openCreateModal}>Create Package</Button>}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {packages.map((pkg) => (
            <Card key={pkg._id} className="overflow-hidden">
              <div className="flex flex-col sm:flex-row">
                {pkg.coverImage ? (
                  <img
                    src={pkg.coverImage}
                    alt={pkg.title}
                    className="h-44 w-full object-cover sm:h-auto sm:w-40"
                  />
                ) : (
                  <div className="flex h-44 w-full items-center justify-center bg-amber-50 text-xs font-semibold text-amber-800 sm:h-auto sm:w-40">
                    No image
                  </div>
                )}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone="amber">{pkg.categoryName || "Catering"}</Badge>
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
                    <h3 className="mt-2 font-bold text-stone-900">{pkg.title}</h3>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-amber-800/90">
                      /packages/{pkg.slug || pkg._id}
                    </p>
                    <p className="mt-1 text-xs text-stone-500">
                      {formatBDT(pkg.pricePerPerson)} / person · {pkg.minGuests}–
                      {pkg.maxGuests} guests · {pkg.menuItems.length} menu items
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setViewingMenuPkg(pkg)}
                    >
                      View Menu
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(pkg)}
                    >
                      Edit Package &amp; Menu
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeletingPkg(pkg)}
                    >
                      <Trash2 className="h-4 w-4 text-rose-600" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}

          <Pagination
            pagination={pagination}
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
            limitOptions={[9, 18, 36]}
            itemLabel="packages"
            disabled={loading}
          />
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingPkg ? "Edit Catering Package" : "Create Catering Package"}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-600">
                Package Title
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-stone-600">
                Category
              </label>
              <StyledSelect
                value={categoryId}
                onValueChange={setCategoryId}
                placeholder="Select category"
                options={categories.map((c) => ({
                  value: c._id,
                  label: c.name,
                }))}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label className="block text-xs font-semibold uppercase text-stone-600">
                Custom URL Slug{" "}
                <span className="font-normal normal-case text-stone-400">
                  (optional)
                </span>
              </label>
              <button
                type="button"
                onClick={() =>
                  setSlug(
                    title
                      .toLowerCase()
                      .trim()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-+|-+$/g, "")
                  )
                }
                className="text-xs font-semibold text-amber-800 hover:underline cursor-pointer"
              >
                Auto-generate from title
              </button>
            </div>
            <div className="mt-1 flex overflow-hidden rounded-xl border border-stone-300 focus-within:border-amber-600">
              <span className="flex items-center bg-stone-50 px-3 text-xs font-medium text-stone-500 border-r border-stone-200">
                /packages/
              </span>
              <input
                type="text"
                maxLength={120}
                value={slug}
                onChange={(e) =>
                  setSlug(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9-]+/g, "-")
                      .replace(/-{2,}/g, "-")
                  )
                }
                placeholder={
                  title
                    .toLowerCase()
                    .trim()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-+|-+$/g, "") || "royal-wedding-banquet"
                }
                className="w-full px-3 py-2 font-mono text-sm focus:outline-none"
              />
            </div>
            <p className="mt-1 text-[11px] text-stone-500">
              Leave blank to generate automatically. Must be unique across all packages.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-stone-600">
              Description
            </label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-600">
                Price / Person (BDT)
              </label>
              <input
                type="number"
                required
                min={1}
                value={pricePerPerson}
                onChange={(e) => setPricePerPerson(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-600">
                Min Guests
              </label>
              <input
                type="number"
                required
                min={1}
                value={minGuests}
                onChange={(e) => setMinGuests(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-600">
                Max Guests
              </label>
              <input
                type="number"
                required
                min={1}
                value={maxGuests}
                onChange={(e) => setMaxGuests(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-600">
                Event Types
              </label>
              <input
                type="text"
                required
                value={eventTypesText}
                onChange={(e) => setEventTypesText(e.target.value)}
                placeholder="wedding, corporate"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-600">
                Dietary Tags
              </label>
              <input
                type="text"
                value={dietaryTagsText}
                onChange={(e) => setDietaryTagsText(e.target.value)}
                placeholder="halal, vegetarian"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-stone-600">
                Status
              </label>
              <StyledSelect
                value={status}
                onValueChange={(val) => setStatus(val as PackageStatus)}
                options={[
                  { value: "published", label: "Published" },
                  { value: "draft", label: "Draft" },
                  { value: "archived", label: "Archived" },
                ]}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-stone-600">
              Cover Image URL or Cloudinary Upload
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="url"
                required
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? "Uploading..." : "Upload"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </label>
            </div>
          </div>

          {/* Embedded Menu Items Builder */}
          <div className="border-t border-stone-200 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-stone-900">
                Embedded Menu Items ({menuItems.length})
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setMenuItems((prev) => [...prev, EMPTY_MENU_ITEM()])
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add Dish
              </Button>
            </div>

            <div className="mt-3 space-y-3">
              {menuItems.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 space-y-3"
                >
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      required
                      placeholder="Dish name"
                      value={item.name}
                      onChange={(e) => {
                        const copy = [...menuItems];
                        copy[idx] = { ...item, name: e.target.value };
                        setMenuItems(copy);
                      }}
                      className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm sm:col-span-2"
                    />
                    <StyledSelect
                      value={item.course}
                      onValueChange={(val) => {
                        const copy = [...menuItems];
                        copy[idx] = {
                          ...item,
                          course: val as MenuCourse,
                        };
                        setMenuItems(copy);
                      }}
                      className="h-9 rounded-lg text-sm"
                      options={[
                        { value: "starter", label: "Starter" },
                        { value: "main", label: "Main" },
                        { value: "side", label: "Side" },
                        { value: "dessert", label: "Dessert" },
                        { value: "beverage", label: "Beverage" },
                      ]}
                    />
                  </div>

                  <input
                    type="text"
                    required
                    placeholder="Dish description"
                    value={item.description}
                    onChange={(e) => {
                      const copy = [...menuItems];
                      copy[idx] = { ...item, description: e.target.value };
                      setMenuItems(copy);
                    }}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
                  />

                  <input
                    type="url"
                    placeholder="Optional item image URL (https://...)"
                    value={item.imageUrl || ""}
                    onChange={(e) => {
                      const copy = [...menuItems];
                      copy[idx] = { ...item, imageUrl: e.target.value };
                      setMenuItems(copy);
                    }}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-stone-700">
                      <input
                        type="checkbox"
                        checked={item.isSignature}
                        onChange={(e) => {
                          const copy = [...menuItems];
                          copy[idx] = { ...item, isSignature: e.target.checked };
                          setMenuItems(copy);
                        }}
                      />
                      Signature Dish
                    </label>
                    {menuItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setMenuItems((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingPkg ? "Save Changes" : "Publish Package"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(viewingMenuPkg)}
        onClose={() => setViewingMenuPkg(null)}
        title={viewingMenuPkg ? `${viewingMenuPkg.title} — Menu` : "Package Menu"}
        description={
          viewingMenuPkg
            ? `${viewingMenuPkg.menuItems.length} embedded dish(es) • ${formatBDT(viewingMenuPkg.pricePerPerson)} / person`
            : undefined
        }
      >
        {viewingMenuPkg && (
          <div className="space-y-3">
            {viewingMenuPkg.menuItems.map((item, idx) => (
              <div
                key={item._id || idx}
                className="flex gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3.5"
              >
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-16 w-16 shrink-0 rounded-lg object-cover border border-stone-200"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-stone-900">{item.name}</span>
                    <div className="flex items-center gap-1.5">
                      {item.isSignature && (
                        <Badge tone="amber">Signature</Badge>
                      )}
                      <Badge tone="neutral">{item.course}</Badge>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-stone-600">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingPkg)}
        onClose={() => setDeletingPkg(null)}
        title="Delete Catering Package?"
        description={
          deletingPkg
            ? `Are you sure you want to permanently delete "${deletingPkg.title}"? Packages with existing bookings cannot be deleted and should be archived instead.`
            : ""
        }
        confirmLabel="Delete Package"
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
