'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Search, RefreshCw, CheckCircle2, Flame, Bike, PackageCheck, MessageCircle, Clock, ArrowLeft } from 'lucide-react';
import { RESTAURANT, formatPEN } from '../data/restaurant';
import { playTone } from '../utils/sounds';

const STEPS = [
  { id: 'recibido', label: 'Recibido', sub: 'Confirmado en caja', icon: CheckCircle2 },
  { id: 'preparando', label: 'En cocina', sub: 'Chef preparando al instante', icon: Flame },
  { id: 'en_camino', label: 'En camino', sub: 'Saliendo a tu dirección', icon: Bike },
  { id: 'entregado', label: 'Entregado', sub: '¡Buen provecho!', icon: PackageCheck },
];

export default function PedidoTrackerClient() {
  const searchParams = useSearchParams();
  const [codeInput, setCodeInput] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const fetchOrder = useCallback(async (rawCode) => {
    const clean = String(rawCode || '').trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setErr('');
    try {
      const res = await fetch(`/api/orders/?code=${encodeURIComponent(clean)}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setErr(data.error || 'No encontramos ese código de pedido.');
      } else {
        setOrder(data.order);
        playTone('pop', true);
      }
    } catch {
      setErr('No se pudo consultar el estado ahora. Intenta de nuevo.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const fromUrl = searchParams.get('codigo') || searchParams.get('code') || '';
    let initial = fromUrl;
    if (!initial) {
      try { initial = localStorage.getItem('bc_last_order_code') || ''; } catch {}
    }
    if (initial) {
      setCodeInput(initial.toUpperCase());
      fetchOrder(initial);
    }
  }, [searchParams, fetchOrder]);

  const currentIdx = order ? STEPS.findIndex((s) => s.id === order.status) : -1;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12 space-y-6">
      <div className="bg-gradient-to-br from-[#06182B] to-[#11355A] text-white rounded-[28px] p-6 sm:p-8 shadow-xl">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-white/75 hover:text-[#FCD34D] mb-3">
          <ArrowLeft className="w-3.5 h-3.5" /> Volver al inicio
        </Link>
        <h1 className="text-2xl sm:text-4xl font-black mb-2">Seguimiento de tu Pedido</h1>
        <p className="text-sm text-white/80 mb-5">Ingresa tu código (ej. <strong>BC-104A</strong>) para ver en vivo si ya está en cocina o en camino.</p>

        <form
          onSubmit={(e) => { e.preventDefault(); fetchOrder(codeInput); }}
          className="flex gap-2"
        >
          <input
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            placeholder="Ej: BC-104A"
            className="flex-1 h-12 px-4 rounded-2xl bg-white text-[#0A2239] font-black text-sm tracking-wider uppercase focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 h-12 rounded-2xl bg-[#E65127] hover:bg-[#cf451f] text-white font-black text-sm flex items-center gap-2 cursor-pointer shrink-0"
          >
            <Search className="w-4 h-4" /> Buscar
          </button>
        </form>
        {err && <p className="mt-3 text-xs font-bold text-[#FCA5A5]">{err}</p>}
      </div>

      {order && (
        <div className="bg-white rounded-[28px] p-5 sm:p-7 border border-[#0A2239]/10 shadow-lg space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0A2239]/10 pb-4">
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-[#E65127]">Código de pedido</span>
              <h2 className="text-2xl font-black text-[#0A2239]">#{order.orderCode}</h2>
              <p className="text-xs text-[#64748B]">
                Cliente: <strong>{order.customerName}</strong> ·{' '}
                {order.deliveryType === 'mesa'
                  ? `Mesa ${order.tableNumber}`
                  : order.deliveryType === 'pickup'
                    ? 'Recojo en tienda'
                    : 'Delivery'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => fetchOrder(order.orderCode)}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0A2239]/5 hover:bg-[#0A2239]/10 text-xs font-extrabold text-[#0A2239] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Actualizar
            </button>
          </div>

          {order.status === 'cancelado' ? (
            <div className="p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-sm font-bold text-[#B91C1C]">
              Este pedido figura como cancelado. Si tienes dudas, escríbenos directo por WhatsApp.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {STEPS.map((st, idx) => {
                const Icon = st.icon;
                const done = idx <= currentIdx;
                const active = idx === currentIdx;
                return (
                  <div
                    key={st.id}
                    className={`p-3.5 rounded-2xl border text-center transition-all ${
                      active
                        ? 'bg-[#0A2239] text-white border-[#0A2239] shadow-lg scale-[1.02]'
                        : done
                          ? 'bg-[#F0FDF4] text-[#166534] border-[#86EFAC]'
                          : 'bg-[#FFFBF5] text-[#94A3B8] border-[#0A2239]/10'
                    }`}
                  >
                    <Icon className={`w-6 h-6 mx-auto mb-1.5 ${active ? 'text-[#FCD34D]' : done ? 'text-[#16A34A]' : 'text-[#CBD5E1]'}`} />
                    <p className="text-xs font-black">{st.label}</p>
                    <p className={`text-[10px] mt-0.5 ${active ? 'text-white/75' : 'text-current opacity-80'}`}>{st.sub}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="bg-[#FFFBF5] rounded-2xl p-4 border border-[#0A2239]/10 space-y-2">
            <p className="text-xs font-black uppercase text-[#64748B]">Detalle de platos</p>
            {order.items.map((it, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="font-bold text-[#0A2239]">
                  {it.qty}x {it.name} {it.variantLabel ? `(${it.variantLabel})` : ''}
                </span>
                <span className="font-black text-[#E65127] tabular-nums">{formatPEN(it.price * it.qty)}</span>
              </div>
            ))}
            {order.discount > 0 && (
              <div className="flex justify-between text-xs font-bold text-[#16A34A] pt-1 border-t border-[#0A2239]/10">
                <span>Cupón {order.couponCode}</span>
                <span>- {formatPEN(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-black text-[#0A2239] pt-2 border-t border-[#0A2239]/10">
              <span>Total ({order.paymentMethod})</span>
              <span className="tabular-nums">{formatPEN(order.total)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Registrado: {new Date(order.createdAt).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}
            </span>
            <a
              href={`https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(`Hola Bebé Cangrejo, consulto por mi pedido #${order.orderCode}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold"
            >
              <MessageCircle className="w-3.5 h-3.5" /> Consultar por WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
