import React from 'react';
import { PROMOS } from '../../data/restaurant';
import DishCard from '../../components/DishCard';

export const metadata = {
  title: 'Promociones de Ceviche con Chicha Morada Gratis',
  description: '4 Dúos y Tríos marinos con Chicha Morada GRATIS + 2 Rondas Marinas familiares a S/ 50 en Jicamarca, Anexo 8.',
  alternates: { canonical: '/promociones/' },
};

export default function PromocionesPage() {
  return (
    <main className="anim-page max-w-6xl mx-auto px-4 py-8 md:py-12 space-y-8">
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-[#0A2239] via-[#15436e] to-[#0A2239] text-white p-6 md:p-8 shadow-xl">
        <div className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12 anim-shimmer pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div><span className="text-xs font-extrabold uppercase text-amber-300">6 Combinaciones Oficiales</span><h1 className="text-3xl sm:text-4xl font-black mt-1">Promociones con Chicha Morada GRATIS</h1><p className="text-white/80 text-sm sm:text-base mt-1.5">4 Dúos y Tríos con 1 Chicha Morada GRATIS al instante + 2 Rondas Marinas familiares.</p></div>
          <div className="shrink-0 bg-[#16A34A] px-5 py-3 rounded-2xl font-black text-sm">🎁 Se suma automático al carrito</div>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{PROMOS.map((p) => <DishCard key={p.id} item={p} />)}</div>
    </main>
  );
}
