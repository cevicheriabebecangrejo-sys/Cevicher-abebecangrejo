'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Star, Plus, ArrowUpRight, Sparkles, CheckCircle2, ZoomIn, MapPin, Clock, MessageCircle
} from 'lucide-react';
import { PROMOS, MENU_ITEMS, REVIEWS, GALLERY_ITEMS, IMAGES, RESTAURANT, formatPEN } from '../data/restaurant';
import { useApp } from '../context/AppContext';
import { playTone } from '../utils/sounds';
import DishCard from './DishCard';
import ReviewWidget from './ReviewWidget';
import StoriesBar from './StoriesBar';
import { Crab3D, Gift3D } from './Icons3D';

export default function HomeClient() {
  const {
    addToCart, soundEnabled, setLightboxItem, setIsAssistantOpen,
    getDishImage, getItemDetails, isSoldOut,
  } = useApp();

  const [comboType, setComboType] = useState('trio');
  const [comboRice, setComboRice] = useState('arroz-mariscos');
  const [comboFish, setComboFish] = useState('pescado');

  const comboId = `${comboType}-${comboFish}`;
  const comboObj = PROMOS.find((p) => p.id === comboId) || PROMOS[3];
  const comboPrice = getItemDetails(comboObj, comboRice).price;

  const cevicheDish = MENU_ITEMS[0];
  const trioDish = PROMOS[3];
  const rondaDish = PROMOS[4];

  const signatureChampions = [
    {
      num: '01',
      kicker: 'El campeón de la casa',
      tagline: 'Pesca fresca del día marinada al instante con ají limo, camote, choclo y cancha.',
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

  const marqueeFlavors = [
    'Ceviche de Pescado',
    'Ronda Marina Familiar',
    'Dúos y Tríos con Chicha GRATIS',
    'Leche de Tigre',
    'Arroz con Mariscos al Pisco',
    'Chicharrón de Pota Crocante',
    'Club VIP · Ruleta hasta S/ 100',
    'Delivery S/ 2–4 en Jicamarca Anexo 8',
  ];

  return (
    <div className="overflow-x-hidden bg-[#FAF7F2] text-[#0A2239]">
      {/* LIVE EDITABLE STORIES BAR */}
      <StoriesBar />

      {/* EDITORIAL COASTAL LIGHT HERO (INSPIRED BY SAN ISIDRO GASTRONOMIC DESIGN) */}
      <section className="relative border-b border-[#0A2239]/10 bg-[#FAF7F2]">
        <div className="max-w-7xl mx-auto px-4 pt-5 pb-10 sm:pt-9 sm:pb-14 lg:py-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* LEFT EDITORIAL TYPOGRAPHY */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-black uppercase tracking-[0.18em] text-[#0A2239]/70">
                <span>CEVICHERÍA BEBÉ CANGREJO · ANEXO 8</span>
                <span className="text-[#E65127]">•</span>
                <span className="inline-flex items-center gap-1 text-[#B45309]">
                  <Star className="w-3.5 h-3.5 fill-current text-[#F59E0B]" /> 5.0 GOOGLE
                </span>
              </div>

              <h1 className="text-[42px] sm:text-[62px] lg:text-[72px] font-black uppercase leading-[0.94] tracking-[-0.035em] text-[#0A2239]">
                DEL MAR
                <span className="block text-[#E65127]">A TU MESA.</span>
              </h1>

              <p className="text-[15px] sm:text-lg text-[#475569] leading-relaxed max-w-lg font-medium">
                ¿Ceviche fresco, trío con chicha gratis o ronda familiar? Aquí se prepara al instante con pesca del día y confirmas tu pedido en segundos por WhatsApp.
              </p>

              {/* EDITORIAL ACTION ROW */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <Link
                  href="/carta/"
                  onClick={() => playTone('click', soundEnabled)}
                  className="inline-flex items-center justify-center gap-2 px-6 min-h-[50px] rounded-full bg-[#0A2239] hover:bg-[#133659] text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-[#0A2239]/15 transition-all"
                >
                  Mira la carta <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/promociones/"
                  onClick={() => playTone('click', soundEnabled)}
                  className="inline-flex items-center justify-center gap-2 px-6 min-h-[50px] rounded-full bg-[#E65127] hover:bg-[#cf451f] text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-[#E65127]/20 transition-all"
                >
                  Promos + Chicha <ArrowUpRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => { playTone('pop', soundEnabled); setIsAssistantOpen(true); }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[50px] rounded-full bg-white hover:bg-[#FFF3E8] border border-[#0A2239]/15 text-[#0A2239] font-extrabold text-xs uppercase tracking-wider cursor-pointer transition-all"
                >
                  <Crab3D className="w-4 h-4 shrink-0" /> Chef
                </button>
              </div>

              {/* ARCHITECTURAL HAIRLINE STATS */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#0A2239]/12 max-w-lg">
                <div>
                  <p className="text-xl sm:text-2xl font-black text-[#0A2239] tabular-nums">5.0 ★</p>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">10 reseñas</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-black text-[#E65127] tabular-nums">S/ 2–4</p>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Delivery local</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-black text-[#0A2239] tabular-nums">Gratis</p>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">Chicha en Dúo/Trío</p>
                </div>
              </div>
            </div>

            {/* RIGHT EDITORIAL BENTO PHOTO FRAME */}
            <div className="lg:col-span-6 grid grid-cols-12 gap-3 sm:gap-4">
              <div className="col-span-12 sm:col-span-8 relative rounded-[26px] overflow-hidden bg-white border border-[#0A2239]/12 shadow-[0_22px_55px_rgba(10,34,57,0.10)] group">
                <img
                  src={getDishImage(cevicheDish)}
                  alt={cevicheDish.name}
                  className="w-full h-[270px] sm:h-[400px] object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081A2C]/85 via-[#081A2C]/15 to-transparent" />
                <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-white/95 text-[#0A2239] text-[10px] font-black uppercase tracking-widest shadow-sm">
                    01 · Clásico de la casa
                  </span>
                </div>
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
                  <div>
                    <p className="font-black text-xl sm:text-2xl leading-tight tracking-tight">{cevicheDish.name}</p>
                    <p className="text-xs text-white/80 font-medium">Pesca del día · Ají limo · Camote y choclo</p>
                  </div>
                  <button
                    type="button"
                    disabled={isSoldOut(cevicheDish.id)}
                    onClick={() => addToCart(cevicheDish)}
                    className="px-4 py-2.5 rounded-full bg-white hover:bg-[#FCD34D] disabled:opacity-50 text-[#0A2239] font-black text-xs shadow-lg cursor-pointer transition-colors shrink-0 whitespace-nowrap"
                  >
                    + {formatPEN(getItemDetails(cevicheDish, null).price)}
                  </button>
                </div>
              </div>

              <div className="col-span-12 sm:col-span-4 grid grid-cols-2 sm:grid-cols-1 gap-3 sm:gap-4">
                <Link
                  href="/promociones/"
                  onClick={() => playTone('click', soundEnabled)}
                  className="relative rounded-[22px] overflow-hidden bg-white border border-[#0A2239]/12 shadow-md group"
                >
                  <img
                    src={getDishImage(trioDish)}
                    alt="Trío Marino"
                    className="w-full h-[145px] sm:h-[192px] object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081A2C]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white flex items-end justify-between gap-1">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#86EFAC] block">Chicha gratis</span>
                      <p className="font-black text-sm leading-tight">Trío Marino</p>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-white/90 text-[#0A2239] flex items-center justify-center shrink-0">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>

                <Link
                  href="/club/"
                  onClick={() => playTone('click', soundEnabled)}
                  className="relative rounded-[22px] overflow-hidden bg-white border border-[#0A2239]/12 shadow-md group"
                >
                  <img
                    src={getDishImage(rondaDish)}
                    alt="Ronda Marina"
                    className="w-full h-[145px] sm:h-[192px] object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081A2C]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 text-white flex items-end justify-between gap-1">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#FCD34D] block">Para compartir</span>
                      <p className="font-black text-sm leading-tight">Ronda · S/ 50</p>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-white/90 text-[#0A2239] flex items-center justify-center shrink-0">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* EDITORIAL ARCHITECTURAL MARQUEE RIBBON */}
        <div className="bg-[#0A2239] py-3.5 overflow-hidden border-t border-[#0A2239]">
          <div className="animate-marquee flex items-center gap-8 text-[11px] sm:text-xs font-black uppercase tracking-[0.18em] text-white/95 whitespace-nowrap">
            {[...marqueeFlavors, ...marqueeFlavors].map((txt, idx) => (
              <span key={idx} className="inline-flex items-center gap-8">
                <span>{txt}</span>
                <span className="text-[#F59E0B]">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 01: "LOS QUE ENTRAN PEGANDO." — NUMBERED SIGNATURE CHAMPIONS */}
      <section className="max-w-7xl mx-auto px-4 py-12 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 sm:mb-10 pb-5 border-b border-[#0A2239]/12">
          <div className="space-y-1.5">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#E65127]">
              Sabor marino con carácter
            </p>
            <h2 className="text-3xl sm:text-5xl font-black tracking-[-0.03em] text-[#0A2239] leading-[1.02]">
              Los que entran pegando.
            </h2>
          </div>
          <Link
            href="/carta/"
            onClick={() => playTone('click', soundEnabled)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#0A2239] hover:text-white border border-[#0A2239]/15 text-xs font-black uppercase tracking-wider text-[#0A2239] transition-all"
          >
            Ver toda la carta <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {signatureChampions.map(({ num, kicker, tagline, item, variantId }) => {
            const livePrice = getItemDetails(item, variantId).price;
            const out = isSoldOut(item.id);
            return (
              <article
                key={item.id}
                className="group bg-white rounded-[26px] overflow-hidden border border-[#0A2239]/12 shadow-[0_12px_36px_rgba(10,34,57,0.06)] hover:shadow-[0_22px_50px_rgba(10,34,57,0.12)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#0A2239]/5">
                  <img
                    src={getDishImage(item)}
                    alt={item.name}
                    className={`w-full h-full object-cover transition-transform duration-700 ${out ? 'grayscale opacity-70' : 'group-hover:scale-105'}`}
                    loading="lazy"
                  />
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-white/95 text-[#0A2239] text-xs font-black tracking-wider shadow-sm tabular-nums">
                      {num}
                    </span>
                    <span className="px-3.5 py-1 rounded-full bg-[#0A2239] text-[#FCD34D] text-xs font-black shadow-sm tabular-nums">
                      {formatPEN(livePrice)}
                    </span>
                  </div>
                </div>
                <div className="p-5 sm:p-6 flex-1 flex flex-col">
                  <p className="text-[11px] font-black uppercase tracking-[0.16em] text-[#E65127] mb-1">
                    {kicker}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-black tracking-tight text-[#0A2239] mb-2">
                    {item.name}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed mb-5 flex-1">
                    {tagline}
                  </p>
                  <button
                    type="button"
                    disabled={out}
                    onClick={() => addToCart(item, variantId)}
                    className="w-full min-h-[46px] rounded-full bg-[#FAF7F2] hover:bg-[#E65127] hover:text-white disabled:opacity-50 border border-[#0A2239]/15 hover:border-[#E65127] text-[#0A2239] font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {out ? 'Agotado por hoy' : `Agregar al pedido · ${formatPEN(livePrice)}`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* SECTION 02: "NUESTRAS CARTAS" — NUMBERED 3-CHAPTER SHOWCASE */}
      <section className="bg-white border-y border-[#0A2239]/10 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="max-w-2xl mb-8 sm:mb-10 space-y-1.5">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-[#E65127]">
              Nuestras cartas
            </p>
            <h2 className="text-3xl sm:text-5xl font-black tracking-[-0.03em] text-[#0A2239] leading-[1.02]">
              Elige tu próximo antojo.
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] font-medium pt-1">
              Desde un ceviche clásico hasta rondas familiares y wok marino, preparados al momento en Anexo 8.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-5 sm:gap-6">
            {menuChapters.map((ch) => (
              <Link
                key={ch.num}
                href={ch.href}
                onClick={() => playTone('click', soundEnabled)}
                className="group rounded-[26px] bg-[#FAF7F2] border border-[#0A2239]/12 overflow-hidden hover:border-[#E65127]/50 hover:shadow-xl transition-all flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden relative">
                  <img
                    src={ch.image}
                    alt={ch.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[#0A2239] text-[11px] font-black tracking-wider">
                    {ch.num}
                  </span>
                </div>
                <div className="p-5 sm:p-6 flex-1 flex flex-col">
                  <span className="text-[10px] font-black uppercase tracking-[0.18em] text-[#E65127] mb-1">
                    {ch.kicker}
                  </span>
                  <h3 className="text-xl font-black text-[#0A2239] mb-2">{ch.title}</h3>
                  <p className="text-sm text-[#475569] leading-relaxed mb-5 flex-1">{ch.desc}</p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#0A2239] group-hover:text-[#E65127] transition-colors">
                    {ch.cta} <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 03: INTERACTIVE 3-STEP COMBO BUILDER (CLEAN LIGHT EDITORIAL) */}
      <section className="max-w-7xl mx-auto px-4 py-12 sm:py-16">
        <div className="bg-white rounded-[30px] p-5 sm:p-9 border border-[#0A2239]/12 shadow-[0_18px_50px_rgba(10,34,57,0.06)]">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7 pb-5 border-b border-[#0A2239]/10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.18em] text-[#E65127] mb-1">
                <Sparkles className="w-3.5 h-3.5" /> Armador Interactivo
              </span>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#0A2239]">
                Arma tu Dúo o Trío en 3 toques.
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#DCFCE7] text-[#15803D] text-xs font-black">
              <Gift3D className="w-4 h-4 shrink-0" /> Incluye 1 Chicha Morada GRATIS
            </span>
          </div>

          <div className="grid lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
            <div className="lg:col-span-8 grid sm:grid-cols-3 gap-3.5 sm:gap-4">
              {/* 01 */}
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#0A2239]/10">
                <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#E65127] mb-3">01 · Tamaño</p>
                <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                  {[
                    ['duo', 'Dúo Marino', 'Arroz + Ceviche', IMAGES.duoPescado],
                    ['trio', 'Trío Marino', '+ Chicharrón', IMAGES.trioPescado],
                  ].map(([v, title, sub, img]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => { setComboType(v); playTone('click', soundEnabled); }}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${comboType === v ? 'bg-[#0A2239] text-white border-[#0A2239] shadow-sm' : 'bg-white border-[#0A2239]/10 hover:border-[#E65127]'}`}
                    >
                      <img src={img} alt={title} className="w-11 h-11 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-xs sm:text-sm font-black truncate">{title}</span>
                        <span className={`block text-[10px] truncate ${comboType === v ? 'text-white/75' : 'text-[#64748B]'}`}>{sub}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 02 */}
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#0A2239]/10">
                <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#E65127] mb-3">02 · Arroz</p>
                <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                  {[
                    ['arroz-mariscos', 'Arroz Mariscos', 'Jugoso al pisco', IMAGES.arroz],
                    ['chaufa-mariscos', 'Chaufa Mariscos', 'Al wok', IMAGES.chaufa],
                  ].map(([v, title, sub, img]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => { setComboRice(v); playTone('click', soundEnabled); }}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${comboRice === v ? 'bg-[#0A2239] text-white border-[#0A2239] shadow-sm' : 'bg-white border-[#0A2239]/10 hover:border-[#E65127]'}`}
                    >
                      <img src={img} alt={title} className="w-11 h-11 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-xs sm:text-sm font-black truncate">{title}</span>
                        <span className={`block text-[10px] truncate ${comboRice === v ? 'text-white/75' : 'text-[#64748B]'}`}>{sub}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 03 */}
              <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#0A2239]/10">
                <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#E65127] mb-3">03 · Ceviche</p>
                <div className="grid grid-cols-2 sm:grid-cols-1 gap-2">
                  {[
                    ['pota', 'De Pota', 'Tierna y fresca', IMAGES.cevichePota],
                    ['pescado', 'De Pescado', 'Pesca del día', IMAGES.cevichePescado],
                  ].map(([v, title, sub, img]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => { setComboFish(v); playTone('click', soundEnabled); }}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${comboFish === v ? 'bg-[#0A2239] text-white border-[#0A2239] shadow-sm' : 'bg-white border-[#0A2239]/10 hover:border-[#E65127]'}`}
                    >
                      <img src={img} alt={title} className="w-11 h-11 rounded-lg object-cover shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-xs sm:text-sm font-black truncate">{title}</span>
                        <span className={`block text-[10px] truncate ${comboFish === v ? 'text-white/75' : 'text-[#64748B]'}`}>{sub}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Clean Live Summary Card */}
            <div className="lg:col-span-4 rounded-2xl bg-[#0A2239] text-white p-5 sm:p-6 flex flex-col justify-between shadow-lg">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <img src={getDishImage(comboObj)} alt={comboObj.name} className="w-16 h-16 rounded-xl object-cover ring-2 ring-[#FCD34D]/60 shrink-0" />
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.16em] text-[#4ADE80]">Tu combo listo</span>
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
                <div className="flex items-baseline justify-between mb-3 pt-3 border-t border-white/15">
                  <span className="text-xs text-white/70 font-bold uppercase tracking-wider">Total</span>
                  <span className="text-3xl font-black text-[#FCD34D] tabular-nums">{formatPEN(comboPrice)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(comboObj, comboRice)}
                  className="w-full min-h-[48px] rounded-full bg-[#E65127] hover:bg-[#cf451f] text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
                >
                  <Plus className="w-4 h-4" /> Agregar combo al pedido
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 04: CLUB VIP & RULETA (LIGHT EDITORIAL GOLD CARD) */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <div className="rounded-[30px] bg-white border border-[#F59E0B]/45 p-6 sm:p-9 shadow-[0_14px_40px_rgba(245,158,11,0.10)] grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] text-[11px] font-black uppercase tracking-[0.14em]">
              <Gift3D className="w-4 h-4 shrink-0" /> Club VIP · Tarjeta Digital
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#0A2239] leading-[1.08]">
              Junta 7 sellos y gira la Ruleta VIP de hasta S/ 100.
            </h2>
            <div className="grid sm:grid-cols-3 gap-2.5 pt-1 text-xs">
              <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#0A2239]/10">
                <span className="font-black text-[#E65127] block mb-0.5">01 · Al registrarte</span>
                <span className="font-bold text-[#0A2239]">1.er sello de regalo gratis</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#0A2239]/10">
                <span className="font-black text-[#E65127] block mb-0.5">02 · Sello 4</span>
                <span className="font-bold text-[#0A2239]">Chicha personal + cancha</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#0A2239]/10">
                <span className="font-black text-[#E65127] block mb-0.5">03 · Sello 7</span>
                <span className="font-bold text-[#0A2239]">Giro en Ruleta de 13 premios</span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-col gap-2.5 lg:items-end">
            <Link
              href="/club/"
              onClick={() => playTone('click', soundEnabled)}
              className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-7 min-h-[52px] rounded-full bg-[#0A2239] hover:bg-[#E65127] text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all"
            >
              Activar mi Tarjeta VIP <ArrowUpRight className="w-4 h-4" />
            </Link>
            <p className="text-[11px] font-bold text-[#64748B] text-center lg:text-right">
              Solo con tu nombre y celular · +2 sellos por amigo invitado
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 05: FEATURED DISHES GRID */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7 pb-4 border-b border-[#0A2239]/12">
          <div>
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#E65127]">Favoritos de Jicamarca</span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#0A2239]">Platos Estrella de la Casa</h2>
          </div>
          <Link href="/carta/" className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#0A2239] hover:text-[#E65127]">
            Ver carta completa <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {[MENU_ITEMS[0], PROMOS[3], MENU_ITEMS[4], PROMOS[4], MENU_ITEMS[5], MENU_ITEMS[7]].map((item) => (
            <DishCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* SECTION 06: EDITORIAL PHOTO GALLERY */}
      <section className="bg-white border-y border-[#0A2239]/10 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-7">
            <div>
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#E65127]">Galería Gastronómica</span>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#0A2239]">Así servimos en Bebé Cangrejo.</h2>
            </div>
            <p className="text-xs sm:text-sm text-[#64748B] font-medium">Toca cualquier foto para verla en grande y pedir</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {GALLERY_ITEMS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => { playTone('click', soundEnabled); setLightboxItem(g); }}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#0A2239]/12 shadow-sm text-left cursor-pointer"
              >
                <img src={g.image} alt={g.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#081A2C]/80 via-[#081A2C]/10 to-transparent" />
                <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 text-[#0A2239] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow">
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

      {/* SECTION 07: REVIEWS + ENCUÉNTRANOS EDITORIAL BLOCK */}
      <section className="max-w-7xl mx-auto px-4 py-12 sm:py-16 space-y-10">
        <div>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-7 pb-4 border-b border-[#0A2239]/12">
            <div>
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#E65127]">Reseñas verificadas · 5.0 ★</span>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#0A2239]">Lo que dicen nuestros clientes.</h2>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-4 sm:gap-5">
            {REVIEWS.map((r, i) => (
              <div key={r.id} className="bg-white rounded-2xl p-6 border border-[#0A2239]/12 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-0.5 text-[#F59E0B]">
                    {[...Array(r.rating)].map((_, idx) => <Star key={idx} className="w-4 h-4 fill-current" />)}
                  </div>
                  <span className="text-[11px] font-black text-[#0A2239]/35">0{i + 1}</span>
                </div>
                <p className="text-base font-medium text-[#0A2239] mb-4 leading-relaxed">“{r.text}”</p>
                <div className="mt-auto pt-3 border-t border-[#0A2239]/8 flex items-center justify-between text-xs text-[#64748B]">
                  <span className="font-extrabold text-[#0A2239]">{r.author}</span>
                  <span>{r.source} ✓</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <ReviewWidget />

        {/* ENCUÉNTRANOS EDITORIAL STRIP */}
        <div className="rounded-[28px] bg-white border border-[#0A2239]/12 p-6 sm:p-9 grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-2">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#E65127]">Encuéntranos</span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-[#0A2239]">
              El plan empieza en Anexo 8.
            </h2>
            <p className="text-sm text-[#475569] flex items-start gap-2 pt-1">
              <MapPin className="w-4 h-4 text-[#E65127] shrink-0 mt-0.5" />
              <span>{RESTAURANT.address}</span>
            </p>
            <p className="text-sm text-[#475569] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#E65127] shrink-0" />
              <span>{RESTAURANT.schedule.weekends}</span>
            </p>
          </div>
          <div className="md:col-span-5 flex flex-wrap gap-2.5 md:justify-end">
            <a
              href={RESTAURANT.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#0A2239] hover:bg-[#133659] text-white font-black text-xs uppercase tracking-wider transition-all"
            >
              Cómo llegar <ArrowUpRight className="w-4 h-4" />
            </a>
            <a
              href={`https://wa.me/${RESTAURANT.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-[#FAF7F2] hover:bg-[#DCFCE7] border border-[#0A2239]/15 text-[#0A2239] font-black text-xs uppercase tracking-wider transition-all"
            >
              <MessageCircle className="w-4 h-4 text-[#16A34A]" /> WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
