import type { Metadata } from "next";
import { CaterProAssistant } from "@/components/ai/CaterProAssistant";

export const metadata: Metadata = {
  title: "CaterPro AI Assistant",
  description:
    "Compare live catering packages, calculate event budgets, and ask questions about CaterPro bookings in a clean, minimal AI workspace.",
};

export default function AssistantPage() {
  return <CaterProAssistant />;
}
