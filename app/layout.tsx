import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import { StoreProvider } from '@/lib/store';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://cacto-store.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'Cacto | كاك تو كلوب — Handmade Pottery & Unique Jewellery',
    template: '%s | Cacto Club',
  },
  description:
    'Discover handmade ceramic mugs, pottery, and unique women’s jewellery from Cacto Club (كاك تو كلوب) in Egypt. Priced in EGP with fast delivery.',
  keywords: [
    'Cacto Club',
    'كاك تو كلوب',
    'handmade pottery Egypt',
    'ceramic mugs Egypt',
    'jewellery Egypt',
    'إكسسوارات حريمي',
    'مجّات فخارية',
  ],
  alternates: {
    canonical: BASE_URL,
  },
  openGraph: {
    type: 'website',
    locale: 'ar_EG',
    url: BASE_URL,
    siteName: 'Cacto Club | كاك تو كلوب',
    title: 'Cacto | كاك تو كلوب — Handmade Pottery & Unique Jewellery',
    description:
      'Handmade ceramic mugs and unique jewellery crafted with care. Shop online in Egypt.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cacto | كاك تو كلوب — Handmade Pottery & Unique Jewellery',
    description:
      'Handmade ceramic mugs and unique jewellery crafted with care. Shop online in Egypt.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Cacto Club | كاك تو كلوب',
    url: BASE_URL,
    description: 'Handmade pottery, ceramic mugs, and unique jewellery in Egypt.',
    areaServed: 'EG',
  };

  return (
    <html lang="en">
      <body className="bg-white text-[#2c2520] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <StoreProvider>
          <Navbar />
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}