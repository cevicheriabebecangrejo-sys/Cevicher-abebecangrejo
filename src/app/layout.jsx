import './globals.css';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { AppProvider } from '../context/AppContext';
import Shell from '../components/Shell';
import { RESTAURANT, PROMOS, MENU_ITEMS, REVIEWS, FAQS } from '../data/restaurant';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['500', '600', '700', '800'] });

export const metadata = {
  metadataBase: new URL('https://www.cevicheriabebecangrejo.com'),
  title: {
    default: 'Cevichería Bebé Cangrejo | Ceviche, Dúos y Tríos en Jicamarca, Anexo 8',
    template: '%s | Cevichería Bebé Cangrejo',
  },
  description: 'Cevichería peruana familiar en San Antonio de Jicamarca, Anexo 8. Ceviches frescos del día, Dúos y Tríos con Chicha Morada GRATIS, Rondas Marinas y delivery S/ 2–4.',
  keywords: ['cevichería jicamarca', 'ceviche anexo 8', 'cevichería bebé cangrejo', 'delivery ceviche lurigancho chosica', 'ronda marina jicamarca'],
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon-192.png', apple: '/icon-192.png' },
  openGraph: {
    type: 'website',
    locale: 'es_PE',
    url: 'https://www.cevicheriabebecangrejo.com',
    siteName: 'Cevichería Bebé Cangrejo',
    title: 'Cevichería Bebé Cangrejo | Ceviche Fresco y Chicha Gratis en Jicamarca',
    description: 'Pide Dúos, Tríos con Chicha Morada GRATIS y Rondas Marinas directo por WhatsApp. 5.0 estrellas en Google Maps.',
    images: [{ url: '/images/hero-ceviche.jpg', width: 1200, height: 900, alt: 'Ceviche de Pescado - Cevichería Bebé Cangrejo' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cevichería Bebé Cangrejo | Jicamarca, Anexo 8',
    description: 'Ceviches frescos, Dúos y Tríos con Chicha GRATIS y delivery S/ 2–4.',
    images: ['/images/hero-ceviche.jpg'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Restaurant',
      name: RESTAURANT.name,
      image: 'https://www.cevicheriabebecangrejo.com/images/hero-ceviche.jpg',
      url: 'https://www.cevicheriabebecangrejo.com',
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
        { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '21:00' },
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className={jakarta.className}>
        <AppProvider>
          <Shell>{children}</Shell>
        </AppProvider>
      </body>
    </html>
  );
}
