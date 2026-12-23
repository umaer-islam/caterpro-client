import { HomeClient } from "@/components/home/HomeClient";

export const metadata = {
  title: "CaterPro – Catering Service Management Platform",
  description:
    "Discover verified catering partners, compare fixed per-person packages, track live event progress, and pay securely after service completion.",
};

export default function HomePage() {
  return <HomeClient />;
}
