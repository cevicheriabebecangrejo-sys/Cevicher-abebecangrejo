import React from 'react';
import CartaClient from '../../components/CartaClient';

export const metadata = {
  title: 'Carta de Ceviches y Mariscos en Jicamarca',
  description: 'Explora nuestra carta: Ceviche de Pescado S/ 18, Leche de Tigre, Arroz con Mariscos, Chaufa, Chicharrón de Pota y Chicha Morada casera.',
  alternates: { canonical: '/carta/' },
};

export default function CartaPage() {
  return <CartaClient />;
}
