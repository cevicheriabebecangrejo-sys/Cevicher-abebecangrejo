import React from 'react';
import HomeClient from '../components/HomeClient';

export const metadata = {
  title: 'Cevichería Bebé Cangrejo | Ceviche fresco en Jicamarca, Anexo 8',
  alternates: { canonical: '/' },
};

export default function HomePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: 'Cevichería Bebé Cangrejo',
    url: 'https://cevicheriabebecangrejo.com/',
    image: 'https://cevicheriabebecangrejo.com/images/portada.jpg',
    telephone: '+51943534956',
    servesCuisine: 'Peruvian Seafood',
    priceRange: 'S/ 12 - S/ 50',
    address: { '@type': 'PostalAddress', streetAddress: 'Los Jazmines Mz. J5, San Antonio de Jicamarca, Anexo 8', addressLocality: 'Lurigancho-Chosica', addressRegion: 'Lima', postalCode: '15461', addressCountry: 'PE' },
    aggregateRating: { '@type': 'AggregateRating', ratingValue: '5.0', reviewCount: '10' },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '21:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday', 'Sunday'], opens: '09:00', closes: '18:00' },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HomeClient />
    </>
  );
}
