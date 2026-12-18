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
      <div className="bg-white rounded-[28px] p-6 md:p-10 border border-[#0A2239]/10 shadow-sm space-y-4">
        <span className="text-xs font-extrabold uppercase text-[#FF5A2C]">Transparencia</span>
        <h1 className="text-3xl font-black">Política de Privacidad</h1>
        <p className="text-sm sm:text-base opacity-85 leading-relaxed">En <strong>Cevichería Bebé Cangrejo</strong> no procesamos ni almacenamos datos de tarjetas bancarias en línea. Todos los pagos se coordinan directamente al confirmar tu pedido por WhatsApp.</p>
        <p className="text-sm sm:text-base opacity-85 leading-relaxed">Solo guardamos de forma segura los datos mínimos necesarios para preparar tu delivery y acreditar tus sellos y premios del <strong>Club VIP</strong> (nombre, celular y código de pedido).</p>
        <p className="text-sm sm:text-base opacity-85 leading-relaxed">Para consultas o eliminación de tus datos, escríbenos por WhatsApp al <strong>+51 {RESTAURANT.phoneDisplay}</strong>.</p>
        <Link href="/" className="inline-block px-5 py-2.5 rounded-xl bg-[#0A2239] hover:bg-[#0284C7] text-white font-bold text-sm transition-colors">← Volver al inicio</Link>
      </div>
    </main>
  );
}
