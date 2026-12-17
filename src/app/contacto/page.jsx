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
        <div className="bg-white rounded-3xl p-6 border border-[#0A2239]/10 shadow-sm">
          <p className="text-xs font-black uppercase text-[#E65127] mb-2">WhatsApp Pedidos</p>
          <p className="text-2xl font-black mb-2">{RESTAURANT.phoneDisplay}</p>
          <p className="text-sm text-[#64748B] mb-4">Confirmación rápida sin pagos online. Aceptamos Yape, Plin, efectivo y transferencia.</p>
          <a href={`https://wa.me/${RESTAURANT.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center w-full min-h-[46px] rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-sm">
            Escribir por WhatsApp
          </a>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-[#0A2239]/10 shadow-sm">
          <p className="text-xs font-black uppercase text-[#E65127] mb-2">Horario Oficial</p>
          <p className="text-sm font-bold text-[#0A2239] mb-1">{RESTAURANT.schedule.weekdays}</p>
          <p className="text-sm font-bold text-[#0A2239] mb-4">{RESTAURANT.schedule.weekends}</p>
          <p className="text-xs font-bold text-[#16A34A] bg-[#16A34A]/10 px-3 py-2 rounded-xl">🛵 Delivery: {RESTAURANT.deliveryRange} · Recojo gratis</p>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-[#0A2239]/10 shadow-sm">
          <p className="text-xs font-black uppercase text-[#E65127] mb-2">Ubicación</p>
          <p className="text-sm font-bold text-[#0A2239] mb-4">{RESTAURANT.address}</p>
          <a href={RESTAURANT.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center w-full min-h-[46px] rounded-2xl bg-[#0A2239] hover:bg-[#E65127] text-white font-extrabold text-sm transition-colors">
            Abrir en Google Maps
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
