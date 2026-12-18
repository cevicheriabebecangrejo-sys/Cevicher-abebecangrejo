import './globals.css';
import { Plus_Jakarta_Sans, Outfit } from 'next/font/google';
import { AppProvider } from '../context/AppContext';
import Shell from '../components/Shell';
import { RESTAURANT, PROMOS, MENU_ITEMS, REVIEWS, FAQS } from '../data/restaurant';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['500', '600', '700', '800'] });
const outfit = Outfit({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-display' });

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://bebecangrejo-web.vercel.app');

export const viewport = {
  themeColor: '#06182B',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Cevichería Bebé Cangrejo | Ceviche, Dúos y Tríos en Jicamarca, Anexo 8',
    template: '%s | Cevichería Bebé Cangrejo',
  },
  description: 'Cevichería peruana familiar en San Antonio de Jicamarca, Anexo 8. Ceviches frescos del día, Dúos y Tríos con Chicha Morada GRATIS, Rondas Marinas y delivery S/ 2–4.',
  keywords: ['cevichería jicamarca', 'ceviche anexo 8', 'cevichería bebé cangrejo', 'delivery ceviche lurigancho chosica', 'ronda marina jicamarca'],
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Bebé Cangrejo',
  },
  icons: {
    icon: [
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'es_PE',
    url: SITE_URL,
    siteName: 'Cevichería Bebé Cangrejo',
    title: 'Cevichería Bebé Cangrejo | Ceviches, Dúos y Tríos con Chicha GRATIS',
    description: 'Pide Dúos (S/ 20–23), Tríos con Chicha Morada GRATIS (S/ 25–28) y Rondas Marinas por WhatsApp. Delivery S/ 2–4 en Jicamarca Anexo 8 · 5.0 ⭐ en Google Maps.',
    images: [
      {
        url: '/og-portada.jpg?v=48',
        width: 1200,
        height: 630,
        type: 'image/jpeg',
        alt: 'Cevichería Bebé Cangrejo — Ceviches frescos, Dúos, Tríos y Rondas Marinas en Jicamarca',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cevichería Bebé Cangrejo | Ceviche Fresco y Chicha Gratis en Jicamarca',
    description: 'Ceviches frescos, Dúos y Tríos con Chicha GRATIS y delivery S/ 2–4 en Jicamarca, Anexo 8.',
    images: ['/og-portada.jpg?v=48'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Restaurant',
      name: RESTAURANT.name,
      image: `${SITE_URL}/og-portada.jpg`,
      url: SITE_URL,
      telephone: `+${RESTAURANT.whatsappNumber}`,
      servesCuisine: ['Peruana', 'Mariscos', 'Cevichería'],
      priceRange: 'S/ 12 - S/ 50',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Los Jazmines Mz. J5, San Antonio de Jicamarca, Anexo 8',
        addressLocality: 'Lurigancho-Chosica',
        addressRegion: 'Lima',
        postalCode: '15461',
        addressCountry: 'PE',
      },
      openingHoursSpecification: [
        { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '21:00' },
        { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday', 'Sunday'], opens: '09:00', closes: '18:00' },
      ],
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: RESTAURANT.rating,
        reviewCount: RESTAURANT.reviewCount,
      },
      review: REVIEWS.map((r) => ({
        '@type': 'Review',
        author: { '@type': 'Person', name: r.author },
        reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5 },
        reviewBody: r.text,
      })),
      hasMenu: {
        '@type': 'Menu',
        name: 'Carta Oficial - Cevichería Bebé Cangrejo',
        hasMenuSection: [
          {
            '@type': 'MenuSection',
            name: 'Promociones y Rondas Marinas',
            hasMenuItem: PROMOS.map((p) => ({
              '@type': 'MenuItem',
              name: p.name,
              description: p.description,
              offers: { '@type': 'Offer', price: p.price, priceCurrency: 'PEN' },
            })),
          },
          {
            '@type': 'MenuSection',
            name: 'Carta de Platos y Bebidas',
            hasMenuItem: MENU_ITEMS.map((m) => ({
              '@type': 'MenuItem',
              name: m.name,
              description: m.description,
              offers: { '@type': 'Offer', price: m.price, priceCurrency: 'PEN' },
            })),
          },
        ],
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="es-PE">
      <head>
        <meta property="og:image:secure_url" content={`${SITE_URL}/og-portada.jpg?v=48`} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className={`${jakarta.className} ${outfit.variable}`}>
        <AppProvider>
          <Shell>{children}</Shell>
        </AppProvider>
      </body>
    </html>
  );
}
