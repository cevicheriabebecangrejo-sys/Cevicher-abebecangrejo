import React from 'react';
import CartaClient from '../../components/CartaClient';

export const metadata = {
  title: 'Carta de Ceviches y Mariscos en Jicamarca',
  description: 'Explora nuestra carta: Ceviche de Pescado S/ 18, Leche de Tigre, Arroz con Mariscos, Chaufa, Chicharrón de Pota y Chicha Morada casera.',
  alternates: { canonical: '/carta/' },
};

export default function CartaPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="mb-6">
        <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#0891B2]">Carta Oficial</span>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#06203A] mt-1">
          Elige tu próximo antojo marino
        </h1>
      </div>
      <CartaClient />
    </div>
  );
}
