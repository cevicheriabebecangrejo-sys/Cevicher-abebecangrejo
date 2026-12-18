'use client';

import React from 'react';
import { Expand } from 'lucide-react';
import { GALLERY_ITEMS, ALL_CATALOG } from '../data/restaurant';
import { useApp } from '../context/AppContext';
import { playTone } from '../utils/sounds';

export default function GalleryGrid() {
  const { setLightboxItem, getDishImage, soundEnabled } = useApp();

  const getLiveImage = (item) => {
    const dish = item.dishId ? ALL_CATALOG.find((d) => d.id === item.dishId) : null;
    return dish ? getDishImage(dish) : item.image;
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
      {GALLERY_ITEMS.map((g, idx) => {
        const imgSrc = getLiveImage(g);
        return (
          <button
            key={g.id}
            type="button"
            onClick={() => {
              playTone('click', soundEnabled);
              setLightboxItem({ ...g, image: imgSrc, index: idx });
            }}
            className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#0A2239]/10 shadow-sm hover:shadow-xl transition-all cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
          >
            <img
              src={imgSrc}
              alt={g.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/55 text-white flex items-center justify-center opacity-85 group-hover:opacity-100 group-hover:bg-[#0284C7] transition-all">
              <Expand className="w-3.5 h-3.5" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#06182B]/90 via-[#06182B]/15 to-transparent p-3 sm:p-3.5 flex flex-col justify-end">
              <span className="text-white font-extrabold text-xs sm:text-sm leading-tight drop-shadow">{g.title}</span>
              <span className="text-[10px] text-[#FCD34D] font-bold mt-0.5 opacity-90">Toca para ampliar</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
