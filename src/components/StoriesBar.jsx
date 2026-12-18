'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { X, Plus, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { ALL_CATALOG, IMAGES, formatPEN } from '../data/restaurant';
import { useApp } from '../context/AppContext';
import { playTone } from '../utils/sounds';

const STORY_DURATION = 5500;

export default function StoriesBar() {
  const { addToCart, getItemDetails, getDishImage, isSoldOut, soundEnabled } = useApp();
  const [activeIdx, setActiveIdx] = useState(null);
  const [viewed, setViewed] = useState({});
  const [progress, setProgress] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const stories = useMemo(() => {
    const ceviche = ALL_CATALOG.find((x) => x.id === 'ceviche-pescado');
    const duo = ALL_CATALOG.find((x) => x.id === 'duo-pota');
    const ronda = ALL_CATALOG.find((x) => x.id === 'ronda-1');
    const leche = ALL_CATALOG.find((x) => x.id === 'leche-tigre');

    return [
      {
        id: 'pesca',
        label: 'Pesca hoy',
        badge: '🔥 Fresquito al instante',
        title: 'Ceviche de Pescado del Día',
        subtitle: 'Limón recién exprimido, ají limo, camote glaseado, choclo y canchita crocante.',
        image: ceviche ? getDishImage(ceviche) : IMAGES.cevichePescado,
        dish: ceviche,
      },
      {
        id: 'chicha',
        label: 'Chicha',
        badge: '🎁 Promo Oficial',
        title: 'Dúos y Tríos con Chicha GRATIS',
        subtitle: 'Todos los Dúos y Tríos incluyen Chicha Morada bien helada gratis al instante.',
        image: duo ? getDishImage(duo) : IMAGES.duo,
        dish: duo,
      },
      {
        id: 'ronda',
        label: 'Ronda',
        badge: '👨‍👩‍👧‍👦 Para 3–4 personas',
        title: 'Ronda Marina Familiar',
        subtitle: 'Bandeja completa con ceviche, arroz con mariscos, chaufa, chicharrón y causa.',
        image: ronda ? getDishImage(ronda) : IMAGES.ronda,
        dish: ronda,
      },
      {
        id: 'leche',
        label: 'Leche Tigre',
        badge: '⚡ Levanta muertos',
        title: 'Leche de Tigre Power',
        subtitle: 'Concentrado marino bien taypá con chicharrón de pota crocante y canchita.',
        image: leche ? getDishImage(leche) : IMAGES.lecheCausa,
        dish: leche,
      },
      {
        id: 'ruleta',
        label: 'Ruleta VIP',
        badge: '🎡 Club de Sellos',
        title: '¡Gira y gana hasta S/ 100!',
        subtitle: 'Junta 7 sellos (1.° gratis) con tus compras y gira la Ruleta VIP: Ceviches, Leche de Tigre, S/ 15, S/ 30, S/ 50 y S/ 100.',
        image: IMAGES.mascot,
        href: '/club/',
      },
    ];
  }, [getDishImage]);

  const openStory = (idx) => {
    playTone('click', soundEnabled);
    setActiveIdx(idx);
    setProgress(0);
    setViewed((prev) => ({ ...prev, [stories[idx].id]: true }));
  };

  useEffect(() => {
    if (activeIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e) => {
      if (e.key === 'Escape') setActiveIdx(null);
      else if (e.key === 'ArrowRight') {
        if (activeIdx < stories.length - 1) openStory(activeIdx + 1);
        else setActiveIdx(null);
      } else if (e.key === 'ArrowLeft' && activeIdx > 0) {
        openStory(activeIdx - 1);
      }
    };
    window.addEventListener('keydown', onKey);

    setProgress(0);
    const start = Date.now();
    const timer = setInterval(() => {
      const pct = Math.min(100, ((Date.now() - start) / STORY_DURATION) * 100);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(timer);
        if (activeIdx < stories.length - 1) {
          const next = activeIdx + 1;
          setActiveIdx(next);
          setViewed((prev) => ({ ...prev, [stories[next].id]: true }));
        } else {
          setActiveIdx(null);
        }
      }
    }, 60);

    return () => {
      clearInterval(timer);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeIdx, stories]);

  const current = activeIdx !== null ? stories[activeIdx] : null;
  const currentPrice = current?.dish ? getItemDetails(current.dish, current.dish.variants?.[0]?.id ?? null).price : null;
  const currentSoldOut = current?.dish ? isSoldOut(current.dish.id) : false;

  const modalNode = current ? (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-2.5 sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/92 backdrop-blur-md" onClick={() => setActiveIdx(null)} />
      <div className="relative z-10 w-full max-w-sm h-[84dvh] max-h-[680px] rounded-[28px] overflow-hidden bg-[#06182B] shadow-2xl border border-white/15 flex flex-col animate-pop-in">
        {/* Background Photo */}
        <img src={current.image} alt={current.title} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/20 to-[#06182B]/95" />

        {/* Top Progress Bars */}
        <div className="relative z-20 px-3 pt-3 flex gap-1.5">
          {stories.map((st, idx) => (
            <div key={st.id} className="h-1 flex-1 rounded-full bg-white/30 overflow-hidden">
              <div
                className="h-full bg-[#FCD34D] transition-all duration-75"
                style={{ width: idx < activeIdx ? '100%' : idx === activeIdx ? `${progress}%` : '0%' }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="relative z-20 px-4 pt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <img src={IMAGES.mascot} alt="Bebé Cangrejo" className="w-8 h-8 rounded-full object-cover ring-2 ring-[#FCD34D]" />
            <div>
              <p className="text-xs font-black text-white leading-none">Cevichería Bebé Cangrejo</p>
              <p className="text-[10px] font-bold text-[#FCD34D] mt-0.5">{current.badge}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveIdx(null)}
            aria-label="Cerrar historia"
            className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Left / Right Tap Navigation Zones */}
        <div className="relative z-10 flex-1 grid grid-cols-2">
          <button
            type="button"
            aria-label="Historia anterior"
            onClick={() => activeIdx > 0 && openStory(activeIdx - 1)}
            className="w-full h-full flex items-center justify-start pl-2 text-white/50 hover:text-white cursor-pointer"
          >
            {activeIdx > 0 && <ChevronLeft className="w-6 h-6" />}
          </button>
          <button
            type="button"
            aria-label="Siguiente historia"
            onClick={() => (activeIdx < stories.length - 1 ? openStory(activeIdx + 1) : setActiveIdx(null))}
            className="w-full h-full flex items-center justify-end pr-2 text-white/50 hover:text-white cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Bottom Content & CTA */}
        <div className="relative z-20 p-5 space-y-3 text-white">
          <div>
            <h3 className="text-2xl font-black leading-tight">{current.title}</h3>
            <p className="text-xs sm:text-sm text-white/85 mt-1 leading-relaxed">{current.subtitle}</p>
          </div>

          {current.dish ? (
            <button
              type="button"
              disabled={currentSoldOut}
              onClick={() => {
                addToCart(current.dish, current.dish.variants?.[0]?.id ?? null);
                setActiveIdx(null);
              }}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#E65127] to-[#F59E0B] hover:opacity-95 disabled:opacity-50 text-white font-black text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {currentSoldOut ? 'Agotado por hoy' : `Agregar al pedido · ${formatPEN(currentPrice)}`}
            </button>
          ) : (
            <Link
              href={current.href || '/club/'}
              onClick={() => setActiveIdx(null)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#F59E0B] to-[#E65127] text-[#06182B] font-black text-sm shadow-xl flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" /> Ir a la Ruleta VIP
            </Link>
          )}
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      {/* Instagram-Style Stories Bar */}
      <section className="max-w-7xl mx-auto px-3 sm:px-4 pt-3 pb-1">
        <div className="flex items-center gap-3.5 sm:gap-5 overflow-x-auto no-scrollbar py-1">
          {stories.map((st, idx) => {
            const isSeen = Boolean(viewed[st.id]);
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => openStory(idx)}
                className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer"
              >
                <div
                  className={`p-[2.5px] rounded-full transition-transform group-hover:scale-105 ${
                    isSeen
                      ? 'bg-[#CBD5E1]'
                      : 'bg-gradient-to-tr from-[#F59E0B] via-[#E65127] to-[#EC4899] shadow-md'
                  }`}
                >
                  <div className="p-[2px] bg-[#FFFBF5] rounded-full">
                    <img
                      src={st.image}
                      alt={st.label}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover"
                    />
                  </div>
                </div>
                <span className="text-[11px] font-extrabold text-[#0A2239] whitespace-nowrap">
                  {st.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {mounted && modalNode ? createPortal(modalNode, document.body) : null}
    </>
  );
}
