import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms and conditions for shopping at Cacto Club (كاك تو كلوب).',
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#f5f0e8] px-4 py-12 text-[#2c2520]">
      <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-[#e2d9cd] bg-white p-8 shadow-sm">
        <header className="border-b border-[#efe8de] pb-4">
          <h1 className="font-serif text-3xl font-medium">Terms &amp; Conditions</h1>
          <p className="mt-1 text-xs text-[#7a6d62]">Last updated: December 2026 — Cacto Club (كاك تو كلوب)</p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-[#4a4038]">
          <h2 className="font-serif text-lg font-medium text-[#2c2520]">1. Handmade Products</h2>
          <p>
            Many of our pottery cups and mugs are handcrafted. Slight variations in shape, glaze, texture, or color
            are natural characteristics of handmade ceramics and make each piece unique.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4a4038]">
          <h2 className="font-serif text-lg font-medium text-[#2c2520]">2. Pricing &amp; Orders</h2>
          <p>
            All prices are listed in <strong>Egyptian Pounds (EGP)</strong>. Submitting an order constitutes a
            request to purchase; orders are confirmed once verified by our team via WhatsApp or phone. We reserve
            the right to cancel any order in case of stock unavailability or pricing errors.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4a4038]">
          <h2 className="font-serif text-lg font-medium text-[#2c2520]">3. Shipping &amp; Delivery</h2>
          <p>
            Delivery times are estimates and may vary depending on your governorate and courier availability. Please
            ensure your phone number and delivery address are accurate to avoid delays.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4a4038]">
          <h2 className="font-serif text-lg font-medium text-[#2c2520]">4. Returns &amp; Privacy</h2>
          <p>
            By placing an order, you also agree to our{' '}
            <Link href="/return-policy" className="underline hover:text-[#231f1d]">
              Return &amp; Exchange Policy
            </Link>{' '}
            and{' '}
            <Link href="/privacy-policy" className="underline hover:text-[#231f1d]">
              Privacy Policy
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