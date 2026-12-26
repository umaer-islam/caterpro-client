import type { Metadata } from "next";
import { ContactClient } from "@/components/contact/ContactClient";

export const metadata: Metadata = {
  title: "Contact Us — CaterPro Hospitality Concierge",
  description:
    "Reach the CaterPro concierge team in Gulshan-2, Dhaka for event booking help, catering manager onboarding, SSLCommerz billing support, or live tracked tickets.",
};

export default function ContactPage() {
  return <ContactClient />;
}
