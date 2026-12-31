import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Return & Exchange Policy',
  description: 'Return, exchange, and damaged item policy for Cacto Club handmade pottery and jewellery.',
};

export default function ReturnPolicyPage() {
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '';

  return (
    <main className="min-h-screen bg-[#f5f0e8] px-4 py-12 text-[#2c2520]">
      <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-[#e2d9cd] bg-white p-8 shadow-sm">
        <header className="border-b border-[#efe8de] pb-4">
          <h1 className="font-serif text-3xl font-medium">Return &amp; Exchange Policy</h1>
          <p className="mt-1 text-xs text-[#7a6d62]">Last updated: December 2026 — Cacto Club (كاك تو كلوب)</p>
        </header>

        <section className="space-y-2 text-sm leading-relaxed text-[#4a4038]">
          <h2 className="font-serif text-lg font-medium text-[#2c2520]">1. Eligibility</h2>
          <p>
            You can request a return or exchange within <strong>14 days</strong> of receiving your order, provided
            the item is unused, in its original condition, and in its original packaging.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4a4038]">
          <h2 className="font-serif text-lg font-medium text-[#2c2520]">2. Damaged or Wrong Items</h2>
          <p>
            Because our ceramic mugs and pottery are handmade and fragile, please inspect your order upon delivery.
            If an item arrives damaged or incorrect, send us a clear photo or short video within <strong>48 hours</strong>
            of delivery via WhatsApp or our{' '}
            <Link href="/contact" className="underline hover:text-[#231f1d]">
              Contact page
            </Link>
            , and we will arrange a free replacement or full refund.
          </p>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4a4038]">
          <h2 className="font-serif text-lg font-medium text-[#2c2520]">3. Non-Returnable Items</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Used pottery/mugs or jewellery showing signs of wear.</li>
            <li>Custom-made or personalized orders (unless damaged during shipping).</li>
            <li>Items returned after the 14-day window.</li>
          </ul>
        </section>

        <section className="space-y-2 text-sm leading-relaxed text-[#4a4038]">
          <h2 className="font-serif text-lg font-medium text-[#2c2520]">4. Shipping Fees &amp; Refunds</h2>
          <p>
            If the return is due to a damaged or wrong item, Cacto Club covers all shipping fees. For change-of-mind
            exchanges or returns, standard shipping fees are borne by the customer. Refunds are processed within{' '}
            <strong>5–7 business days</strong> after we receive and inspect the returned item.
          </p>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#efe8de] pt-4 text-xs">
          <Link href="/shop" className="text-[#6b5e54] hover:underline">
            ← Back to Shop
          </Link>
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-[#231f1d] px-4 py-2 font-medium text-white hover:bg-[#3a3330]"
            >
              Contact via WhatsApp
            </a>
          )}
        </footer>
      </article>
    </main>
  );
}