import React from 'react';
import { Star, ExternalLink } from 'lucide-react';
import { IMAGES, RESTAURANT, REVIEWS } from '../../data/restaurant';
import GalleryGrid from '../../components/GalleryGrid';

export const metadata = {
  title: 'Nosotros, Chef Jheyson P. L. y Reseñas 5.0',
  description: 'Conoce la historia familiar de Cevichería Bebé Cangrejo, al Chef Jheyson P. L., nuestras reseñas verificadas de 5.0 en Google Maps y nuestra galería.',
  alternates: { canonical: '/nosotros/' },
};

export default function NosotrosPage() {
  return (
    <main className="anim-page max-w-6xl mx-auto px-4 py-8 md:py-12 space-y-12">
      <div className="bg-white rounded-[28px] p-6 md:p-10 border border-[#0A2239]/10 shadow-sm grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 rounded-3xl overflow-hidden shadow-xl border-4 border-[#FAF6F0]">
          <img src={IMAGES.chef} alt="Chef Jheyson P. L. con ceviche fresco en Cevichería Bebé Cangrejo" className="w-full aspect-[4/5] object-cover object-top" />
          <div className="bg-[#0A2239] text-white p-4 flex items-center gap-3">
            <img src={IMAGES.mascot} alt="Chef Jheyson P. L." className="w-12 h-12 rounded-2xl object-cover border-2 border-amber-300" />
            <div><div className="text-[11px] font-bold uppercase text-amber-300">Chef de la casa</div><div className="font-black text-lg">{RESTAURANT.chefName}</div></div>
          </div>
        </div>
        <div className="lg:col-span-7 space-y-4">
          <span className="text-xs font-extrabold uppercase text-[#FF5A2C]">Sazón de Familia</span>
          <h1 className="text-3xl sm:text-4xl font-black">Pasión por la buena mesa peruana en Jicamarca</h1>
          <p className="opacity-80 leading-relaxed">En <strong>Cevichería Bebé Cangrejo</strong> preparamos cada plato al momento con pesca seleccionada y el toque casero de <strong>{RESTAURANT.chefName}</strong></p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {[{ v: '100%', l: 'Insumos frescos' }, { v: '5.0 ⭐', l: 'Google Maps' }, { v: '10', l: 'Reseñas reales' }, { v: 'Al día', l: 'Preparación fresca' }].map((m) => (
              <div key={m.l} className="bg-[#FAF6F0] rounded-2xl p-3.5 border border-[#0A2239]/10"><div className="text-xl font-black tabular-nums">{m.v}</div><div className="text-xs opacity-70">{m.l}</div></div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <h2 className="text-2xl sm:text-3xl font-black">Clientes que nos recomiendan (5.0 ⭐)</h2>
          <a href={RESTAURANT.reviewUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A2239] hover:bg-[#0284C7] text-white font-bold text-sm transition-colors">Dejar reseña <ExternalLink className="w-4 h-4" /></a>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {REVIEWS.map((r) => (
            <div key={r.id} className="bg-white rounded-3xl p-6 border border-[#0A2239]/10 shadow-sm flex flex-col justify-between">
              <div><div className="flex gap-1 text-amber-400 mb-3">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-400" />)}</div><p className="font-semibold">“{r.text}”</p></div>
              <div className="mt-5 pt-3 border-t border-[#0A2239]/10 flex justify-between text-xs"><span className="font-extrabold">{r.author}</span><span className="font-bold text-[#16A34A]">{r.source}</span></div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <h2 className="text-2xl sm:text-3xl font-black">Galería de Platos</h2>
          <p className="text-xs font-bold text-[#64748B]">Toca cualquier foto para ampliarla y navegar con las flechas</p>
        </div>
        <GalleryGrid />
      </div>
    </main>
  );
}
