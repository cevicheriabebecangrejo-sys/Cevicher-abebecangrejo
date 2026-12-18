'use client';

import React, { useState } from 'react';
import { Star, Copy, Check, ExternalLink, Sparkles } from 'lucide-react';
import { RESTAURANT, REVIEW_TEMPLATES } from '../data/restaurant';
import { useApp } from '../context/AppContext';
import { playTone } from '../utils/sounds';

export default function ReviewWidget({ compact = false }) {
  const { soundEnabled, showToast } = useApp();
  const [stars, setStars] = useState(5);
  const [hoverStars, setHoverStars] = useState(0);
  const [selectedTpl, setSelectedTpl] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeStars = hoverStars || stars;

  const copyText = (txt, idx) => {
    setSelectedTpl(idx);
    try { navigator.clipboard?.writeText(txt); } catch {}
    setCopied(true);
    playTone('pop', soundEnabled);
    showToast('¡Comentario copiado! Pégalo en Google Maps');
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className={`rounded-[28px] bg-gradient-to-br from-[#071A2F] via-[#0B2542] to-[#11345A] text-white border border-white/15 shadow-2xl overflow-hidden ${compact ? 'p-5' : 'p-6 sm:p-8'}`}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#FCD34D] text-xs font-extrabold">
          <Sparkles className="w-3.5 h-3.5" /> Reseña Express · Google Maps
        </div>
        <span className="text-xs font-bold text-white/70">5.0 ⭐ · Cevichería Bebé Cangrejo</span>
      </div>

      <h3 className={`font-black tracking-tight mb-2 ${compact ? 'text-xl' : 'text-2xl sm:text-3xl'}`}>
        ¿Te gustó nuestro sabor? ¡Regálanos 5 estrellas! 🦀⭐
      </h3>
      <p className="text-sm text-white/80 leading-relaxed mb-5">
        Toca una frase si quieres copiarla rápido y pulsa el botón para abrir directo el cuadro de opinión en Google Maps.
      </p>

      {/* Interactive 5-Star Selector */}
      <div className="flex items-center gap-2 mb-5 bg-white/10 border border-white/15 rounded-2xl p-3.5 w-fit">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onMouseEnter={() => setHoverStars(n)}
            onMouseLeave={() => setHoverStars(0)}
            onClick={() => { setStars(n); playTone(n === 5 ? 'chime' : 'pop', soundEnabled); }}
            aria-label={`${n} estrellas`}
            className="p-1 transition-transform hover:scale-125 active:scale-95 cursor-pointer"
          >
            <Star className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${n <= activeStars ? 'text-[#FBBF24] fill-[#FBBF24] drop-shadow-[0_0_8px_rgba(251,191,36,0.55)]' : 'text-white/25'}`} />
          </button>
        ))}
        <span className="ml-2 text-xs sm:text-sm font-extrabold text-[#FCD34D]">
          {activeStars === 5 ? '¡5 estrellas! 🔥' : `${activeStars} estrellas`}
        </span>
      </div>

      {/* 1-Tap Copyable Templates */}
      <div className="mb-5">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-white/60 mb-2">
          1. Toca un comentario para copiarlo (opcional):
        </p>
        <div className="grid sm:grid-cols-2 gap-2">
          {REVIEW_TEMPLATES.map((tpl, idx) => {
            const isSel = selectedTpl === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => copyText(tpl, idx)}
                className={`text-left p-3 rounded-2xl border text-xs leading-relaxed transition-all cursor-pointer flex items-start justify-between gap-2 ${isSel ? 'bg-[#FCD34D] text-[#06182B] border-[#FCD34D] font-bold shadow-lg' : 'bg-white/10 text-white/90 border-white/15 hover:bg-white/15'}`}
              >
                <span>“{tpl}”</span>
                <span className={`shrink-0 p-1.5 rounded-lg ${isSel ? 'bg-[#06182B]/15 text-[#06182B]' : 'bg-white/10 text-white/70'}`}>
                  {isSel && copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Direct Google Maps Review CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <a
          href={RESTAURANT.reviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => playTone('chime', soundEnabled)}
          className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-2xl bg-gradient-to-r from-[#F59E0B] to-[#0284C7] hover:from-[#D97706] hover:to-[#cf451f] text-white font-black text-xs sm:text-sm whitespace-nowrap shrink-0 shadow-xl shadow-[#0284C7]/30 transition-all"
        >
          <Star className="w-5 h-5 fill-current" /> Publicar mis 5 ⭐ en Google Maps <ExternalLink className="w-4 h-4" />
        </a>
        <p className="text-[11px] text-white/65 leading-snug">
          Abre directo la ventana de reseñas de Google Maps. Solo toca las 5 estrellas y publica.
        </p>
      </div>
    </div>
  );
}
