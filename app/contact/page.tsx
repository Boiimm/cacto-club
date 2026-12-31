"use client";

import { useState } from "react";
import Link from "next/link";
import { contactSchema } from "@/lib/validation";

const API_URL = process.env.NEXT_PUBLIC_GOOGLE_SHEETS_URL || "";
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});
    setSuccessMsg("");
    setErrorMsg("");

    const parsed = contactSchema.safeParse({
      name,
      email,
      message,
    });

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const field = String(issue.path[0] || "form");
        if (!fieldErrors[field]) fieldErrors[field] = issue.message;
      });
      setFormErrors(fieldErrors);
      return;
    }

    setSubmitting(true);
    try {
      await fetch(API_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "addMessage",
          message: {
            name: parsed.data.name,
            email: parsed.data.email,
            message: parsed.data.message,
          },
        }),
      });

      setSuccessMsg("Your message has been sent successfully! We will get back to you soon.");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setErrorMsg("Could not send your message. Please try again or reach us on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f0e8] px-4 py-12 text-[#2c2520]">
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#e2d9cd] bg-white p-8 shadow-sm">
        <header className="mb-6 border-b border-[#efe8de] pb-4">
          <h1 className="font-serif text-3xl font-medium">Contact Us</h1>
          <p className="mt-1 text-sm text-[#6b5e54]">
            Have a question about our handmade pottery or jewellery? Send us a message below.
          </p>
        </header>

        {successMsg && (
          <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="contact-name" className="mb-1 block text-xs font-medium">
              Full Name
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-lg border border-[#d6cbc0] bg-[#faf7f2] px-3.5 py-2.5 text-sm outline-none focus:border-[#231f1d]"
            />
            {formErrors.name && (
              <p className="mt-1 text-xs text-red-600">{formErrors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="contact-email" className="mb-1 block text-xs font-medium">
              Email Address
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-[#d6cbc0] bg-[#faf7f2] px-3.5 py-2.5 text-sm outline-none focus:border-[#231f1d]"
            />
            {formErrors.email && (
              <p className="mt-1 text-xs text-red-600">{formErrors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="contact-message" className="mb-1 block text-xs font-medium">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help you?"
              className="w-full rounded-lg border border-[#d6cbc0] bg-[#faf7f2] px-3.5 py-2.5 text-sm outline-none focus:border-[#231f1d]"
            />
            {formErrors.message && (
              <p className="mt-1 text-xs text-red-600">{formErrors.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#231f1d] py-2.5 text-sm font-medium text-white transition hover:bg-[#3a3330] disabled:opacity-60"
          >
            {submitting ? "Sending..." : "Send Message"}
          </button>
        </form>

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#efe8de] pt-4 text-xs">
          <Link href="/shop" className="text-[#6b5e54] hover:underline">
            ← Back to Shop
          </Link>
          {WHATSAPP_NUMBER && (
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#231f1d] underline hover:opacity-80"
            >
              Chat on WhatsApp
            </a>
          )}
        </footer>
      </div>
    </main>
  );
}