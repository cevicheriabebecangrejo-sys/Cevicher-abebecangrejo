'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Star, Plus, ArrowUpRight, Sparkles, CheckCircle2, ZoomIn, MapPin, Clock, MessageCircle, Waves
} from 'lucide-react';
import { PROMOS, MENU_ITEMS, REVIEWS, GALLERY_ITEMS, IMAGES, RESTAURANT, formatPEN } from '../data/restaurant';
import { useApp } from '../context/AppContext';
import { playTone } from '../utils/sounds';
import DishCard from './DishCard';
import ReviewWidget from './ReviewWidget';
import StoriesBar from './StoriesBar';
import MotionReveal from './MotionReveal';
import { Crab3D, Gift3D } from './Icons3D';

export default function HomeClient() {
  const {
    addToCart, soundEnabled, setLightboxItem, setIsAssistantOpen,
    getDishImage, getItemDetails, isSoldOut,
  } = useApp();

  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [comboType, setComboType] = useState('trio');
  const [comboRice, setComboRice] = useState('arroz-mariscos');
  const [comboFish, setComboFish] = useState('pescado');

  const comboId = `${comboType}-${comboFish}`;
  const comboObj = PROMOS.find((p) => p.id === comboId) || PROMOS[3];
  const comboPrice = getItemDetails(comboObj, comboRice).price;

  const cevicheDish = MENU_ITEMS[0];
  const trioDish = PROMOS[3];
  const rondaDish = PROMOS[4];

  const heroSlides = [
    { num: '01', short: 'Ceviche', badge: '01 · Pesca del día', sub: 'Limón fresco · Ají limo · Camote y choclo', item: cevicheDish, vId: null },
    { num: '02', short: 'Trío', badge: '02 · Chicha GRATIS', sub: 'Arroz o chaufa + Ceviche + Chicharrón crocante', item: trioDish, vId: trioDish.variants?.[0]?.id ?? null },
    { num: '03', short: 'Ronda', badge: '03 · 3–4 personas', sub: 'Bandeja familiar completa para compartir en mesa', item: rondaDish, vId: null },
  ];
  const activeHero = heroSlides[heroIdx] || heroSlides[0];

  useEffect(() => {
    if (heroPaused) return;
    const t = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % 3);
    }, 7000);
    return () => clearInterval(t);
  }, [heroPaused]);

  const marqueeItems = [
    'Ceviche de Pescado del Día',
    'Dúos y Tríos con Chicha GRATIS',
    'Ronda Marina Familiar',
    '5.0 ★ en Google Maps',
    'Delivery S/ 2–4 en Anexo 8',
    'Club VIP · Ruleta hasta S/ 100',
  ];

  return (
    <div className="overflow-x-hidden bg-[#F5FBFF] text-[#06203A]">
      {/* LIVE EDITABLE STORIES BAR */}
      <StoriesBar />

      {/* CLEAN, FAST EDITORIAL COASTAL HERO */}
      <section className="relative bg-ocean-aurora border-b border-[#0284C7]/12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-12 sm:pt-9 sm:pb-16 lg:py-14">
          <div className="grid lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* LEFT EDITORIAL TYPOGRAPHY */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-5">
              <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#0284C7]/20 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#06B6D4]" />
                <span className="text-[10.5px] sm:text-[11px] font-black uppercase tracking-[0.16em] text-[#06203A]">
                  Bebé Cangrejo · Anexo 8
                </span>
                <span className="text-[#0284C7]/40">•</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#0284C7]">
                  <Star className="w-3.5 h-3.5 fill-current text-[#06B6D4]" /> 5.0
                </span>
              </div>

              <h1 className="font-display text-[46px] sm:text-[64px] lg:text-[76px] font-bold leading-[0.98] tracking-[-0.03em] text-[#06203A]">
                Del mar
                <span className="block font-extrabold text-ocean-flow">a tu mesa.</span>
              </h1>

              <p className="text-[15px] sm:text-lg text-[#334155] leading-relaxed max-w-lg font-medium">
                Pesca fresca del día, dúos y tríos con <strong className="text-[#0284C7]">chicha gratis</strong> y rondas marinas para compartir. Pide en segundos directo por WhatsApp.
              </p>

              {/* PRIMARY ACTIONS */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href="/carta/"
                  onClick={() => playTone('click', soundEnabled)}
                  className="btn-ocean-motion tap-bounce inline-flex items-center justify-center gap-2 px-6 sm:px-7 min-h-[50px] rounded-full text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-[#0284C7]/20"
                >
                  Ver la carta <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/promociones/"
                  onClick={() => playTone('click', soundEnabled)}
                  className="tap-bounce inline-flex items-center justify-center gap-2 px-5 sm:px-6 min-h-[50px] rounded-full bg-[#06203A] hover:bg-[#0D3358] text-[#7DD3FC] font-black text-xs sm:text-sm uppercase tracking-wider shadow-md transition-colors"
                >
                  Promos + Chicha <ArrowUpRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => { playTone('pop', soundEnabled); setIsAssistantOpen(true); }}
                  className="tap-bounce inline-flex items-center justify-center gap-1.5 px-4 min-h-[50px] rounded-full bg-white hover:bg-[#E0F2FE] border border-[#0284C7]/20 text-[#06203A] font-extrabold text-xs uppercase tracking-wider shadow-sm cursor-pointer transition-colors"
                >
                  <Crab3D className="w-4 h-4 shrink-0" /> Chef
                </button>
              </div>

              {/* CLEAN TRUST METRICS */}
              <div className="grid grid-cols-3 gap-2.5 pt-1 max-w-lg">
                <div className="p-3 rounded-2xl bg-white border border-[#0284C7]/12 shadow-xs">
                  <p className="font-display text-lg sm:text-2xl font-extrabold text-[#06203A] tabular-nums">5.0 ★</p>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#0284C7]">Google Maps</p>
                </div>
                <div className="p-3 rounded-2xl bg-white border border-[#0284C7]/12 shadow-xs">
                  <p className="font-display text-lg sm:text-2xl font-extrabold text-[#0891B2] tabular-nums">S/ 2–4</p>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#475569]">Delivery GPS</p>
                </div>
                <div className="p-3 rounded-2xl bg-white border border-[#0284C7]/12 shadow-xs">
                  <p className="font-display text-lg sm:text-2xl font-extrabold text-[#059669] tabular-nums">Gratis</p>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#475569]">Chicha Dúo/Trío</p>
                </div>
              </div>
            </div>

            {/* RIGHT SINGLE FOCUSED HERO DISH CARD */}
            <div className="lg:col-span-6 space-y-2.5">
              <div className="relative rounded-[26px] overflow-hidden bg-white border-2 border-white shadow-[0_20px_50px_rgba(2,132,199,0.16)] group">
                <img
                  src={getDishImage(activeHero.item)}
                  alt={activeHero.item.name}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-[265px] sm:h-[380px] object-cover group-hover:scale-103 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06203A]/90 via-[#06203A]/20 to-transparent" />
                <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full bg-white/95 text-[#06203A] text-[10px] font-black uppercase tracking-widest shadow">
                    {activeHero.badge}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#06B6D4] text-white text-[10px] font-black uppercase tracking-wider shadow">
                    Al instante
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
                  <div className="min-w-0">
                    <p className="font-display font-extrabold text-xl sm:text-2xl leading-tight truncate">{activeHero.item.name}</p>
                    <p className="text-xs text-[#BAE6FD] font-semibold line-clamp-1">{activeHero.sub}</p>
                  </div>
                  <button
                    type="button"
                    disabled={isSoldOut(activeHero.item.id)}
                    onClick={() => addToCart(activeHero.item, activeHero.vId)}
                    className="tap-bounce px-4 py-2.5 rounded-full bg-[#38BDF8] hover:bg-white text-[#06203A] font-black text-xs shadow-lg cursor-pointer transition-colors shrink-0 whitespace-nowrap"
                  >
                    + {formatPEN(getItemDetails(activeHero.item, activeHero.vId).price)}
                  </button>
                </div>
              </div>

              {/* INTERACTIVE 3-DISH SWITCHER */}
              <div className="grid grid-cols-3 gap-2">
                {heroSlides.map((sl, idx) => (
                  <button
                    key={sl.num}
                    type="button"
                    onClick={() => { setHeroIdx(idx); setHeroPaused(true); playTone('click', soundEnabled); }}
                    className={`tap-bounce py-2.5 px-2 rounded-full text-[11px] font-black uppercase tracking-wider border transition-colors cursor-pointer ${
                      heroIdx === idx
                        ? 'bg-[#06203A] text-[#38BDF8] border-[#06203A] shadow-sm'
                        : 'bg-white text-[#06203A] border-[#0284C7]/20 hover:border-[#06B6D4]'
                    }`}
                  >
                    {sl.num} · {sl.short}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* CRISP STATIC COASTAL WAVE DIVIDER */}
        <div className="relative h-8 sm:h-11 overflow-hidden -mb-px">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="w-full h-full fill-[#06203A]">
            <path d="M0,74 C360,16 720,118 1080,54 C1260,24 1360,48 1440,70 L1440,120 L0,120 Z" />
          </svg>
        </div>

        {/* SINGLE SLEEK GPU MARQUEE */}
        <div className="bg-[#06203A] py-2.5 overflow-hidden">
          <div className="animate-marquee flex items-center gap-8 text-[11px] sm:text-xs font-display font-extrabold uppercase tracking-[0.16em] text-[#BAE6FD] whitespace-nowrap">
            {[...marqueeItems, ...marqueeItems].map((txt, idx) => (
              <span key={idx} className="inline-flex items-center gap-8">
                <span>{txt}</span>
                <Waves className="w-3.5 h-3.5 text-[#06B6D4]" />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 01: PLATOS ESTRELLA (DIRECT TO CART) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <MotionReveal>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7 pb-4 border-b border-[#0284C7]/15">
            <div className="space-y-1">
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#0891B2]">Los más pedidos</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#06203A]">
                Platos <span className="text-[#0284C7]">Estrella</span> de la Casa
              </h2>
            </div>
            <Link
              href="/carta/"
              onClick={() => playTone('click', soundEnabled)}
              className="tap-bounce inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#06203A] hover:text-white border border-[#0284C7]/20 text-xs font-black uppercase tracking-wider text-[#06203A] shadow-xs transition-colors"
            >
              Ver toda la carta <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </MotionReveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[MENU_ITEMS[0], PROMOS[3], MENU_ITEMS[4], PROMOS[4], MENU_ITEMS[5], MENU_ITEMS[7]].map((item, idx) => (
            <MotionReveal key={item.id} delay={(idx % 3) * 60}>
              <DishCard item={item} />
            </MotionReveal>
          ))}
        </div>
      </section>

      {/* SECTION 02: INTERACTIVE 3-STEP COMBO BUILDER */}
      <section className="bg-white border-y border-[#0284C7]/12 py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6 pb-4 border-b border-[#0284C7]/12">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-[#0891B2] mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> Armador Interactivo
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#06203A]">
                  Arma tu Dúo o Trío en <span className="text-[#0284C7]">3 toques</span>
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#CCFBF1] text-[#0F766E] text-xs font-black">
                <Gift3D className="w-4 h-4 shrink-0" /> Incluye 1 Chicha Morada GRATIS
              </span>
            </div>

            <div className="grid lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-8 grid sm:grid-cols-3 gap-3.5">
                {[
                  {
                    step: '01 · Tamaño',
                    val: comboType,
                    set: setComboType,
                    opts: [
                      ['duo', 'Dúo Marino', 'Arroz + Ceviche', IMAGES.duoPescado],
                      ['trio', 'Trío Marino', '+ Chicharrón', IMAGES.trioPescado],
                    ],
                  },
                  {
                    step: '02 · Arroz',
                    val: comboRice,
                    set: setComboRice,
                    opts: [
                      ['arroz-mariscos', 'Arroz Mariscos', 'Jugoso al pisco', IMAGES.arroz],
                      ['chaufa-mariscos', 'Chaufa Mariscos', 'Al wok', IMAGES.chaufa],
                    ],
                  },
                  {
                    step: '03 · Ceviche',
                    val: comboFish,
                    set: setComboFish,
                    opts: [
                      ['pota', 'De Pota', 'Tierna y fresca', IMAGES.cevichePota],
                      ['pescado', 'De Pescado', 'Pesca del día', IMAGES.cevichePescado],
                    ],
                  },
                ].map((col) => (
                  <div key={col.step} className="p-3.5 rounded-2xl bg-[#F5FBFF] border border-[#0284C7]/12">
                    <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#0891B2] mb-2.5">{col.step}</p>
                    <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                      {col.opts.map(([v, title, sub, img]) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => { col.set(v); playTone('click', soundEnabled); }}
                          className={`tap-bounce w-full p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                            col.val === v
                              ? 'bg-[#06203A] text-white border-[#06203A] shadow-sm'
                              : 'bg-white border-[#0284C7]/15 hover:border-[#06B6D4]'
                          }`}
                        >
                          <img src={img} alt={title} loading="lazy" decoding="async" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-xs sm:text-sm font-black truncate">{title}</span>
                            <span className={`block text-[10px] truncate ${col.val === v ? 'text-[#7DD3FC]' : 'text-[#64748B]'}`}>{sub}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* LIVE SUMMARY CARD */}
              <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#06203A] via-[#0B3B60] to-[#0E7490] text-white p-5 flex flex-col justify-between shadow-lg">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <img src={getDishImage(comboObj)} alt={comboObj.name} loading="lazy" decoding="async" className="w-14 h-14 rounded-xl object-cover ring-2 ring-[#38BDF8]/70 shrink-0" />
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[#67E8F9]">Tu combo listo</span>
                      <h3 className="font-display font-extrabold text-xl leading-tight">{comboObj.name}</h3>
                    </div>
                  </div>
                  <ul className="space-y-1.5 text-xs text-white/90 mb-5">
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" /> {comboRice === 'arroz-mariscos' ? 'Arroz con mariscos' : 'Chaufa de mariscos'}</li>
                    <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" /> Ceviche de {comboFish}</li>
                    {comboType === 'trio' && <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" /> Chicharrón de pota crocante</li>}
                    <li className="flex items-center gap-2 font-black text-[#6EE7B7]"><CheckCircle2 className="w-4 h-4 text-[#6EE7B7] shrink-0" /> 1 Chicha Morada GRATIS</li>
                  </ul>
                </div>
                <div>
                  <div className="flex items-baseline justify-between mb-3 pt-3 border-t border-white/15">
                    <span className="text-xs text-[#BAE6FD] font-bold uppercase tracking-wider">Total</span>
                    <span className="font-display text-3xl font-extrabold text-white tabular-nums">{formatPEN(comboPrice)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(comboObj, comboRice)}
                    className="tap-bounce w-full min-h-[48px] rounded-full bg-[#38BDF8] hover:bg-white text-[#06203A] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md cursor-pointer transition-colors"
                  >
                    <Plus className="w-4 h-4" /> Agregar combo al pedido
                  </button>
                </div>
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* SECTION 03: CLUB VIP & RULETA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <MotionReveal>
          <div className="rounded-[28px] bg-ocean-aurora border border-[#06B6D4]/30 p-6 sm:p-8 shadow-sm grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#0891B2] text-[11px] font-black uppercase tracking-[0.16em] shadow-xs">
                <Gift3D className="w-4 h-4 shrink-0" /> Club VIP · Tarjeta Digital
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#06203A] leading-[1.08]">
                Junta 7 sellos y gira la <span className="text-[#0284C7]">Ruleta VIP</span> de hasta S/ 100
              </h2>
              <div className="grid sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                <div className="p-3 rounded-2xl bg-white border border-[#0284C7]/12">
                  <span className="font-display font-extrabold text-[#0891B2] block mb-0.5">01 · Al registrarte</span>
                  <span className="font-bold text-[#06203A]">1.er sello de regalo gratis</span>
                </div>
                <div className="p-3 rounded-2xl bg-white border border-[#0284C7]/12">
                  <span className="font-display font-extrabold text-[#0891B2] block mb-0.5">02 · Sello 4</span>
                  <span className="font-bold text-[#06203A]">Chicha personal + cancha</span>
                </div>
                <div className="p-3 rounded-2xl bg-white border border-[#0284C7]/12">
                  <span className="font-display font-extrabold text-[#0891B2] block mb-0.5">03 · Sello 7</span>
                  <span className="font-bold text-[#06203A]">Giro en Ruleta de 13 premios</span>
                </div>
              </div>
            </div>
            <div className="lg:col-span-4 flex flex-col gap-2 lg:items-end">
              <Link
                href="/club/"
                onClick={() => playTone('click', soundEnabled)}
                className="btn-ocean-motion tap-bounce w-full lg:w-auto inline-flex items-center justify-center gap-2 px-7 min-h-[50px] rounded-full text-white font-black text-xs uppercase tracking-wider shadow-lg"
              >
                Activar mi Tarjeta VIP <ArrowUpRight className="w-4 h-4" />
              </Link>
              <p className="text-[11px] font-bold text-[#334155] text-center lg:text-right">
                Solo con tu nombre y celular · +2 sellos por amigo invitado
              </p>
            </div>
          </div>
        </MotionReveal>
      </section>

      {/* SECTION 04: GALERÍA */}
      <section className="bg-white border-y border-[#0284C7]/12 py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <MotionReveal>
            <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
              <div>
                <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#0891B2]">Galería</span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#06203A]">Así servimos en <span className="text-[#0284C7]">Bebé Cangrejo</span></h2>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] font-medium">Toca una foto para verla en grande</p>
            </div>
          </MotionReveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {GALLERY_ITEMS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => { playTone('click', soundEnabled); setLightboxItem(g); }}
                className="group w-full relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#0284C7]/12 shadow-xs hover:shadow-md text-left cursor-pointer transition-shadow"
              >
                <img src={g.image} alt={g.title} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06203A]/85 via-transparent to-transparent" />
                <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 text-[#0284C7] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow">
                  <ZoomIn className="w-4 h-4" />
                </span>
                <div className="absolute bottom-2.5 left-3 right-3 text-white">
                  <p className="font-extrabold text-xs sm:text-sm leading-tight">{g.title}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 05: RESEÑAS + ENCUÉNTRANOS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
        <MotionReveal>
          <div>
            <div className="mb-6 pb-4 border-b border-[#0284C7]/15">
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#0891B2]">Reseñas verificadas · 5.0 ★</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#06203A]">Lo que dicen nuestros <span className="text-[#0284C7]">clientes</span></h2>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {REVIEWS.map((r, i) => (
                <div key={r.id} className="bg-white rounded-2xl p-5 border border-[#0284C7]/12 shadow-xs flex flex-col">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-0.5 text-[#06B6D4]">
                      {[...Array(r.rating)].map((_, idx) => <Star key={idx} className="w-4 h-4 fill-current" />)}
                    </div>
                    <span className="font-display text-xs font-extrabold text-[#0284C7]/35">0{i + 1}</span>
                  </div>
                  <p className="text-sm sm:text-base font-medium text-[#06203A] mb-4 leading-relaxed">“{r.text}”</p>
                  <div className="mt-auto pt-3 border-t border-[#0284C7]/10 flex items-center justify-between text-xs text-[#64748B]">
                    <span className="font-extrabold text-[#06203A]">{r.author}</span>
                    <span>{r.source} ✓</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </MotionReveal>

        <ReviewWidget />

        <div className="rounded-[26px] bg-white border border-[#0284C7]/18 p-6 sm:p-8 shadow-xs grid md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-7 space-y-2">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#0891B2]">Encuéntranos</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#06203A]">
              El plan empieza en <span className="text-[#0284C7]">Anexo 8</span>
            </h2>
            <p className="text-sm text-[#475569] flex items-start gap-2 pt-1">
              <MapPin className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
              <span>{RESTAURANT.address}</span>
            </p>
            <p className="text-sm text-[#475569] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0284C7] shrink-0" />
              <span>{RESTAURANT.schedule.weekends}</span>
            </p>
          </div>
          <div className="md:col-span-5 flex flex-wrap gap-2.5 md:justify-end">
            <a
              href={RESTAURANT.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ocean-motion tap-bounce inline-flex items-center gap-1.5 px-6 py-3 rounded-full text-white font-black text-xs uppercase tracking-wider shadow-md"
            >
              Cómo llegar <ArrowUpRight className="w-4 h-4" />
            </a>
            <a
              href={`https://wa.me/${RESTAURANT.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="tap-bounce inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#F0F9FF] hover:bg-[#CCFBF1] border border-[#0284C7]/20 text-[#06203A] font-black text-xs uppercase tracking-wider transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#059669]" /> WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
