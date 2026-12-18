'use client';

import React, { useState, useMemo } from 'react';
import { Search, Heart, RotateCcw } from 'lucide-react';
import { PROMOS, MENU_ITEMS, formatPEN } from '../data/restaurant';
import { useApp } from '../context/AppContext';
import { playTone } from '../utils/sounds';
import DishCard from './DishCard';

const BASE_CATS = ['Todos', 'Promos', 'Ceviches', 'Calientes', 'Bebidas'];

export default function CartaClient() {
  const { soundEnabled, favorites, orderHistory, repeatLastOrder, fullCatalog } = useApp();
  const [cat, setCat] = useState('Todos');
  const [query, setQuery] = useState('');

  const allItems = useMemo(() => (fullCatalog?.length ? fullCatalog : [...PROMOS, ...MENU_ITEMS]), [fullCatalog]);

  const cats = useMemo(() => {
    const extra = [];
    for (const it of allItems) {
      const c = it?.category;
      if (c && c !== 'Rondas' && !BASE_CATS.includes(c) && !extra.includes(c)) {
        extra.push(c);
      }
    }
    return [...BASE_CATS, ...extra, 'Favoritos'];
  }, [allItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((item) => {
      const matchCat =
        cat === 'Todos' ? true :
        cat === 'Favoritos' ? favorites.includes(item.id) :
        cat === 'Promos' ? (item.category === 'Promos' || item.category === 'Rondas') :
        item.category === cat;
      const matchQ = !q || item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [allItems, cat, query, favorites]);

  return (
    <div>
      {orderHistory?.length > 0 && (
        <div className="mb-5 p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-[#06203A] via-[#0B3B60] to-[#0E7490] text-white flex flex-wrap items-center justify-between gap-3 shadow-md">
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#FCD34D]">⚡ Pedido exprés</p>
            <p className="text-xs sm:text-sm font-black truncate">
              Último pedido: {orderHistory[0].items.map((i) => `${i.qty}× ${i.name}`).join(', ')} ({formatPEN(orderHistory[0].subtotal)})
            </p>
          </div>
          <button
            type="button"
            onClick={repeatLastOrder}
            className="px-4 py-2 rounded-xl btn-ocean-motion text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 shadow"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Repetir en 1 toque
          </button>
        </div>
      )}
      {/* Search & Category Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#0A2239]/10 shadow-sm mb-8 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[#94A3B8] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar ceviche, trío, chaufa, chicha morada..."
            className="w-full h-12 pl-11 pr-4 rounded-2xl bg-[#F5FBFF] border border-[#0A2239]/15 text-sm font-medium focus:outline-none focus:border-[#0284C7]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {cats.map((c) => {
            const active = cat === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => { setCat(c); playTone('click', soundEnabled); }}
                className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#0A2239] text-white border-[#0A2239] shadow'
                    : 'bg-[#F5FBFF] text-[#0A2239] border-[#0A2239]/15 hover:border-[#0284C7]'
                }`}
              >
                {c === 'Favoritos' && <Heart className="w-3.5 h-3.5 fill-current text-[#0284C7]" />}
                {c}
                {c === 'Favoritos' && favorites.length > 0 && <span className="ml-0.5 text-[11px]">({favorites.length})</span>}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-14 bg-white rounded-3xl border border-[#0A2239]/10">
          <p className="font-black text-lg mb-1">No encontramos platos con ese filtro</p>
          <p className="text-sm text-[#64748B] mb-4">Prueba otra categoría o limpia el buscador.</p>
          <button
            type="button"
            onClick={() => { setCat('Todos'); setQuery(''); }}
            className="px-5 py-2.5 rounded-xl bg-[#0284C7] text-white font-extrabold text-sm cursor-pointer"
          >
            Ver toda la carta
          </button>
        </div>
      ) : (
        <div key={cat} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
          {filtered.map((item) => <DishCard key={item.id} item={item} />)}
        </div>
      )}
    </div>
  );
}
