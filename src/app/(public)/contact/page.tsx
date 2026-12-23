"use client";

import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { useState } from "react";
import { BlurAccordion } from "@/components/motion-brew/blur-accordion";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StyledSelect } from "@/components/ui/select";
import { useToast } from "@/components/ui/Toast";

export default function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Event Booking Inquiry");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    showToast("Your message has been received by the CaterPro team.", "success");
    setName("");
    setEmail("");
    setMessage("");
  };

  const faqs = [
    {
      q: "When do I pay for a confirmed catering booking?",
      a: "Never in advance. You pay the fixed total amount via SSLCommerz only after your catering manager completes the event and marks the booking Completed.",
    },
    {
      q: "How can my catering business join CaterPro as a Manager?",
      a: "Register a standard account first, then contact our onboarding team or request Catering Manager authorization from a platform Administrator.",
    },
    {
      q: "Can I cancel a booking request after submitting it?",
      a: "Yes—any booking in Pending status can be cancelled directly from your Customer Dashboard or Booking Details page before manager confirmation.",
    },
  ];

  return (
    <div className="bg-[#faf8f5] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge tone="amber">Get in Touch</Badge>
          <h1 className="mt-3 font-serif text-4xl font-bold tracking-tight text-stone-900">
            Contact CaterPro Concierge
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
            Have questions about large corporate banquets, wedding catering
            packages, or onboarding your catering business? Our team is here to
            help.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Contact Cards */}
          <div className="space-y-4 lg:col-span-5">
            <Card className="p-6">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    Dhaka Headquarters
                  </h2>
                  <p className="mt-1 text-sm text-stone-600">
                    House 42, Road 11, Gulshan-2
                    <br />
                    Dhaka 1212, Bangladesh
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    Phone &amp; Event Hotline
                  </h2>
                  <p className="mt-1 text-sm text-stone-600">
                    +880 1711-000000 (Customer Concierge)
                    <br />
                    +880 1711-000111 (Vendor Partnerships)
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    Email Support
                  </h2>
                  <p className="mt-1 text-sm text-stone-600">
                    concierge@caterpro.bd
                    <br />
                    partners@caterpro.bd
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-bold text-stone-900">
                    Operating Hours
                  </h2>
                  <p className="mt-1 text-sm text-stone-600">
                    Saturday – Thursday: 9:00 AM – 9:00 PM (BST)
                    <br />
                    Friday: 2:30 PM – 9:00 PM (Event Emergency Desk)
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <Card className="p-6 sm:p-8">
              <h2 className="font-serif text-2xl font-bold text-stone-900">
                Send Us a Message
              </h2>
              <p className="mt-1 text-sm text-stone-500">
                Fill out the form below and our hospitality coordinators will
                respond within one business day.
              </p>

              {submitted && (
                <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  Thank you for reaching out! Our concierge team has logged your
                  inquiry.
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Amina Rahman"
                      className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="amina@example.com"
                      className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-stone-600">
                    Inquiry Topic
                  </label>
                  <StyledSelect
                    value={topic}
                    onValueChange={setTopic}
                    options={[
                      { value: "Event Booking Inquiry", label: "Event Booking Inquiry" },
                      { value: "Catering Manager Partnership", label: "Catering Manager Partnership" },
                      { value: "Payment & Billing Support", label: "Payment & Billing Support" },
                      { value: "Platform Feedback", label: "Platform Feedback" },
                    ]}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-stone-600">
                    Message
                  </label>
                  <textarea
                    required
                    minLength={10}
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your event date, guest count, or partnership question..."
                    className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-amber-600 focus:outline-none"
                  />
                </div>

                <Button type="submit" size="lg" className="w-full sm:w-auto">
                  <Send className="h-4 w-4" />
                  Send Message
                </Button>
              </form>
            </Card>
          </div>
        </div>

        {/* FAQ Strip */}
        <div className="mt-14">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-amber-700" />
            <h2 className="font-serif text-2xl font-bold text-stone-900">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="mt-5">
            <BlurAccordion
              defaultOpen={["faq-0"]}
              items={faqs.map((faq, idx) => ({
                id: `faq-${idx}`,
                title: faq.q,
                content: faq.a,
              }))}
              className="max-w-none shadow-[0_14px_36px_-18px_rgba(28,25,23,0.14)] border-stone-200 bg-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
