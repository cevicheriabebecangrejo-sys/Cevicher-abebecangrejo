import React from 'react';
import { RESTAURANT, FAQS } from '../../data/restaurant';
import ReviewWidget from '../../components/ReviewWidget';

export const metadata = {
  title: 'Contacto, Horario y Delivery en Jicamarca',
  description: 'Ubicación en San Antonio de Jicamarca Anexo 8, horario oficial, delivery S/ 2 a S/ 4 y pedidos por WhatsApp 943 534 956.',
};

export default function ContactoPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:py-10 space-y-10 sm:space-y-12">
      <div className="bg-gradient-to-br from-[#06182B] to-[#11355A] text-white rounded-[28px] sm:rounded-[32px] p-6 sm:p-10 shadow-xl">
        <span className="text-xs font-extrabold uppercase tracking-wider text-[#FCD34D]">Atención directa</span>
        <h1 className="text-3xl sm:text-5xl font-black mt-1 mb-3">Contacto, Horario y Ubicación</h1>
        <p className="text-sm sm:text-base text-white/80 max-w-2xl">
          Pide por WhatsApp o visítanos en San Antonio de Jicamarca, Anexo 8. Delivery local de {RESTAURANT.deliveryRange} y recojo en tienda gratis.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-5 sm:gap-6">
        <div className="bg-white rounded-3xl p-6 border border-[#0A2239]/10 shadow-sm flex flex-col justify-between">
          <p className="text-xs font-black uppercase text-[#E65127] mb-2">WhatsApp Pedidos</p>
          <p className="text-2xl font-black mb-2">{RESTAURANT.phoneDisplay}</p>
          <p className="text-sm text-[#64748B] mb-4">Confirmación rápida sin pagos online. Aceptamos Yape, Plin, efectivo y transferencia.</p>
          <a href={`https://wa.me/${RESTAURANT.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center w-full min-h-[46px] rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-sm">
            Escribir por WhatsApp
          </a>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-[#0A2239]/10 shadow-sm flex flex-col justify-between">
          <p className="text-xs font-black uppercase text-[#E65127] mb-2">Horario Oficial</p>
          <p className="text-sm font-bold text-[#0A2239] mb-1">{RESTAURANT.schedule.weekdays}</p>
          <p className="text-sm font-bold text-[#0A2239] mb-4">{RESTAURANT.schedule.weekends}</p>
          <p className="text-xs font-bold text-[#16A34A] bg-[#16A34A]/10 px-3 py-2 rounded-xl">🛵 Delivery: {RESTAURANT.deliveryRange} · Recojo gratis</p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-[#0A2239]/10 shadow-sm flex flex-col justify-between">
          <p className="text-xs font-black uppercase text-[#E65127] mb-2">Ubicación</p>
          <p className="text-sm font-bold text-[#0A2239] mb-4">{RESTAURANT.address}</p>
          <a href={RESTAURANT.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center w-full min-h-[46px] rounded-2xl bg-[#0A2239] hover:bg-[#E65127] text-white font-extrabold text-sm transition-colors">
            Abrir en Google Maps
          </a>
        </div>
      </div>

      {/* Official Social Media Showcase */}
      <div className="bg-white rounded-[28px] sm:rounded-[32px] p-6 sm:p-7 border border-[#0A2239]/10 shadow-sm space-y-4">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-[#E65127]">Comunidad Bebé Cangrejo</span>
          <h2 className="font-black text-xl sm:text-2xl text-[#0A2239] mt-0.5">Síguenos en nuestras redes sociales</h2>
          <p className="text-xs sm:text-sm text-[#64748B] mt-1">Mira nuestros platos recién salidos, promociones del día y videos de cocina.</p>
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <a
            href={RESTAURANT.socials.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 rounded-2xl bg-[#0A0A0A] hover:bg-[#1E1E1E] text-white transition-all shadow-sm"
          >
            <span className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>
            </span>
            <div className="min-w-0">
              <p className="font-black text-sm">TikTok</p>
              <p className="text-xs text-white/75 truncate">{RESTAURANT.socials.tiktokHandle}</p>
            </div>
          </a>

          <a
            href={RESTAURANT.socials.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-[#833AB4] via-[#E1306C] to-[#F77737] hover:opacity-95 text-white transition-all shadow-sm"
          >
            <span className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
            </span>
            <div className="min-w-0">
              <p className="font-black text-sm">Instagram</p>
              <p className="text-xs text-white/85 truncate">{RESTAURANT.socials.instagramHandle}</p>
            </div>
          </a>

          <a
            href={RESTAURANT.socials.facebook}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 rounded-2xl bg-[#1877F2] hover:bg-[#1565D8] text-white transition-all shadow-sm"
          >
            <span className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            </span>
            <div className="min-w-0">
              <p className="font-black text-sm">Facebook</p>
              <p className="text-xs text-white/85 truncate">{RESTAURANT.socials.facebookLabel}</p>
            </div>
          </a>
        </div>
      </div>

      {/* Embedded Interactive Google Map with Verified CID Pin */}
      <div className="bg-white rounded-[28px] sm:rounded-[32px] p-4 sm:p-5 border border-[#0A2239]/10 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="font-black text-xl text-[#0A2239]">Cómo llegar en el mapa</h2>
          <a href={RESTAURANT.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-extrabold text-[#E65127] hover:underline">
            Abrir ruta en Google Maps →
          </a>
        </div>
        <div className="rounded-2xl overflow-hidden border border-[#0A2239]/10 h-[320px] sm:h-[360px] bg-[#FFFBF5]">
          <iframe
            title="Mapa Cevichería Bebé Cangrejo"
            src={RESTAURANT.mapsEmbedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      {/* Interactive 5-star review section */}
      <ReviewWidget />

      {/* FAQs */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-black mb-6">Preguntas Frecuentes</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {FAQS.map((f, i) => (
            <div key={i} className="bg-white rounded-3xl p-6 border border-[#0A2239]/10 shadow-sm">
              <h3 className="font-extrabold text-base text-[#0A2239] mb-2">{f.q}</h3>
              <p className="text-sm text-[#475569] leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
