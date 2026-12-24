import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PackageDetailsClient } from "@/components/packages/PackageDetailsClient";
import { api } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  try {
    const pkg = await api.packages.getById(id);
    return {
      title: `${pkg.title} | CaterPro`,
      description: pkg.description.slice(0, 155),
    };
  } catch {
    return {
      title: "Package Details | CaterPro",
    };
  }
}

export default async function PackageDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let pkg;
  try {
    pkg = await api.packages.getById(id);
  } catch {
    notFound();
  }

  return <PackageDetailsClient pkg={pkg} />;
}
