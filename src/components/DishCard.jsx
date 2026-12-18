'use client';

import React from 'react';
import { Plus, Minus, Heart, SlidersHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatPEN } from '../data/restaurant';
import { playTone } from '../utils/sounds';

export default function DishCard({ item }) {
  const {
    selectedVariants, setSelectedVariants, addToCart, updateQty,
    getQtyInCart, getVariantQtyInCart, getCartKey, getItemDetails, soundEnabled,
    favorites, toggleFavorite, setQuickViewItem, isSoldOut, getDishImage, getStockLeft, isTopToday,
  } = useApp();

  const vId = selectedVariants[item.id] || (item.variants?.[0]?.id ?? null);
  const { price } = getItemDetails(item, vId);
  const totalDishQty = getQtyInCart(item);
  const variantQty = item.variants?.length ? getVariantQtyInCart(item, vId) : totalDishQty;
  const isFav = favorites.includes(item.id);
  const soldOut = isSoldOut(item.id);
  const topToday = isTopToday(item.id);
  const stockLeft = getStockLeft(item.id);

  return (
    <article className={`group bg-white rounded-[24px] overflow-hidden border border-[#0A2239]/12 shadow-[0_10px_30px_rgba(10,34,57,0.06)] transition-all duration-300 flex flex-col ${soldOut ? 'opacity-80' : 'hover:shadow-[0_22px_48px_rgba(10,34,57,0.14)] hover:-translate-y-1'}`}>
      <div className="relative aspect-[4/3] overflow-hidden bg-[#0A2239]/5">
        <img
          src={getDishImage(item)}
          alt={item.name}
          onClick={() => { if (!soldOut) { playTone('click', soundEnabled); setQuickViewItem(item); } }}
          className={`w-full h-full object-cover transition-transform duration-500 ${soldOut ? 'grayscale' : 'group-hover:scale-105 cursor-pointer'}`}
          loading="lazy"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#06182B]/70 via-[#06182B]/20 to-transparent pointer-events-none" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 max-w-[75%]">
          {soldOut ? (
            <span className="px-3 py-1 rounded-full text-xs font-black shadow-md bg-[#DC2626] text-white">
              Agotado por hoy
            </span>
          ) : (
            <>
              {item.badge && (
                <span className={`px-3 py-1 rounded-full text-xs font-extrabold shadow-md backdrop-blur-md ${item.freeChicha ? 'bg-[#16A34A] text-white' : 'bg-[#0A2239]/90 text-white'}`}>
                  {item.badge}
                </span>
              )}
              {topToday && (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-black shadow-md bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] text-[#06182B]">
                  🔥 Top Hoy
                </span>
              )}
              {stockLeft !== null && stockLeft <= 12 && (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-black shadow-md bg-[#DC2626] text-white animate-pulse">
                  ⏳ {stockLeft === 1 ? '¡Última porción!' : `¡Solo quedan ${stockLeft}!`}
                </span>
              )}
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(item.id)}
          aria-label="Guardar en favoritos"
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer shadow ${isFav ? 'bg-[#E65127] text-white scale-105' : 'bg-white/90 text-[#0A2239]/70 hover:text-[#E65127]'}`}
        >
          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
        </button>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          {item.serves ? (
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-[#0A2239] shadow">
              {item.serves}
            </span>
          ) : <span />}
          {!soldOut && (
            <button
              type="button"
              onClick={() => { playTone('click', soundEnabled); setQuickViewItem(item); }}
              className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#0A2239]/85 hover:bg-[#E65127] text-white backdrop-blur-md flex items-center gap-1 transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3 h-3" /> Personalizar
            </button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3
            onClick={() => { if (!soldOut) { playTone('click', soundEnabled); setQuickViewItem(item); } }}
            className="font-extrabold text-[17px] sm:text-[18px] leading-snug text-[#0A2239] group-hover:text-[#E65127] transition-colors cursor-pointer"
          >
            {item.name}
          </h3>
          <span className="font-black text-[18px] sm:text-[19px] text-[#E65127] tabular-nums shrink-0">{formatPEN(price)}</span>
        </div>

        <p className="text-[13px] sm:text-[14px] text-[#475569] leading-relaxed mb-4 flex-1">{item.description}</p>

        {item.variants && (
          <div className="mb-4">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] mb-1.5">Elige tu presentación:</p>
            <div className="grid grid-cols-2 gap-1.5">
              {item.variants.map((v) => {
                const active = vId === v.id;
                const vCount = getVariantQtyInCart(item, v.id);
                return (
                  <button
                    key={v.id}
                    type="button"
                    disabled={soldOut}
                    onClick={() => { setSelectedVariants((p) => ({ ...p, [item.id]: v.id })); playTone('click', soundEnabled); }}
                    className={`relative min-h-[38px] px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold border transition-all cursor-pointer flex items-center justify-center gap-1 ${active ? 'bg-[#0A2239] text-white border-[#0A2239] shadow-sm' : 'bg-[#FFFBF5] text-[#0A2239] border-[#0A2239]/15 hover:border-[#E65127]'}`}
                  >
                    <span className="text-[10.5px] sm:text-xs leading-tight whitespace-nowrap">{v.label}</span>
                    {vCount > 0 && (
                      <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black shrink-0 ${active ? 'bg-[#E65127] text-white' : 'bg-[#E65127]/15 text-[#E65127]'}`}>
                        {vCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          {soldOut ? (
            <button
              type="button"
              disabled
              className="flex-1 min-h-[46px] rounded-2xl bg-[#E2E8F0] text-[#64748B] font-extrabold text-[14px] flex items-center justify-center cursor-not-allowed"
            >
              Agotado por hoy
            </button>
          ) : variantQty === 0 ? (
            <button
              type="button"
              onClick={() => addToCart(item, vId)}
              className="flex-1 min-h-[46px] rounded-full bg-gradient-to-r from-[#E65127] to-[#D9431A] hover:from-[#D9431A] hover:to-[#BF3712] active:scale-[0.98] text-white font-extrabold text-[14px] flex items-center justify-center gap-2 shadow-md shadow-[#E65127]/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Agregar al pedido
            </button>
          ) : (
            <div className="flex-1 flex items-center justify-between bg-[#0A2239] text-white rounded-full p-1 min-h-[46px] shadow-md">
              <button
                type="button"
                onClick={() => updateQty(getCartKey(item, vId), -1)}
                className="w-10 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-extrabold text-sm tabular-nums">{variantQty} en pedido</span>
              <button
                type="button"
                onClick={() => addToCart(item, vId)}
                className="w-10 h-9 rounded-xl bg-[#E65127] hover:bg-[#cf451f] flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
