'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Flame, UtensilsCrossed, Star, Plus, ArrowRight, Sparkles,
  CheckCircle2, ZoomIn
} from 'lucide-react';
import { PROMOS, MENU_ITEMS, REVIEWS, GALLERY_ITEMS, IMAGES, formatPEN } from '../data/restaurant';
import { useApp } from '../context/AppContext';
import { playTone } from '../utils/sounds';
import DishCard from './DishCard';
import ReviewWidget from './ReviewWidget';
import StoriesBar from './StoriesBar';
import { Crab3D, Gift3D, Star3D, Scooter3D, Card3D } from './Icons3D';

export default function HomeClient() {
  const { addToCart, soundEnabled, setLightboxItem, setIsAssistantOpen } = useApp();
  const [comboType, setComboType] = useState('trio');
  const [comboRice, setComboRice] = useState('arroz-mariscos');
  const [comboFish, setComboFish] = useState('pescado');

  const comboId = `${comboType}-${comboFish}`;
  const comboObj = PROMOS.find((p) => p.id === comboId) || PROMOS[3];

  const marqueeItems = [
    { icon: <Gift3D className="w-4 h-4 shrink-0" />, text: 'Chicha Morada GRATIS en Dúos y Tríos' },
    { icon: <Scooter3D className="w-4 h-4 shrink-0" />, text: 'Delivery S/ 2 a S/ 4 en Jicamarca Anexo 8' },
    { icon: <Star3D className="w-4 h-4 shrink-0" />, text: '5.0 Estrellas en Google Maps' },
    { icon: <Crab3D className="w-4 h-4 shrink-0" />, text: 'Pescado y Mariscos Frescos del Día' },
    { icon: <Card3D className="w-4 h-4 shrink-0" />, text: 'Yape · Plin · Efectivo · Transferencia' },
  ];

  return (
    <div className="overflow-x-hidden">
      <StoriesBar />
      {/* EDITORIAL BENTO HERO */}
      <section className="relative bg-gradient-to-br from-[#06182B] via-[#0A2239] to-[#11355A] text-white overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#E65127]/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#16A34A]/15 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 lg:py-16 grid lg:grid-cols-12 gap-7 lg:gap-8 items-center relative z-10">
          <div className="lg:col-span-6 space-y-5 sm:space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#16A34A]/20 border border-[#4ADE80]/35 text-[#86EFAC] text-[11px] sm:text-xs font-extrabold">
                <Gift3D className="w-4 h-4 shrink-0" /> Chicha Morada GRATIS en Dúos y Tríos
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#FCD34D] text-[11px] sm:text-xs font-extrabold">
                <Star className="w-3.5 h-3.5 fill-current" /> 5.0 Google Maps
              </span>
            </div>

            <h1 className="text-[32px] sm:text-5xl lg:text-[56px] font-black leading-[1.06] tracking-tight">
              El verdadero sabor marino de <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF7B54] to-[#FBBF24]">Jicamarca</span>, directo a tu mesa.
            </h1>

            <p className="text-sm sm:text-lg text-white/80 leading-relaxed max-w-xl">
              Ceviches frescos del día, dúos, tríos y rondas marinas preparados al instante. Personaliza tu picante, arma tu combo y confirma en segundos por WhatsApp.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3">
              <Link
                href="/promociones/"
                onClick={() => playTone('click', soundEnabled)}
                className="inline-flex items-center justify-center gap-2 px-6 min-h-[50px] sm:min-h-[54px] rounded-2xl bg-gradient-to-r from-[#E65127] to-[#D9431A] hover:from-[#cf451f] hover:to-[#b83714] text-white font-black text-sm sm:text-base shadow-xl shadow-[#E65127]/35 transition-all"
              >
                <Flame className="w-5 h-5" /> Ver Promociones
              </Link>
              <div className="grid grid-cols-2 sm:flex gap-2.5 sm:gap-3">
                <Link
                  href="/carta/"
                  onClick={() => playTone('click', soundEnabled)}
                  className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 min-h-[48px] sm:min-h-[54px] rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-extrabold text-xs sm:text-base backdrop-blur-md transition-all"
                >
                  <UtensilsCrossed className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" /> La Carta
                </Link>
                <button
                  type="button"
                  onClick={() => { playTone('pop', soundEnabled); setIsAssistantOpen(true); }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 sm:px-5 min-h-[48px] sm:min-h-[54px] rounded-2xl bg-[#FCD34D] hover:bg-[#F59E0B] text-[#06182B] font-black text-xs sm:text-sm cursor-pointer transition-all"
                >
                  <Crab3D className="w-5 h-5 shrink-0" /> Hablar al Chef
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-1 max-w-lg">
              <div className="p-3 sm:p-3.5 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-sm">
                <p className="text-lg sm:text-2xl font-black text-[#FCD34D] tabular-nums">5.0 ⭐</p>
                <p className="text-[10px] sm:text-[11px] font-bold text-white/75">10 reseñas reales</p>
              </div>
              <div className="p-3 sm:p-3.5 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-sm">
                <p className="text-lg sm:text-2xl font-black text-[#4ADE80] tabular-nums">100%</p>
                <p className="text-[10px] sm:text-[11px] font-bold text-white/75">Insumos frescos</p>
              </div>
              <div className="p-3 sm:p-3.5 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-sm">
                <p className="text-lg sm:text-2xl font-black text-white tabular-nums">S/ 2–4</p>
                <p className="text-[10px] sm:text-[11px] font-bold text-white/75">Delivery local</p>
              </div>
            </div>
          </div>

          {/* RIGHT BENTO VISUAL MOSAIC */}
          <div className="lg:col-span-6 grid grid-cols-12 gap-3 sm:gap-3.5">
            <div className="col-span-12 sm:col-span-8 relative rounded-[24px] sm:rounded-[28px] overflow-hidden border border-white/15 shadow-2xl group">
              <img src={IMAGES.cevichePescado} alt="Ceviche de Pescado" className="w-full h-[240px] sm:h-[360px] object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06182B]/90 via-transparent to-transparent" />
              <div className="absolute bottom-3.5 left-3.5 right-3.5 sm:bottom-4 sm:left-4 sm:right-4 flex items-end justify-between gap-2">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E65127] text-white text-[10px] font-black mb-1">EL FAVORITO</span>
                  <p className="font-black text-lg sm:text-xl leading-tight">Ceviche de Pescado</p>
                  <p className="text-[11px] sm:text-xs text-white/80">Pesca fresca · Limón · Ají limo</p>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(MENU_ITEMS[0])}
                  className="px-3.5 sm:px-4 py-2.5 rounded-xl bg-white text-[#0A2239] hover:bg-[#FCD34D] font-black text-xs shadow-lg cursor-pointer transition-colors shrink-0 whitespace-nowrap"
                >
                  + S/ 18.00
                </button>
              </div>
            </div>

            <div className="col-span-12 sm:col-span-4 grid grid-cols-2 sm:grid-cols-1 gap-3 sm:gap-3.5">
              <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 shadow-xl group">
                <img src={IMAGES.trioPescado} alt="Trío Marino" className="w-full h-[135px] sm:h-[173px] object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06182B]/90 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3">
                  <span className="text-[10px] font-extrabold text-[#4ADE80] block">CHICHA GRATIS</span>
                  <p className="font-black text-xs sm:text-sm">Trío Marino · S/ 28</p>
                </div>
              </div>
              <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 shadow-xl group">
                <img src={IMAGES.ronda} alt="Ronda Marina" className="w-full h-[135px] sm:h-[173px] object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06182B]/90 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3">
                  <span className="text-[10px] font-extrabold text-[#FCD34D] block">3–4 PERSONAS</span>
                  <p className="font-black text-xs sm:text-sm">Ronda Marina · S/ 50</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Animated Infinite Ribbon (Fixed real JSX icons) */}
        <div className="bg-[#E65127] py-3 overflow-hidden border-t border-white/15">
          <div className="animate-marquee flex items-center gap-8 text-xs sm:text-sm font-black text-white whitespace-nowrap">
            {[...marqueeItems, ...marqueeItems].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-2">
                {item.icon}
                <span>{item.text}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* LUXURY EXPERIENCE TRUST STRIP */}
      <section className="max-w-7xl mx-auto px-4 mt-5 sm:mt-6 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {[
            { title: 'Pesca Fresca del Día', sub: 'Preparado al instante', accent: 'from-[#0A2239] to-[#12385E]' },
            { title: 'Delivery Rápido', sub: 'S/ 2 a S/ 4 · Con GPS', accent: 'from-[#E65127] to-[#C23310]' },
            { title: '5.0 en Google Maps', sub: '10 reseñas verificadas', accent: 'from-[#D97706] to-[#B45309]' },
            { title: 'Club VIP de Sellos', sub: 'Sello 4 Chicha · 7 Ruleta', accent: 'from-[#16A34A] to-[#15803D]' },
          ].map((c) => (
            <div key={c.title} className="bg-white/95 backdrop-blur-xl rounded-2xl p-3.5 sm:p-4 border border-[#0A2239]/10 shadow-[0_12px_30px_rgba(10,34,57,0.08)] flex items-center gap-2.5 sm:gap-3">
              <span className={`w-2 sm:w-2.5 h-9 sm:h-10 rounded-full bg-gradient-to-b ${c.accent} shrink-0`} />
              <div className="min-w-0">
                <p className="font-black text-xs sm:text-sm text-[#0A2239] leading-tight">{c.title}</p>
                <p className="text-[10px] sm:text-[11px] font-semibold text-[#64748B] truncate">{c.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* INTERACTIVE 3-STEP COMBO BUILDER */}
      <section className="max-w-7xl mx-auto px-4 py-10 sm:py-12">
        <div className="bg-white rounded-[28px] sm:rounded-[32px] p-5 sm:p-9 border border-[#0A2239]/10 shadow-[0_18px_50px_rgba(10,34,57,0.08)]">
          <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-7">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#E65127] mb-1">
                <Sparkles className="w-4 h-4" /> Armador Interactivo
              </span>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight">Arma tu Dúo o Trío en 3 toques</h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#16A34A]/15 text-[#15803D] text-xs font-black">
              <Gift3D className="w-4 h-4 shrink-0" /> Incluye 1 Chicha Morada GRATIS
            </span>
          </div>

          <div className="grid lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
            <div className="lg:col-span-8 grid sm:grid-cols-3 gap-3.5 sm:gap-4">
              {/* Step 1 */}
              <div className="p-3.5 sm:p-4 rounded-3xl bg-[#FFFBF5] border border-[#0A2239]/10">
                <p className="text-xs font-black uppercase text-[#E65127] mb-3">1. Tamaño del combo</p>
                <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                  {[
                    ['duo', 'Dúo Marino', 'Arroz + Ceviche', IMAGES.duoPescado],
                    ['trio', 'Trío Marino', '+ Chicharrón', IMAGES.trioPescado],
                  ].map(([v, title, sub, img]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => { setComboType(v); playTone('click', soundEnabled); }}
                      className={`w-full p-2.5 rounded-2xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${comboType === v ? 'bg-[#0A2239] text-white border-[#0A2239] shadow-md' : 'bg-white border-[#0A2239]/10 hover:border-[#E65127]'}`}
                    >
                      <img src={img} alt={title} className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-xs sm:text-sm font-black truncate">{title}</span>
                        <span className={`block text-[10px] sm:text-[11px] truncate ${comboType === v ? 'text-white/75' : 'text-[#64748B]'}`}>{sub}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2 */}
              <div className="p-3.5 sm:p-4 rounded-3xl bg-[#FFFBF5] border border-[#0A2239]/10">
                <p className="text-xs font-black uppercase text-[#E65127] mb-3">2. Elige tu arroz</p>
                <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                  {[
                    ['arroz-mariscos', 'Arroz Mariscos', 'Jugoso al pisco', IMAGES.arroz],
                    ['chaufa-mariscos', 'Chaufa Mariscos', 'Al wok', IMAGES.chaufa],
                  ].map(([v, title, sub, img]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => { setComboRice(v); playTone('click', soundEnabled); }}
                      className={`w-full p-2.5 rounded-2xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${comboRice === v ? 'bg-[#0A2239] text-white border-[#0A2239] shadow-md' : 'bg-white border-[#0A2239]/10 hover:border-[#E65127]'}`}
                    >
                      <img src={img} alt={title} className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-xs sm:text-sm font-black truncate">{title}</span>
                        <span className={`block text-[10px] sm:text-[11px] truncate ${comboRice === v ? 'text-white/75' : 'text-[#64748B]'}`}>{sub}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 3 */}
              <div className="p-3.5 sm:p-4 rounded-3xl bg-[#FFFBF5] border border-[#0A2239]/10">
                <p className="text-xs font-black uppercase text-[#E65127] mb-3">3. Tu ceviche</p>
                <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                  {[
                    ['pota', 'De Pota', 'Tierna y fresca', IMAGES.cevichePota],
                    ['pescado', 'De Pescado', 'Pesca del día', IMAGES.cevichePescado],
                  ].map(([v, title, sub, img]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => { setComboFish(v); playTone('click', soundEnabled); }}
                      className={`w-full p-2.5 rounded-2xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${comboFish === v ? 'bg-[#0A2239] text-white border-[#0A2239] shadow-md' : 'bg-white border-[#0A2239]/10 hover:border-[#E65127]'}`}
                    >
                      <img src={img} alt={title} className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-xs sm:text-sm font-black truncate">{title}</span>
                        <span className={`block text-[10px] sm:text-[11px] truncate ${comboFish === v ? 'text-white/75' : 'text-[#64748B]'}`}>{sub}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Summary Card */}
            <div className="lg:col-span-4 rounded-3xl bg-gradient-to-br from-[#071A2F] to-[#123659] text-white p-5 sm:p-6 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <img src={comboObj.image} alt={comboObj.name} className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#FCD34D]/60 shrink-0" />
                  <div>
                    <span className="text-[11px] font-extrabold text-[#4ADE80]">TU COMBO LISTO</span>
                    <h3 className="font-black text-xl leading-tight">{comboObj.name}</h3>
                  </div>
                </div>
                <ul className="space-y-2 text-xs text-white/85 mb-5">
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" /> {comboRice === 'arroz-mariscos' ? 'Arroz con mariscos' : 'Chaufa de mariscos'}</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" /> Ceviche de {comboFish}</li>
                  {comboType === 'trio' && <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" /> Chicharrón de pota crocante</li>}
                  <li className="flex items-center gap-2 font-black text-[#FCD34D]"><CheckCircle2 className="w-4 h-4 text-[#FCD34D] shrink-0" /> 1 Chicha Morada GRATIS</li>
                </ul>
              </div>
              <div>
                <div className="flex items-baseline justify-between mb-3">
                  <span className="text-xs text-white/65 font-bold">Total del combo</span>
                  <span className="text-3xl font-black text-[#FCD34D] tabular-nums">{formatPEN(comboObj.price)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(comboObj, comboRice)}
                  className="w-full min-h-[50px] rounded-2xl bg-[#E65127] hover:bg-[#cf451f] text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
                >
                  <Plus className="w-5 h-5" /> Agregar este combo al pedido
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED FAVORITES */}
      <section className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6 sm:mb-7">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-[#E65127]">Los más pedidos</span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">Platos Estrella de la Casa</h2>
          </div>
          <Link href="/carta/" className="inline-flex items-center gap-1.5 text-sm font-black text-[#E65127] hover:underline">
            Ver carta completa <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {[MENU_ITEMS[0], PROMOS[3], MENU_ITEMS[4], PROMOS[4], MENU_ITEMS[5], MENU_ITEMS[6]].map((item) => (
            <DishCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* CLUB BEBÉ CANGREJO — TARJETA DE SELLOS DIGITAL */}
      <section className="max-w-7xl mx-auto px-4 py-6">
        <div className="rounded-[28px] sm:rounded-[32px] bg-gradient-to-r from-[#081726] via-[#0F2640] to-[#19385A] text-white p-6 sm:p-9 border border-[#F59E0B]/30 shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F59E0B]/20 text-[#FCD34D] text-xs font-black">
              <Gift3D className="w-4 h-4 shrink-0" /> NUEVO · TARJETA DIGITAL DE SELLOS
            </span>
            <h2 className="text-2xl sm:text-3xl font-black leading-tight">Junta 7 sellos (1.° gratis) y gira la Ruleta VIP: Platos GRATIS, S/ 15, S/ 30, S/ 50 y hasta S/ 100</h2>
            <p className="text-sm text-white/80">
              Activa tu tarjeta digital con QR en 10 segundos y gana <strong>+2 sellos extra</strong> por cada amigo que invites con tu código.
            </p>
          </div>
          <Link
            href="/club/"
            className="w-full lg:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-7 min-h-[52px] rounded-2xl bg-gradient-to-r from-[#F59E0B] to-[#E65127] hover:from-[#D97706] hover:to-[#cf451f] text-white font-black text-sm shadow-xl"
          >
            Activar mi Tarjeta VIP <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* INTERACTIVE PHOTO GALLERY */}
      <section className="max-w-7xl mx-auto px-4 py-10 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6 sm:mb-7">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-[#E65127]">Galería Gastronómica</span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">Así servimos en Bebé Cangrejo</h2>
          </div>
          <p className="text-xs sm:text-sm text-[#64748B]">Toca cualquier foto para verla en grande y pedir</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {GALLERY_ITEMS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => { playTone('click', soundEnabled); setLightboxItem(g); }}
              className="group relative aspect-[4/3] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#0A2239]/10 shadow-md text-left cursor-pointer"
            >
              <img src={g.image} alt={g.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06182B]/85 via-[#06182B]/15 to-transparent" />
              <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 text-[#0A2239] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow">
                <ZoomIn className="w-4 h-4" />
              </span>
              <div className="absolute bottom-2.5 left-3 right-3 text-white">
                <p className="font-extrabold text-xs sm:text-sm leading-tight">{g.title}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* VERIFIED GOOGLE REVIEWS + INTERACTIVE 5-STAR REVIEW EXPRESS */}
      <section className="max-w-7xl mx-auto px-4 py-8 sm:py-10 space-y-8">
        <div>
          <div className="text-center max-w-2xl mx-auto mb-7">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] text-xs font-black mb-2">
              <Star className="w-3.5 h-3.5 fill-current" /> 5.0 Estrellas en Google Maps
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight">Lo que dicen nuestros clientes</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4 sm:gap-5">
            {REVIEWS.map((r) => (
              <div key={r.id} className="bg-white rounded-3xl p-5 sm:p-6 border border-[#0A2239]/10 shadow-sm hover:shadow-lg transition-shadow flex flex-col">
                <div className="flex items-center gap-1 text-[#F59E0B] mb-3">
                  {[...Array(r.rating)].map((_, idx) => <Star key={idx} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-base font-medium text-[#0A2239] mb-4">“{r.text}”</p>
                <div className="mt-auto pt-2 flex items-center justify-between text-xs text-[#64748B]">
                  <span className="font-extrabold text-[#0A2239]">{r.author}</span>
                  <span>{r.source} ✓</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <ReviewWidget />
      </section>
    </div>
  );
}
