import React from 'react';
import Link from 'next/link';
import { RESTAURANT } from '../../data/restaurant';

export const metadata = {
  title: 'Política de Privacidad',
  alternates: { canonical: '/privacidad/' },
};

export default function PrivacidadPage() {
  return (
    <main className="anim-page max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-[28px] p-6 md:p-10 border shadow-sm space-y-4">
        <span className="text-xs font-extrabold uppercase text-[#FF5A2C]">Transparencia</span>
        <h1 className="text-3xl font-black">Política de Privacidad</h1>
        <p className="text-sm sm:text-base opacity-80 leading-relaxed">En <strong>Cevichería Bebé Cangrejo</strong> esta Web App no almacena datos en servidores externos ni procesa pagos con tarjeta en línea.</p>
        <p className="text-sm sm:text-base opacity-80 leading-relaxed">Tu carrito, dirección frecuente y últimos pedidos se guardan únicamente en tu propio navegador (<code>localStorage</code>).</p>
        <p className="text-sm sm:text-base opacity-80 leading-relaxed">Para consultas o eliminación de datos enviados por WhatsApp, escríbenos al <strong>+51 {RESTAURANT.phoneDisplay}</strong>.</p>
        <Link href="/" className="inline-block px-5 py-2.5 rounded-xl bg-[#0A2239] text-white font-bold text-sm">← Volver al inicio</Link>
      </div>
    </main>
  );
}
