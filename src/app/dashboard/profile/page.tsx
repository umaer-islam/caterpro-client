"use client";

import { ArrowRight, ChefHat, Upload } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { ProfileFormSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { api, uploadImageToCloudinary } from "@/lib/api";
import type { ManagerApplication, UserProfile } from "@/lib/types";

export default function ProfilePage() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [businessImage, setBusinessImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingBiz, setUploadingBiz] = useState(false);
  const [latestApp, setLatestApp] = useState<ManagerApplication | null>(null);

  useEffect(() => {
    api.users
      .getMe()
      .then((data) => {
        setProfile(data);
        setName(data.name);
        setPhone(data.phone || "");
        setImage(data.image || "");
        setBusinessName(data.businessName || "");
        setBusinessDescription(data.businessDescription || "");
        setBusinessAddress(data.businessAddress || "");
        setBusinessImage(data.businessImage || "");
        if (data.role === "customer") {
          api.managerApplications
            .getMine()
            .then((res) => setLatestApp(res.latest))
            .catch(() => {});
        }
      })
      .catch((err) => {
        showToast(
          err instanceof Error ? err.message : "Failed to load profile",
          "error"
        );
      })
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToCloudinary(file, "caterpro/avatars");
      setImage(url);
      showToast("Avatar uploaded! Click Save Changes to persist.", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Avatar upload failed",
        "error"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleBusinessImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBiz(true);
    try {
      const url = await uploadImageToCloudinary(file, "caterpro/packages");
      setBusinessImage(url);
      showToast(
        "Business image uploaded! Click Save Changes to persist.",
        "success"
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Business image upload failed",
        "error"
      );
    } finally {
      setUploadingBiz(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.users.updateMe({
        name,
        phone,
        image: image || null,
        ...(profile?.role === "manager"
          ? {
              businessName,
              businessDescription,
              businessAddress,
              businessImage: businessImage || null,
            }
          : {}),
      });
      setProfile(updated);
      showToast("Profile updated", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Failed to update profile",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <ProfileFormSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          {profile?.role === "manager"
            ? "Business & Manager Profile"
            : "Profile Settings"}
        </h1>
        <p className="text-sm text-stone-500">
          {profile?.role === "manager"
            ? "Manage your catering business profile, contact details, and personal account."
            : "Manage your contact details, avatar, and personal account information."}
        </p>
      </div>

      <Card>
        <CardHeader
          title="Account Details"
          description={`Role: ${profile?.role.toUpperCase()} • Email: ${profile?.email}`}
        />
        <form onSubmit={handleSave} className="space-y-5 p-6 max-w-2xl">
          <div className="flex items-center gap-4">
            <img
              src={
                image ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "User")}&background=b45309&color=fff`
              }
              alt={name}
              className="h-16 w-16 rounded-2xl object-cover border border-stone-200"
            />
            <div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? "Uploading..." : "Upload Avatar"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </label>
              <p className="mt-1 text-xs text-stone-400">
                Uploads directly to Cloudinary when configured.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-600">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-stone-600">
                Phone / Contact Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+88017..."
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-stone-600">
              Avatar Image URL (Optional)
            </label>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://..."
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          {profile?.role === "manager" && (
            <div className="space-y-4 border-t border-stone-200 pt-5">
              <h2 className="font-serif text-lg font-bold text-stone-900">
                Catering Business Information
              </h2>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-600">
                  Business Name
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Saffron Table Catering"
                  className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-600">
                  Business Description
                </label>
                <textarea
                  rows={3}
                  maxLength={600}
                  value={businessDescription}
                  onChange={(e) => setBusinessDescription(e.target.value)}
                  placeholder="Describe your culinary specialty, kitchen capacity, and service areas..."
                  className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-600">
                  Business Address
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={businessAddress}
                  onChange={(e) => setBusinessAddress(e.target.value)}
                  placeholder="House 12, Road 8, Banani, Dhaka"
                  className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-stone-600">
                  Business Logo / Banner Image
                </label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  <input
                    type="url"
                    value={businessImage}
                    onChange={(e) => setBusinessImage(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 min-w-52 rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingBiz ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleBusinessImageUpload}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          <Button type="submit" loading={saving}>
            Save Changes
          </Button>
        </form>
      </Card>

      {profile?.role === "customer" && (
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 max-w-2xl">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                <ChefHat className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    Switch to a Catering Manager Account
                  </h2>
                  {latestApp?.status === "pending" && (
                    <Badge tone="amber">Application Under Review</Badge>
                  )}
                  {latestApp?.status === "rejected" && (
                    <Badge tone="rose">Needs Revision</Badge>
                  )}
                </div>
                <p className="mt-1 text-sm text-stone-600">
                  {latestApp?.status === "pending"
                    ? `Your application for "${latestApp.businessName}" is waiting for Admin approval. You will be notified as soon as it is reviewed.`
                    : latestApp?.status === "rejected"
                      ? `Your previous application was declined. Reason: "${latestApp.adminMessage || "See details"}". You can update your answers and re-apply.`
                      : "Run a catering business? Answer a few short verification questions so an administrator can review and upgrade your account."}
                </p>
              </div>
            </div>
            <Link href="/dashboard/customer/become-manager">
              <Button variant={latestApp?.status === "pending" ? "outline" : "primary"}>
                {latestApp?.status === "pending"
                  ? "View Application Status"
                  : latestApp?.status === "rejected"
                    ? "Update & Re-Apply"
                    : "Apply as Manager"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
