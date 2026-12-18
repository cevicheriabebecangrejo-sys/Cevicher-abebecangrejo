'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Search, CheckCircle2, Flame, Bike, PackageCheck, Clock,
  RefreshCw, MessageCircle, ArrowLeft, Volume2, VolumeX, Play, X, Plus
} from 'lucide-react';
import { RESTAURANT, formatPEN } from '../data/restaurant';
import { useApp } from '../context/AppContext';
import { announceCustomerStatus, isVoiceSupported, stopVoice } from '../utils/voice';
import { shareOrDownloadOrderReceipt } from '../utils/receipt';
import { playTone } from '../utils/sounds';

const STEPS = [
  { id: 'recibido', label: 'Recibido', sub: 'Por confirmar pago', icon: CheckCircle2 },
  { id: 'preparando', label: 'En cocina', sub: 'Chef preparando al instante', icon: Flame },
  { id: 'en_camino', label: 'En camino', sub: 'Saliendo a tu dirección', icon: Bike },
  { id: 'entregado', label: 'Entregado', sub: '¡Buen provecho!', icon: PackageCheck },
];

const STORAGE_KEY = 'bc_tracked_order_codes';

function loadSavedCodes(initialCode) {
  const list = [];
  if (initialCode) list.push(initialCode.toUpperCase());
  if (typeof window !== 'undefined') {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(raw)) {
        raw.forEach((c) => {
          const clean = String(c || '').trim().toUpperCase();
          if (clean && !list.includes(clean)) list.push(clean);
        });
      }
      const last = String(localStorage.getItem('bc_last_order_code') || '').trim().toUpperCase();
      if (last && !list.includes(last)) list.push(last);
    } catch {}
  }
  return list.slice(0, 6);
}

function saveCodes(codes) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(codes.slice(0, 6)));
    if (codes[0]) localStorage.setItem('bc_last_order_code', codes[0]);
    else localStorage.removeItem('bc_last_order_code');
  } catch {}
}

export default function PedidoTrackerClient() {
  const { storeSettings, soundEnabled } = useApp();
  const searchParams = useSearchParams();
  const initialCode = (searchParams.get('codigo') || '').toUpperCase();

  const [codeInput, setCodeInput] = useState('');
  const [trackedCodes, setTrackedCodes] = useState([]);
  const [ordersMap, setOrdersMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');
  const [error, setError] = useState('');
  const [voiceOn, setVoiceOn] = useState(() => {
    if (typeof window === 'undefined') return true;
    try { return localStorage.getItem('bc_tracker_voice') !== '0'; } catch { return true; }
  });

  const lastAnnouncedRef = useRef({});
  const voiceOnRef = useRef(voiceOn);
  voiceOnRef.current = voiceOn;

  const fetchCodes = useCallback(async (codesList, { silent = false, isAdd = false } = {}) => {
    const cleanList = [...new Set(codesList.map((c) => String(c || '').trim().toUpperCase()).filter(Boolean))].slice(0, 6);
    if (!cleanList.length) return;
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const results = await Promise.all(
        cleanList.map(async (c) => {
          try {
            const res = await fetch(`/api/orders/?code=${encodeURIComponent(c)}`, { cache: 'no-store' });
            const data = await res.json();
            return { code: c, ok: res.ok && Boolean(data.order), order: data.order || null, err: data.error };
          } catch {
            return { code: c, ok: false, order: null, err: 'Error de conexión' };
          }
        })
      );

      const foundOrders = results.filter((r) => r.ok && r.order);
      if (isAdd && !foundOrders.length) {
        setError(results[0]?.err || 'No encontramos ese código de pedido.');
      } else if (foundOrders.length) {
        setOrdersMap((prev) => {
          const nextMap = { ...prev };
          for (const { code: c, order: next } of foundOrders) {
            const prevOrd = prev[c];
            if (voiceOnRef.current && prevOrd && prevOrd.status !== next.status && lastAnnouncedRef.current[c] !== next.status) {
              lastAnnouncedRef.current[c] = next.status;
              announceCustomerStatus(next);
            }
            nextMap[c] = next;
          }
          return nextMap;
        });

        setTrackedCodes((prev) => {
          const merged = [...prev];
          for (const { code: c } of foundOrders) {
            if (!merged.includes(c)) merged.unshift(c);
          }
          const finalCodes = merged.slice(0, 6);
          saveCodes(finalCodes);
          return finalCodes;
        });
      }
    } catch {
      if (!silent) setError('No pudimos consultar el estado ahora. Intenta de nuevo.');
    }
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => {
    const initial = loadSavedCodes(initialCode);
    if (initial.length) {
      setTrackedCodes(initial);
      fetchCodes(initial);
    }
  }, [initialCode, fetchCodes]);

  // Auto-refresh all active orders every 10s (pauses when tab is hidden)
  useEffect(() => {
    const activeCodes = trackedCodes.filter((c) => {
      const o = ordersMap[c];
      return !o || (o.status !== 'entregado' && o.status !== 'cancelado');
    });
    if (!activeCodes.length) return;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') {
        fetchCodes(activeCodes, { silent: true });
      }
    }, 10000);
    return () => clearInterval(id);
  }, [trackedCodes, ordersMap, fetchCodes]);

  useEffect(() => () => stopVoice(), []);

  const handleAddCode = async (e) => {
    e.preventDefault();
    const clean = codeInput.trim().toUpperCase();
    if (!clean) return;
    playTone('click', soundEnabled);
    await fetchCodes([clean], { isAdd: true });
    setCodeInput('');
  };

  const handleRemoveCode = (targetCode) => {
    playTone('remove', soundEnabled);
    setTrackedCodes((prev) => {
      const next = prev.filter((c) => c !== targetCode);
      saveCodes(next);
      return next;
    });
    setOrdersMap((prev) => {
      const copy = { ...prev };
      delete copy[targetCode];
      return copy;
    });
  };

  const toggleVoice = () => {
    if (!isVoiceSupported()) return;
    const next = !voiceOn;
    setVoiceOn(next);
    try { localStorage.setItem('bc_tracker_voice', next ? '1' : '0'); } catch {}
    if (next) {
      const firstOrder = trackedCodes.map((c) => ordersMap[c]).find(Boolean);
      if (firstOrder) {
        lastAnnouncedRef.current[firstOrder.orderCode] = firstOrder.status;
        announceCustomerStatus(firstOrder);
      }
    } else {
      stopVoice();
    }
  };

  const visibleOrders = trackedCodes.map((c) => ordersMap[c]).filter(Boolean);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      {/* Header + Add Code Bar */}
      <div className="bg-gradient-to-br from-[#06182B] via-[#0B2542] to-[#0E7490] text-white rounded-[28px] p-6 sm:p-8 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-white/80 hover:text-[#7DD3FC]">
            <ArrowLeft className="w-3.5 h-3.5" /> Volver al inicio
          </Link>
          {visibleOrders.length > 0 && (
            <span className="px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-black text-[#67E8F9]">
              📦 {visibleOrders.length} {visibleOrders.length === 1 ? 'pedido en vivo' : 'pedidos en vivo'}
            </span>
          )}
        </div>

        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
            Seguimiento de tus Pedidos
          </h1>
          <p className="text-xs sm:text-sm text-white/85 mt-1">
            Si hiciste 2 o más pedidos, todos aparecen aquí al mismo tiempo en vivo. También puedes sumar otro código.
          </p>
        </div>

        <form onSubmit={handleAddCode} className="flex gap-2">
          <input
            type="text"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            placeholder={visibleOrders.length > 0 ? 'Agregar otro código (ej. BC-208B)' : 'Ingresa tu código (ej. BC-104A)'}
            className="flex-1 h-12 px-4 rounded-2xl bg-white text-[#0A2239] font-black uppercase tracking-wider text-sm outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 h-12 rounded-2xl bg-[#38BDF8] hover:bg-white text-[#06203A] font-black text-sm flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            {visibleOrders.length > 0 ? <Plus className="w-4 h-4" /> : <Search className="w-4 h-4" />}
            {visibleOrders.length > 0 ? 'Sumar' : 'Buscar'}
          </button>
        </form>

        {visibleOrders.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/15">
            <p className="text-[11px] text-white/80 font-semibold">
              {voiceOn ? '🔊 Avisos por voz activos (actualiza cada 10 s)' : '🔇 Avisos por voz silenciados'}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleVoice}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-all ${
                  voiceOn ? 'bg-[#0284C7] text-white' : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {voiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                {voiceOn ? 'Voz: ON' : 'Voz: OFF'}
              </button>
              <button
                type="button"
                onClick={() => { playTone('click', soundEnabled); fetchCodes(trackedCodes); }}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Actualizar todos
              </button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-sm font-bold text-center">
          {error}
        </div>
      )}

      {visibleOrders.length === 0 && !loading && (
        <div className="bg-white rounded-[28px] p-8 border border-[#0284C7]/15 text-center space-y-3 shadow-sm">
          <p className="font-display font-extrabold text-lg text-[#06203A]">Aún no tienes pedidos en seguimiento</p>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Cuando hagas uno o varios pedidos, aparecerán aquí automáticamente para seguirlos al mismo tiempo.
          </p>
          <Link
            href="/carta/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-ocean-motion text-white text-xs font-black uppercase tracking-wider shadow"
          >
            Ver la Carta →
          </Link>
        </div>
      )}

      {/* ALL TRACKED ORDERS STACKED LIVE IN ONE SCREEN */}
      <div className="space-y-6">
        {visibleOrders.map((order, orderIdx) => {
          const currentIdx = Math.max(0, STEPS.findIndex((s) => s.id === order.status));
          const isCopied = copiedCode === order.orderCode;
          return (
            <div key={order.orderCode} className="bg-white rounded-[28px] p-5 sm:p-7 border border-[#0284C7]/15 shadow-lg space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-[#0284C7]/12">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    {visibleOrders.length > 1 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#0284C7] text-[10px] font-black uppercase">
                        Pedido {orderIdx + 1} de {visibleOrders.length}
                      </span>
                    )}
                    <p className="text-xs font-bold text-[#64748B] uppercase">Código</p>
                  </div>
                  <h2 className="font-display text-2xl font-extrabold text-[#06203A] tracking-tight">#{order.orderCode}</h2>
                  <p className="text-xs text-[#475569] mt-0.5">
                    Cliente: <strong>{order.customerName}</strong> ·{' '}
                    {order.deliveryType === 'mesa'
                      ? (order.tableNumber?.startsWith('Reserva') ? 'Reserva en mesa' : `Mesa ${order.tableNumber || 'en local'}`)
                      : order.deliveryType === 'pickup'
                        ? 'Recojo en tienda'
                        : 'Delivery'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => announceCustomerStatus(order)}
                    className="px-3 py-2 rounded-xl bg-[#06203A] hover:bg-[#0284C7] text-white text-xs font-black flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Play className="w-3 h-3 fill-current" /> Escuchar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveCode(order.orderCode)}
                    title="Quitar de esta pantalla"
                    className="w-9 h-9 rounded-xl bg-[#F1F5F9] hover:bg-[#FEE2E2] text-[#64748B] hover:text-[#DC2626] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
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
                            ? 'bg-[#06203A] text-white border-[#06203A] shadow-md scale-[1.02]'
                            : done
                              ? 'bg-[#F0FDF4] text-[#166534] border-[#86EFAC]'
                              : 'bg-[#F5FBFF] text-[#94A3B8] border-[#0284C7]/12'
                        }`}
                      >
                        <Icon className={`w-6 h-6 mx-auto mb-1.5 ${active ? 'text-[#38BDF8]' : done ? 'text-[#16A34A]' : 'text-[#CBD5E1]'}`} />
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
                            setCopiedCode(order.orderCode);
                            setTimeout(() => setCopiedCode(''), 2500);
                          }}
                          className="px-3 py-2 rounded-xl bg-[#7E22CE] hover:bg-[#6B21A8] text-white text-xs font-black cursor-pointer"
                        >
                          {isCopied ? '✓ Copiado' : '📋 Copiar 943 534 956'}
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
                        <img src={qrSrc} alt={`QR ${order.paymentMethod}`} className="w-24 h-24 rounded-2xl bg-white p-1.5 border border-[#C084FC]/40 object-contain shrink-0 shadow-sm" />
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

              {/* Post-Delivery Satisfaction */}
              {order.status === 'entregado' && (
                <div className="p-4 rounded-2xl bg-[#F0F9FF] border border-[#0284C7]/25 text-center space-y-2.5">
                  <p className="text-sm font-black text-[#06203A]">¿Qué tal estuvo tu pedido #{order.orderCode}?</p>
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
                      className="py-2.5 px-3 rounded-xl bg-white hover:bg-[#06203A] hover:text-white text-[#06203A] border border-[#0284C7]/20 text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      😐 Algo por mejorar
                    </a>
                  </div>
                </div>
              )}

              {/* Items Summary */}
              <div className="bg-[#F5FBFF] rounded-2xl p-4 border border-[#0284C7]/12 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-black uppercase text-[#64748B]">Detalle de platos</p>
                  <button
                    type="button"
                    onClick={() => shareOrDownloadOrderReceipt(order)}
                    className="px-2.5 py-1 rounded-lg bg-[#06203A] hover:bg-[#0284C7] text-white text-[11px] font-black cursor-pointer transition-colors"
                  >
                    🧾 Guardar Nota
                  </button>
                </div>
                {order.items.map((it, i) => (
                  <div key={i} className="flex justify-between items-start gap-3 text-sm">
                    <span className="font-bold text-[#06203A]">
                      {it.qty}x {it.name} {it.variantLabel ? `(${it.variantLabel})` : ''}
                    </span>
                    <span className="font-black text-[#0284C7] tabular-nums whitespace-nowrap shrink-0">{formatPEN(it.price * it.qty)}</span>
                  </div>
                ))}
                {order.discount > 0 && (
                  <div className="flex justify-between text-xs font-bold text-[#16A34A] pt-1 border-t border-[#0284C7]/10">
                    <span>Cupón {order.couponCode}</span>
                    <span className="whitespace-nowrap shrink-0">- {formatPEN(order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-black text-[#06203A] pt-2 border-t border-[#0284C7]/12">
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
          );
        })}
      </div>
    </div>
  );
}
