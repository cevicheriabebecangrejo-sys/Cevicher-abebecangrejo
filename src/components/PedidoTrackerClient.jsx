'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Search, CheckCircle2, Flame, Bike, PackageCheck, Clock,
  RefreshCw, MessageCircle, ArrowLeft, Volume2, VolumeX, Play
} from 'lucide-react';
import { RESTAURANT, formatPEN } from '../data/restaurant';
import { useApp } from '../context/AppContext';
import { announceCustomerStatus, isVoiceSupported, stopVoice } from '../utils/voice';
import { shareOrDownloadOrderReceipt } from '../utils/receipt';

const STEPS = [
  { id: 'recibido', label: 'Recibido', sub: 'Por confirmar pago', icon: CheckCircle2 },
  { id: 'preparando', label: 'En cocina', sub: 'Chef preparando al instante', icon: Flame },
  { id: 'en_camino', label: 'En camino', sub: 'Saliendo a tu dirección', icon: Bike },
  { id: 'entregado', label: 'Entregado', sub: '¡Buen provecho!', icon: PackageCheck },
];

export default function PedidoTrackerClient() {
  const { storeSettings } = useApp();
  const searchParams = useSearchParams();
  const initialCode = (searchParams.get('codigo') || '').toUpperCase();
  const [code, setCode] = useState(initialCode);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copiedPay, setCopiedPay] = useState(false);
  const [error, setError] = useState('');
  const [voiceOn, setVoiceOn] = useState(() => {
    if (typeof window === 'undefined') return true;
    try { return localStorage.getItem('bc_tracker_voice') !== '0'; } catch { return true; }
  });
  const lastAnnouncedStatusRef = useRef('');

  const fetchOrder = async (targetCode, { silent = false } = {}) => {
    const clean = String(targetCode || '').trim().toUpperCase();
    if (!clean) return;
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const res = await fetch(`/api/orders/?code=${encodeURIComponent(clean)}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.order) {
        if (!silent) {
          setOrder(null);
          setError(data.error || 'No encontramos ese código de pedido.');
        }
      } else {
        setOrder((prev) => {
          const next = data.order;
          if (voiceOn && prev && prev.status !== next.status && lastAnnouncedStatusRef.current !== next.status) {
            lastAnnouncedStatusRef.current = next.status;
            announceCustomerStatus(next);
          }
          return next;
        });
      }
    } catch {
      if (!silent) setError('No pudimos consultar el estado ahora. Intenta de nuevo.');
    }
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    let startCode = initialCode;
    if (!startCode && typeof window !== 'undefined') {
      try { startCode = localStorage.getItem('bc_last_order_code') || ''; } catch {}
    }
    if (startCode) {
      setCode(startCode);
      fetchOrder(startCode);
    }
  }, [initialCode]);

  // Auto-refresh every 10 seconds while active (pauses when tab is hidden to save Neon free tier)
  useEffect(() => {
    if (!order?.orderCode || order.status === 'entregado' || order.status === 'cancelado') return;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchOrder(order.orderCode, { silent: true });
      }
    }, 10000);
    return () => clearInterval(id);
  }, [order?.orderCode, order?.status, voiceOn]);

  useEffect(() => () => stopVoice(), []);

  const toggleVoice = () => {
    if (!isVoiceSupported()) return;
    const next = !voiceOn;
    setVoiceOn(next);
    try { localStorage.setItem('bc_tracker_voice', next ? '1' : '0'); } catch {}
    if (next && order) {
      lastAnnouncedStatusRef.current = order.status;
      announceCustomerStatus(order);
    } else {
      stopVoice();
    }
  };

  const currentIdx = order ? Math.max(0, STEPS.findIndex((s) => s.id === order.status)) : -1;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="bg-gradient-to-br from-[#06182B] via-[#0B2542] to-[#12385E] text-white rounded-[28px] p-6 sm:p-8 shadow-xl space-y-4">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-white/75 hover:text-[#FCD34D]">
          <ArrowLeft className="w-3.5 h-3.5" /> Volver al inicio
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Seguimiento de tu Pedido</h1>
          <p className="text-xs sm:text-sm text-white/80 mt-1">
            Ingresa tu código (ej. BC-104A) para ver en vivo si ya está en cocina o en camino.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchOrder(code);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Ej: BC-104A"
            className="flex-1 h-12 px-4 rounded-2xl bg-white text-[#0A2239] font-black uppercase tracking-wider text-sm outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 h-12 rounded-2xl bg-[#E65127] hover:bg-[#cf451f] text-white font-black text-sm flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Search className="w-4 h-4" /> Buscar
          </button>
        </form>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-sm font-bold text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white rounded-[28px] p-5 sm:p-7 border border-[#0A2239]/10 shadow-lg space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#0A2239]/10">
            <div>
              <p className="text-xs font-bold text-[#64748B] uppercase">Código de pedido</p>
              <h2 className="text-2xl font-black text-[#0A2239] tracking-tight">#{order.orderCode}</h2>
              <p className="text-xs text-[#475569] mt-0.5">
                Cliente: <strong>{order.customerName}</strong> ·{' '}
                {order.deliveryType === 'mesa'
                  ? `Mesa ${order.tableNumber}`
                  : order.deliveryType === 'pickup'
                    ? 'Recojo en tienda'
                    : 'Delivery'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleVoice}
                className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
                  voiceOn
                    ? 'bg-[#E65127] text-white shadow-md'
                    : 'bg-[#FFF3E8] hover:bg-[#FFE4CE] text-[#E65127]'
                }`}
              >
                {voiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                {voiceOn ? '🔊 Voz: ON' : '🔇 Voz: OFF'}
              </button>
              <button
                type="button"
                onClick={() => fetchOrder(order.orderCode)}
                className="px-3 py-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0A2239] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Actualizar
              </button>
            </div>
          </div>

          {/* One-tap Listen to current status banner */}
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#FFFBF5] border border-[#0A2239]/10">
            <p className="text-[11px] sm:text-xs font-bold text-[#475569]">
              {voiceOn
                ? '🔊 Te avisaremos con voz automáticamente cuando cambie de estado (actualiza cada 10 s).'
                : '🎧 Activa los avisos con voz o escucha tu estado actual con un toque.'}
            </p>
            <button
              type="button"
              onClick={() => announceCustomerStatus(order)}
              className="px-3 py-1.5 rounded-xl bg-[#0A2239] hover:bg-[#E65127] text-white text-[11px] font-black flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Play className="w-3 h-3 fill-current" /> Escuchar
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

          {/* Quick Yape / Plin Payment, QR & Screenshot Box */}
          {!['entregado', 'cancelado'].includes(order.status) && /yape|plin/i.test(order.paymentMethod || '') && (() => {
            const isPlin = /plin/i.test(order.paymentMethod || '') && !/yape/i.test(order.paymentMethod || '');
            const qrSrc = isPlin ? storeSettings?.imageOverrides?.plin_qr : storeSettings?.imageOverrides?.yape_qr;
            return (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FAF5FF] to-[#F0FDFA] border border-[#C084FC]/40 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-black text-[#581C87]">
                      💜 Pago rápido con {order.paymentMethod}: {formatPEN(order.total)}
                    </p>
                    <p className="text-[11px] font-bold text-[#475569] mt-0.5">
                      Número: <strong>{RESTAURANT.phoneDisplay}</strong> ({RESTAURANT.name})
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        try { navigator.clipboard?.writeText('943534956'); } catch {}
                        setCopiedPay(true);
                        setTimeout(() => setCopiedPay(false), 2500);
                      }}
                      className="px-3 py-2 rounded-xl bg-[#7E22CE] hover:bg-[#6B21A8] text-white text-xs font-black cursor-pointer"
                    >
                      {copiedPay ? '✓ Copiado' : '📋 Copiar 943 534 956'}
                    </button>
                    <a
                      href={`https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(`¡Hola! Envío mi captura de pago ${order.paymentMethod} por ${formatPEN(order.total)} del pedido #${order.orderCode} (${order.customerName}) 🦀`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-black"
                    >
                      📲 Enviar captura
                    </a>
                  </div>
                </div>
                {qrSrc && (
                  <div className="flex items-center gap-3.5 pt-3 border-t border-[#C084FC]/30">
                    <img src={qrSrc} alt={`QR ${order.paymentMethod}`} className="w-28 h-28 rounded-2xl bg-white p-1.5 border border-[#C084FC]/40 object-contain shrink-0 shadow-sm" />
                    <div className="space-y-1.5">
                      <p className="text-xs font-extrabold text-[#0A2239]">
                        Escanea nuestro QR oficial o guárdalo para abrirlo directo en {isPlin ? 'Plin' : 'Yape'}.
                      </p>
                      <a
                        href={qrSrc}
                        download={`QR-${isPlin ? 'Plin' : 'Yape'}-Bebe-Cangrejo.jpg`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0A2239] hover:bg-[#7E22CE] text-white text-[11px] font-black transition-colors"
                      >
                        ⬇️ Guardar QR
                      </a>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Smart Post-Delivery Satisfaction Filter */}
          {order.status === 'entregado' && (
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#FFF7ED] to-[#FEF3C7] border border-[#F59E0B]/40 text-center space-y-3">
              <p className="text-sm font-black text-[#0A2239]">¿Qué tal estuvo tu pedido hoy?</p>
              <p className="text-xs text-[#64748B]">Tu opinión nos ayuda a mejorar cada plato.</p>
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={RESTAURANT.reviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-sm"
                >
                  😍 ¡Excelente! (5 ⭐)
                </a>
                <a
                  href={`https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(`Hola Bebé Cangrejo, sobre mi pedido #${order.orderCode} quería comentarles algo para mejorar:`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-3 rounded-xl bg-white hover:bg-[#0A2239] hover:text-white text-[#0A2239] border border-[#0A2239]/15 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors"
                >
                  😐 Algo por mejorar
                </a>
              </div>
            </div>
          )}

          <div className="bg-[#FFFBF5] rounded-2xl p-4 border border-[#0A2239]/10 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-black uppercase text-[#64748B]">Detalle de platos</p>
              <button
                type="button"
                onClick={() => shareOrDownloadOrderReceipt(order)}
                className="px-2.5 py-1 rounded-lg bg-[#0A2239] hover:bg-[#E65127] text-white text-[11px] font-black cursor-pointer transition-colors"
              >
                🧾 Guardar Nota (Imagen)
              </button>
            </div>
            {order.items.map((it, i) => (
              <div key={i} className="flex justify-between items-start gap-3 text-sm">
                <span className="font-bold text-[#0A2239]">
                  {it.qty}x {it.name} {it.variantLabel ? `(${it.variantLabel})` : ''}
                </span>
                <span className="font-black text-[#E65127] tabular-nums whitespace-nowrap shrink-0">{formatPEN(it.price * it.qty)}</span>
              </div>
            ))}
            {order.discount > 0 && (
              <div className="flex justify-between text-xs font-bold text-[#16A34A] pt-1 border-t border-[#0A2239]/10">
                <span>Cupón {order.couponCode}</span>
                <span className="whitespace-nowrap shrink-0">- {formatPEN(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-black text-[#0A2239] pt-2 border-t border-[#0A2239]/10">
              <span>Total ({order.paymentMethod})</span>
              <span className="tabular-nums whitespace-nowrap shrink-0">{formatPEN(order.total)}</span>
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
