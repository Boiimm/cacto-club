import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Cacto Club collects, uses, and protects your personal information.',
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#f5f0e8] px-4 py-12 text-[#2c2520]">
      <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-[#e2d9cd] bg-white p-8 shadow-sm">
        <header className="border-b border-[#efe8de] pb-4">
          <h1 className="font-serif text-3xl font-medium">Privacy Policy</h1>
          <p className="mt-1 text-xs text-[#7a6d62]">Last updated: December 2026 — Cacto Club (كاك تو كلوب)</p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-[#4a4038]">
          <h2 className="font-serif text-lg font-medium text-[#2c2520]">1. Information We Collect</h2>
          <p>
            When you place an order or contact us, we collect the information needed to fulfill your request,
            including your name, phone number, delivery address, email address (optional), and order details.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4a4038]">
          <h2 className="font-serif text-lg font-medium text-[#2c2520]">2. How We Use Your Information</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>To process, confirm, and deliver your orders within Egypt.</li>
            <li>To communicate order updates via WhatsApp or phone.</li>
            <li>To respond to inquiries submitted through our Contact page.</li>
            <li>To send updates or offers if you subscribe to our newsletter.</li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4a4038]">
          <h2 className="font-serif text-lg font-medium text-[#2c2520]">3. Data Storage &amp; Sharing</h2>
          <p>
            We do not sell or rent your personal information to third parties. Order details are shared only with
            our delivery partners as needed to deliver your package, and are stored securely in our order management
            system.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4a4038]">
          <h2 className="font-serif text-lg font-medium text-[#2c2520]">4. Your Rights</h2>
          <p>
            You may request to view, update, or delete your personal information at any time by reaching out through
            our{' '}
            <Link href="/contact" className="underline hover:text-[#231f1d]">
              Contact page
            </Link>
            .
          </p>
        </section>

        <footer className="border-t border-[#efe8de] pt-4 text-xs">
          <Link href="/" className="text-[#6b5e54] hover:underline">
            ← Back to Home
          </Link>
        </footer>
      </article>
    </main>
  );
}