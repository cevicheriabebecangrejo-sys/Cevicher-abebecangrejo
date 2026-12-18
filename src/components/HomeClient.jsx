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
    }, 6000);
    return () => clearInterval(t);
  }, [heroPaused]);

  const signatureChampions = [
    {
      num: '01',
      kicker: 'El campeón de la casa',
      tagline: 'Pesca fresca del día marinada al instante con limón, ají limo, camote, choclo y cancha.',
      item: cevicheDish,
      variantId: null,
    },
    {
      num: '02',
      kicker: 'Chicha Morada GRATIS',
      tagline: 'Arroz o chaufa de mariscos, ceviche de pescado y chicharrón crocante en un solo golpe.',
      item: trioDish,
      variantId: trioDish.variants?.[0]?.id ?? null,
    },
    {
      num: '03',
      kicker: 'Hecho para compartir · 3–4 personas',
      tagline: 'Bandeja familiar completa con causa, ceviche, arroz, chaufa y chicharrón de pota.',
      item: rondaDish,
      variantId: null,
    },
  ];

  const menuChapters = [
    {
      num: '01',
      kicker: 'Ceviches y fríos',
      title: 'Frescura al instante',
      desc: 'Ceviche de pescado, pota, mixto, leche de tigre concentrada y causa acevichada por encargo.',
      image: getDishImage(cevicheDish),
      href: '/carta/',
      cta: 'Ver carta',
    },
    {
      num: '02',
      kicker: 'Dúos, tríos y rondas',
      title: 'Hecho para compartir',
      desc: 'Cada Dúo o Trío incluye Chicha Morada GRATIS. Rondas familiares listas para toda la mesa.',
      image: getDishImage(rondaDish),
      href: '/promociones/',
      cta: 'Ver promos',
    },
    {
      num: '03',
      kicker: 'Del wok y crocantes',
      title: 'Calientes de la casa',
      desc: 'Arroz con mariscos flambeado al pisco, chaufa marino al wok y chicharrón de pota crocante.',
      image: getDishImage(MENU_ITEMS[5]),
      href: '/carta/',
      cta: 'Ver carta',
    },
  ];

  const marqueeTop = [
    'Ceviche de Pescado del Día',
    'Ronda Marina Familiar',
    'Dúos y Tríos con Chicha GRATIS',
    'Leche de Tigre Concentrada',
    'Chicharrón de Pota Crocante',
  ];

  const marqueeBottom = [
    '5.0 Estrellas en Google Maps',
    'Delivery S/ 2–4 en Jicamarca Anexo 8',
    'Club VIP · Ruleta hasta S/ 100',
    'Sábados y Domingos · 9 a. m. – 6 p. m.',
    'Pide en 10 segundos por WhatsApp',
  ];

  return (
    <div className="overflow-x-hidden bg-[#F5FBFF] text-[#06203A]">
      {/* LIVE EDITABLE STORIES BAR */}
      <StoriesBar />

      {/* DYNAMIC OCEAN MOTION-GRAPHICS HERO */}
      <section className="relative bg-ocean-aurora overflow-hidden border-b border-[#0284C7]/15">
        {/* Animated floating coastal light orbs */}
        <div className="ocean-orb-1 pointer-events-none" />
        <div className="ocean-orb-2 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 pt-6 pb-16 sm:pt-10 sm:pb-20 lg:py-16 relative z-10">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* LEFT EDITORIAL MOTION TYPOGRAPHY */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6 animate-fade-in">
              <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#06B6D4]/30 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#06B6D4] animate-ping" />
                <span className="text-[10.5px] sm:text-[11px] font-black uppercase tracking-[0.18em] text-[#06203A]">
                  Cevichería Bebé Cangrejo · Anexo 8
                </span>
                <span className="text-[#0284C7]">•</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#0284C7]">
                  <Star className="w-3.5 h-3.5 fill-current text-[#06B6D4]" /> 5.0
                </span>
              </div>

              <h1 className="font-display text-[44px] sm:text-[64px] lg:text-[74px] font-extrabold uppercase leading-[0.92] tracking-[-0.04em] text-[#06203A]">
                DEL MAR
                <span className="block text-ocean-flow">A TU MESA.</span>
              </h1>

              <p className="text-[15px] sm:text-lg text-[#334155] leading-relaxed max-w-lg font-medium">
                Pesca fresca del día, dúos y tríos con <strong className="text-[#0284C7]">chicha gratis</strong> y rondas marinas para compartir. Personaliza tu picante y confirma en segundos por WhatsApp.
              </p>

              {/* MOTION ACTION ROW */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <Link
                  href="/carta/"
                  onClick={() => playTone('click', soundEnabled)}
                  className="btn-ocean-motion tap-bounce inline-flex items-center justify-center gap-2 px-7 min-h-[52px] rounded-full text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-xl shadow-[#0284C7]/25"
                >
                  Mira la carta <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/promociones/"
                  onClick={() => playTone('click', soundEnabled)}
                  className="tap-bounce inline-flex items-center justify-center gap-2 px-6 min-h-[52px] rounded-full bg-[#06203A] hover:bg-[#0D3358] text-[#7DD3FC] font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg transition-all"
                >
                  Promos + Chicha <ArrowUpRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => { playTone('pop', soundEnabled); setIsAssistantOpen(true); }}
                  className="tap-bounce inline-flex items-center justify-center gap-1.5 px-4 min-h-[52px] rounded-full bg-white/90 hover:bg-white border border-[#0284C7]/25 text-[#06203A] font-extrabold text-xs uppercase tracking-wider backdrop-blur-md shadow-sm cursor-pointer transition-all"
                >
                  <Crab3D className="w-4 h-4 shrink-0" /> Chef
                </button>
              </div>

              {/* GLASS COASTAL METRICS */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-2 max-w-lg">
                <div className="p-3 rounded-2xl bg-white/80 backdrop-blur-md border border-[#0284C7]/15 shadow-sm">
                  <p className="font-display text-xl sm:text-2xl font-extrabold text-[#06203A] tabular-nums">5.0 ★</p>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#0284C7]">10 reseñas</p>
                </div>
                <div className="p-3 rounded-2xl bg-white/80 backdrop-blur-md border border-[#0284C7]/15 shadow-sm">
                  <p className="font-display text-xl sm:text-2xl font-extrabold text-[#0891B2] tabular-nums">S/ 2–4</p>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#475569]">Delivery GPS</p>
                </div>
                <div className="p-3 rounded-2xl bg-white/80 backdrop-blur-md border border-[#0284C7]/15 shadow-sm">
                  <p className="font-display text-xl sm:text-2xl font-extrabold text-[#059669] tabular-nums">Gratis</p>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#475569]">Chicha Dúo/Trío</p>
                </div>
              </div>
            </div>

            {/* RIGHT FLOATING MOTION BENTO MOSAIC */}
            <div className="lg:col-span-6 grid grid-cols-12 gap-3 sm:gap-4 items-center">
              <div className="col-span-12 sm:col-span-8 space-y-2.5">
                <div
                  key={activeHero.num}
                  className="float-card-a animate-fade-in relative rounded-[28px] overflow-hidden bg-white border-2 border-white shadow-[0_28px_65px_rgba(2,132,199,0.22)] group"
                >
                  <img
                    src={getDishImage(activeHero.item)}
                    alt={activeHero.item.name}
                    className="w-full h-[270px] sm:h-[385px] object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06203A]/90 via-[#06203A]/20 to-transparent" />
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#06203A] text-[10px] font-black uppercase tracking-widest shadow">
                      {activeHero.badge}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-[#06B6D4] text-white text-[10px] font-black uppercase tracking-wider shadow animate-pulse">
                      Fresco hoy
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
                    <div>
                      <p className="font-display font-extrabold text-xl sm:text-2xl leading-tight">{activeHero.item.name}</p>
                      <p className="text-xs text-[#BAE6FD] font-semibold">{activeHero.sub}</p>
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
                {/* Interactive 3-Dish Switcher Pills */}
                <div className="grid grid-cols-3 gap-2">
                  {heroSlides.map((sl, idx) => (
                    <button
                      key={sl.num}
                      type="button"
                      onClick={() => { setHeroIdx(idx); setHeroPaused(true); playTone('click', soundEnabled); }}
                      className={`tap-bounce py-2 px-2.5 rounded-full text-[11px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                        heroIdx === idx
                          ? 'bg-[#06203A] text-[#38BDF8] border-[#06203A] shadow-md'
                          : 'bg-white/85 backdrop-blur-md text-[#06203A] border-[#0284C7]/20 hover:border-[#06B6D4]'
                      }`}
                    >
                      {sl.num} · {sl.short}
                    </button>
                  ))}
                </div>
              </div>

              <div className="col-span-12 sm:col-span-4 grid grid-cols-2 sm:grid-cols-1 gap-3 sm:gap-4">
                <Link
                  href="/promociones/"
                  onClick={() => playTone('click', soundEnabled)}
                  className="float-card-b relative rounded-[24px] overflow-hidden bg-white border-2 border-white shadow-[0_18px_40px_rgba(6,32,58,0.14)] group"
                >
                  <img
                    src={getDishImage(trioDish)}
                    alt="Trío Marino"
                    className="w-full h-[145px] sm:h-[195px] object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06203A]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white flex items-end justify-between gap-1">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#6EE7B7] block">Chicha gratis</span>
                      <p className="font-display font-extrabold text-sm leading-tight">Trío Marino</p>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-[#38BDF8] text-[#06203A] flex items-center justify-center shrink-0 group-hover:rotate-12 transition-transform">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>

                <Link
                  href="/club/"
                  onClick={() => playTone('click', soundEnabled)}
                  className="float-card-a relative rounded-[24px] overflow-hidden bg-white border-2 border-white shadow-[0_18px_40px_rgba(6,32,58,0.14)] group"
                >
                  <img
                    src={getDishImage(rondaDish)}
                    alt="Ronda Marina"
                    className="w-full h-[145px] sm:h-[195px] object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06203A]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white flex items-end justify-between gap-1">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#7DD3FC] block">3–4 personas</span>
                      <p className="font-display font-extrabold text-sm leading-tight">Ronda · S/ 50</p>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-white text-[#06203A] flex items-center justify-center shrink-0 group-hover:rotate-12 transition-transform">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ANIMATED LAYERED COASTAL SVG WAVES */}
        <div className="relative h-10 sm:h-14 overflow-hidden -mb-px">
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="wave-drift-1 absolute bottom-0 left-0 w-[200%] h-full fill-[#0891B2]/25">
            <path d="M0,64 C240,120 480,0 720,64 C960,120 1200,0 1440,64 L1440,120 L0,120 Z" />
          </svg>
          <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="wave-drift-2 absolute bottom-0 left-0 w-[200%] h-full fill-[#0891B2]">
            <path d="M0,78 C360,18 720,120 1080,58 C1260,28 1350,55 1440,78 L1440,120 L0,120 Z" />
          </svg>
        </div>

        {/* DUAL COUNTER-SCROLLING OCEAN MARQUEE */}
        <div className="bg-[#0891B2] py-2.5 overflow-hidden">
          <div className="animate-marquee flex items-center gap-8 text-[11px] sm:text-xs font-display font-extrabold uppercase tracking-[0.18em] text-white whitespace-nowrap">
            {[...marqueeTop, ...marqueeTop, ...marqueeTop].map((txt, idx) => (
              <span key={idx} className="inline-flex items-center gap-8">
                <span>{txt}</span>
                <Waves className="w-4 h-4 text-[#A5F3FC]" />
              </span>
            ))}
          </div>
        </div>
        <div className="bg-[#06203A] py-2.5 overflow-hidden border-t border-white/10">
          <div className="animate-marquee-reverse flex items-center gap-8 text-[10.5px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#7DD3FC] whitespace-nowrap">
            {[...marqueeBottom, ...marqueeBottom, ...marqueeBottom].map((txt, idx) => (
              <span key={idx} className="inline-flex items-center gap-8">
                <span>{txt}</span>
                <span className="text-[#06B6D4]">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 01: "LOS QUE ENTRAN PEGANDO." — NUMBERED SIGNATURE CHAMPIONS */}
      <section className="max-w-7xl mx-auto px-4 py-12 sm:py-16">
        <MotionReveal>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8 sm:mb-10 pb-5 border-b border-[#0284C7]/15">
            <div className="space-y-1.5">
              <p className="text-[11px] font-black uppercase tracking-[0.22em] text-[#0891B2]">
                Sabor marino con carácter
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-[#06203A] leading-[0.98]">
                Los que entran pegando.
              </h2>
            </div>
            <Link
              href="/carta/"
              onClick={() => playTone('click', soundEnabled)}
              className="tap-bounce inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-[#06203A] hover:text-white border border-[#0284C7]/25 text-xs font-black uppercase tracking-wider text-[#06203A] shadow-sm transition-all"
            >
              Ver toda la carta <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </MotionReveal>

        <div className="grid md:grid-cols-3 gap-6">
          {signatureChampions.map(({ num, kicker, tagline, item, variantId }, idx) => {
            const livePrice = getItemDetails(item, variantId).price;
            const out = isSoldOut(item.id);
            return (
              <MotionReveal key={item.id} delay={idx * 100}>
                <article className="group h-full bg-white rounded-[26px] overflow-hidden border border-[#0284C7]/15 shadow-[0_14px_38px_rgba(2,132,199,0.08)] hover:shadow-[0_26px_58px_rgba(2,132,199,0.18)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#E0F2FE]">
                    <img
                      src={getDishImage(item)}
                      alt={item.name}
                      className={`w-full h-full object-cover transition-transform duration-700 ${out ? 'grayscale opacity-70' : 'group-hover:scale-108'}`}
                      loading="lazy"
                    />
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                      <span className="font-display px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#06203A] text-xs font-extrabold tracking-wider shadow tabular-nums">
                        {num}
                      </span>
                      <span className="px-3.5 py-1 rounded-full bg-[#06203A]/95 text-[#38BDF8] text-xs font-black shadow tabular-nums">
                        {formatPEN(livePrice)}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 sm:p-6 flex-1 flex flex-col">
                    <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#0891B2] mb-1">
                      {kicker}
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#06203A] mb-2">
                      {item.name}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed mb-5 flex-1">
                      {tagline}
                    </p>
                    <button
                      type="button"
                      disabled={out}
                      onClick={() => addToCart(item, variantId)}
                      className="tap-bounce w-full min-h-[48px] rounded-full bg-[#F0F9FF] hover:bg-[#0284C7] hover:text-white disabled:opacity-50 border border-[#0284C7]/25 hover:border-[#0284C7] text-[#06203A] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      {out ? 'Agotado por hoy' : `Agregar · ${formatPEN(livePrice)}`}
                    </button>
                  </div>
                </article>
              </MotionReveal>
            );
          })}
        </div>
      </section>

      {/* SECTION 02: "NUESTRAS CARTAS" — NUMBERED 3-CHAPTER SHOWCASE */}
      <section className="bg-white border-y border-[#0284C7]/12 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4">
          <MotionReveal>
            <div className="max-w-2xl mb-8 sm:mb-10 space-y-1.5">
              <p className="text-[11px] font-black uppercase tracking-[0.22em] text-[#0891B2]">
                Nuestras cartas
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-[#06203A] leading-[0.98]">
                Elige tu próximo antojo.
              </h2>
              <p className="text-sm sm:text-base text-[#475569] font-medium pt-1">
                Desde un ceviche clásico hasta rondas familiares y wok marino, preparados al momento en Anexo 8.
              </p>
            </div>
          </MotionReveal>

          <div className="grid md:grid-cols-3 gap-5 sm:gap-6">
            {menuChapters.map((ch, idx) => (
              <MotionReveal key={ch.num} delay={idx * 100}>
                <Link
                  href={ch.href}
                  onClick={() => playTone('click', soundEnabled)}
                  className="group h-full rounded-[26px] bg-[#F5FBFF] border border-[#0284C7]/15 overflow-hidden hover:border-[#06B6D4] hover:shadow-[0_20px_48px_rgba(6,182,212,0.16)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
                >
                  <div className="aspect-[16/10] overflow-hidden relative">
                    <img
                      src={ch.image}
                      alt={ch.title}
                      className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700"
                      loading="lazy"
                    />
                    <span className="font-display absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#06203A] text-[11px] font-extrabold tracking-wider shadow">
                      {ch.num}
                    </span>
                  </div>
                  <div className="p-5 sm:p-6 flex-1 flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#0891B2] mb-1">
                      {ch.kicker}
                    </span>
                    <h3 className="font-display text-xl font-extrabold text-[#06203A] mb-2">{ch.title}</h3>
                    <p className="text-sm text-[#475569] leading-relaxed mb-5 flex-1">{ch.desc}</p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#0284C7] group-hover:gap-2.5 transition-all">
                      {ch.cta} <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 03: INTERACTIVE 3-STEP COMBO BUILDER (OCEAN MOTION) */}
      <section className="max-w-7xl mx-auto px-4 py-12 sm:py-16">
        <MotionReveal>
          <div className="bg-white rounded-[30px] p-5 sm:p-9 border border-[#0284C7]/15 shadow-[0_20px_55px_rgba(2,132,199,0.08)]">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-7 pb-5 border-b border-[#0284C7]/12">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-[#0891B2] mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> Armador Interactivo
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#06203A]">
                  Arma tu Dúo o Trío en 3 toques.
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#CCFBF1] text-[#0F766E] text-xs font-black">
                <Gift3D className="w-4 h-4 shrink-0" /> Incluye 1 Chicha Morada GRATIS
              </span>
            </div>

            <div className="grid lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
              <div className="lg:col-span-8 grid sm:grid-cols-3 gap-3.5 sm:gap-4">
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
                  <div key={col.step} className="p-4 rounded-2xl bg-[#F5FBFF] border border-[#0284C7]/12">
                    <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#0891B2] mb-3">{col.step}</p>
                    <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                      {col.opts.map(([v, title, sub, img]) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => { col.set(v); playTone('click', soundEnabled); }}
                          className={`tap-bounce w-full p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                            col.val === v
                              ? 'bg-[#06203A] text-white border-[#06203A] shadow-md'
                              : 'bg-white border-[#0284C7]/15 hover:border-[#06B6D4]'
                          }`}
                        >
                          <img src={img} alt={title} className="w-11 h-11 rounded-lg object-cover shrink-0" />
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

              {/* Live Ocean Summary Card */}
              <div className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-[#06203A] via-[#0B3B60] to-[#0E7490] text-white p-5 sm:p-6 flex flex-col justify-between shadow-xl">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <img src={getDishImage(comboObj)} alt={comboObj.name} className="w-16 h-16 rounded-xl object-cover ring-2 ring-[#38BDF8]/70 shrink-0" />
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[#67E8F9]">Tu combo listo</span>
                      <h3 className="font-display font-extrabold text-xl leading-tight">{comboObj.name}</h3>
                    </div>
                  </div>
                  <ul className="space-y-2 text-xs text-white/90 mb-5">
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
                    className="tap-bounce w-full min-h-[48px] rounded-full bg-[#38BDF8] hover:bg-white text-[#06203A] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
                  >
                    <Plus className="w-4 h-4" /> Agregar combo al pedido
                  </button>
                </div>
              </div>
            </div>
          </div>
        </MotionReveal>
      </section>

      {/* SECTION 04: CLUB VIP & RULETA (LIQUID TURQUOISE GLASS CARD) */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <MotionReveal>
          <div className="rounded-[30px] bg-ocean-aurora border border-[#06B6D4]/35 p-6 sm:p-9 shadow-[0_18px_48px_rgba(6,182,212,0.14)] grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/90 text-[#0891B2] text-[11px] font-black uppercase tracking-[0.16em] shadow-sm">
                <Gift3D className="w-4 h-4 shrink-0" /> Club VIP · Tarjeta Digital
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#06203A] leading-[1.04]">
                Junta 7 sellos y gira la Ruleta VIP de hasta S/ 100.
              </h2>
              <div className="grid sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                <div className="p-3.5 rounded-2xl bg-white/85 backdrop-blur-md border border-[#0284C7]/15">
                  <span className="font-display font-extrabold text-[#0891B2] block mb-0.5">01 · Al registrarte</span>
                  <span className="font-bold text-[#06203A]">1.er sello de regalo gratis</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/85 backdrop-blur-md border border-[#0284C7]/15">
                  <span className="font-display font-extrabold text-[#0891B2] block mb-0.5">02 · Sello 4</span>
                  <span className="font-bold text-[#06203A]">Chicha personal + cancha</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-white/85 backdrop-blur-md border border-[#0284C7]/15">
                  <span className="font-display font-extrabold text-[#0891B2] block mb-0.5">03 · Sello 7</span>
                  <span className="font-bold text-[#06203A]">Giro en Ruleta de 13 premios</span>
                </div>
              </div>
            </div>
            <div className="lg:col-span-4 flex flex-col gap-2.5 lg:items-end">
              <Link
                href="/club/"
                onClick={() => playTone('click', soundEnabled)}
                className="btn-ocean-motion tap-bounce w-full lg:w-auto inline-flex items-center justify-center gap-2 px-7 min-h-[52px] rounded-full text-white font-black text-xs uppercase tracking-wider shadow-xl"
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

      {/* SECTION 05: FEATURED DISHES GRID */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <MotionReveal>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7 pb-4 border-b border-[#0284C7]/15">
            <div>
              <span className="text-[11px] font-black uppercase tracking-[0.22em] text-[#0891B2]">Favoritos de Jicamarca</span>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#06203A]">Platos Estrella de la Casa</h2>
            </div>
            <Link href="/carta/" className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#0284C7] hover:text-[#06203A]">
              Ver carta completa <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </MotionReveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {[MENU_ITEMS[0], PROMOS[3], MENU_ITEMS[4], PROMOS[4], MENU_ITEMS[5], MENU_ITEMS[7]].map((item, idx) => (
            <MotionReveal key={item.id} delay={(idx % 3) * 80}>
              <DishCard item={item} />
            </MotionReveal>
          ))}
        </div>
      </section>

      {/* SECTION 06: EDITORIAL PHOTO GALLERY */}
      <section className="bg-white border-y border-[#0284C7]/12 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4">
          <MotionReveal>
            <div className="flex flex-wrap items-end justify-between gap-3 mb-7">
              <div>
                <span className="text-[11px] font-black uppercase tracking-[0.22em] text-[#0891B2]">Galería Gastronómica</span>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#06203A]">Así servimos en Bebé Cangrejo.</h2>
              </div>
              <p className="text-xs sm:text-sm text-[#475569] font-medium">Toca cualquier foto para verla en grande y pedir</p>
            </div>
          </MotionReveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {GALLERY_ITEMS.map((g, idx) => (
              <MotionReveal key={g.id} delay={(idx % 4) * 70}>
                <button
                  type="button"
                  onClick={() => { playTone('click', soundEnabled); setLightboxItem(g); }}
                  className="group w-full relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#0284C7]/15 shadow-sm hover:shadow-xl text-left cursor-pointer transition-all"
                >
                  <img src={g.image} alt={g.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06203A]/85 via-[#06203A]/10 to-transparent" />
                  <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 text-[#0284C7] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow">
                    <ZoomIn className="w-4 h-4" />
                  </span>
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <p className="font-extrabold text-xs sm:text-sm leading-tight">{g.title}</p>
                  </div>
                </button>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 07: REVIEWS + ENCUÉNTRANOS */}
      <section className="max-w-7xl mx-auto px-4 py-12 sm:py-16 space-y-10">
        <MotionReveal>
          <div>
            <div className="flex flex-wrap items-end justify-between gap-3 mb-7 pb-4 border-b border-[#0284C7]/15">
              <div>
                <span className="text-[11px] font-black uppercase tracking-[0.22em] text-[#0891B2]">Reseñas verificadas · 5.0 ★</span>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#06203A]">Lo que dicen nuestros clientes.</h2>
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4 sm:gap-5">
              {REVIEWS.map((r, i) => (
                <div key={r.id} className="bg-white rounded-2xl p-6 border border-[#0284C7]/15 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-0.5 text-[#06B6D4]">
                      {[...Array(r.rating)].map((_, idx) => <Star key={idx} className="w-4 h-4 fill-current" />)}
                    </div>
                    <span className="font-display text-xs font-extrabold text-[#0284C7]/35">0{i + 1}</span>
                  </div>
                  <p className="text-base font-medium text-[#06203A] mb-4 leading-relaxed">“{r.text}”</p>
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

        <MotionReveal>
          <div className="rounded-[28px] bg-white border border-[#0284C7]/20 p-6 sm:p-9 shadow-[0_14px_40px_rgba(2,132,199,0.08)] grid md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-2">
              <span className="text-[11px] font-black uppercase tracking-[0.22em] text-[#0891B2]">Encuéntranos</span>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#06203A]">
                El plan empieza en Anexo 8.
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
                className="btn-ocean-motion tap-bounce inline-flex items-center gap-1.5 px-6 py-3 rounded-full text-white font-black text-xs uppercase tracking-wider shadow-lg"
              >
                Cómo llegar <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href={`https://wa.me/${RESTAURANT.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="tap-bounce inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#F0F9FF] hover:bg-[#CCFBF1] border border-[#0284C7]/20 text-[#06203A] font-black text-xs uppercase tracking-wider transition-all"
              >
                <MessageCircle className="w-4 h-4 text-[#059669]" /> WhatsApp
              </a>
            </div>
          </div>
        </MotionReveal>
      </section>
    </div>
  );
}
