import { CaterProAssistant } from "@/components/ai/CaterProAssistant";

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-stone-900">
          CaterPro AI Assistant
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Get instant catering recommendations grounded strictly in our live published MongoDB catalog.
        </p>
      </div>
      <CaterProAssistant />
    </div>
  );
}
