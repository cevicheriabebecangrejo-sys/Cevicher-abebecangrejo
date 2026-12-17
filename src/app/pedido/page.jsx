import React, { Suspense } from 'react';
import PedidoTrackerClient from '../../components/PedidoTrackerClient';

export const metadata = {
  title: 'Seguimiento de Pedido en Vivo',
  description: 'Consulta en tiempo real el estado de tu pedido en Cevichería Bebé Cangrejo.',
};

export default function PedidoPage() {
  return (
    <Suspense fallback={<div className="max-w-xl mx-auto px-4 py-16 text-center text-sm font-bold text-[#64748B]">Cargando seguimiento...</div>}>
      <PedidoTrackerClient />
    </Suspense>
  );
}
