import type { Metadata } from "next";
import { AssistantPageClient } from "@/components/ai/AssistantPageClient";

export const metadata: Metadata = {
  title: "CaterPro AI Assistant — Live Grounded Menu Recommendations",
  description:
    "Describe your event type, guest count, budget, and dietary preferences to get instant catering package recommendations grounded strictly in CaterPro's live published catalog.",
};

export default function AssistantPage() {
  return <AssistantPageClient />;
}
