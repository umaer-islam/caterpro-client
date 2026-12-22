"use client";

import { Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { api, uploadImageToCloudinary } from "@/lib/api";
import type { UserProfile } from "@/lib/types";

export default function ProfilePage() {
  const { showToast } = useToast();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api.users
      .getMe()
      .then((data) => {
        setProfile(data);
        setName(data.name);
        setPhone(data.phone || "");
        setBusinessName(data.businessName || "");
        setImage(data.image || "");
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.users.updateMe({
        name,
        phone,
        businessName,
        image: image || null,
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
    return <div className="h-64 animate-pulse rounded-2xl bg-white" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          Profile Settings
        </h1>
        <p className="text-sm text-stone-500">
          Manage your contact details and catering business profile.
        </p>
      </div>

      <Card>
        <CardHeader
          title="Account Details"
          description={`Role: ${profile?.role.toUpperCase()} • Email: ${profile?.email}`}
        />
        <form onSubmit={handleSave} className="space-y-5 p-6 max-w-xl">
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
              Phone Number
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+88017..."
              className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
            />
          </div>

          {profile?.role === "manager" && (
            <div>
              <label className="block text-xs font-semibold uppercase text-stone-600">
                Catering Business Name
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Saffron Table Catering"
                className="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
              />
            </div>
          )}

          <Button type="submit" loading={saving}>
            Save Changes
          </Button>
        </form>
      </Card>
    </div>
  );
}
