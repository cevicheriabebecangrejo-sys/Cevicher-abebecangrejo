'use client';

import React, { useState, useMemo } from 'react';
import {
  Star, Gift, Plus, Minus, Lock, Search, RefreshCw, UserPlus,
  ShoppingBag, Tag, Power, MessageCircle, Flame, Bike, PackageCheck,
  Trash2, Copy, Check, Utensils, TrendingUp
} from 'lucide-react';
import { RESTAURANT, IMAGES, ALL_CATALOG, formatPEN } from '../data/restaurant';
import QrBadge from './QrBadge';
import { playTone } from '../utils/sounds';

const MAX_STAMPS = 6;

const STATUS_META = {
  recibido: { label: 'Recibido', color: 'bg-[#FEF3C7] text-[#B45309]' },
  preparando: { label: 'En cocina', color: 'bg-[#FFEDD5] text-[#C2410C]' },
  en_camino: { label: 'En camino', color: 'bg-[#DBEAFE] text-[#1D4ED8]' },
  entregado: { label: 'Entregado', color: 'bg-[#DCFCE7] text-[#15803D]' },
  cancelado: { label: 'Cancelado', color: 'bg-[#FEE2E2] text-[#B91C1C]' },
};

export default function SelloOwnerClient() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [savedPin, setSavedPin] = useState('');
  const [err, setErr] = useState('');
  const [okMsg, setOkMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [activeTab, setActiveTab] = useState('pedidos');

  // Club VIP state
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedPhone, setSelectedPhone] = useState(null);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');

  // Orders & Daily Sales state
  const [orders, setOrders] = useState([]);
  const [salesSummary, setSalesSummary] = useState({ todaySales: 0, todayCount: 0, byPayment: {}, topDishes: [] });

  // Store Stock & Settings state
  const [settings, setSettings] = useState({
    isClosedManual: false,
    closedMessage: 'Volvemos pronto con pescado fresco del día.',
    soldOutIds: [],
    promoBannerActive: false,
    promoBannerText: '',
  });

  // Coupons state
  const [coupons, setCoupons] = useState([]);
  const [cpCode, setCpCode] = useState('');
  const [cpDiscount, setCpDiscount] = useState('5');
  const [cpMin, setCpMin] = useState('20');
  const [cpMax, setCpMax] = useState('30');
  const [copiedMesa, setCopiedMesa] = useState(null);

  const flashOk = (msg) => {
    setOkMsg(msg);
    setTimeout(() => setOkMsg((c) => (c === msg ? '' : c)), 2500);
  };

  const loadAll = async (pinToUse = savedPin) => {
    setBusy(true);
    setErr('');
    try {
      const [clubRes, ordRes, storeRes, cpRes] = await Promise.all([
        fetch('/api/sello/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'list', pin: pinToUse }),
        }),
        fetch(`/api/orders/?pin=${encodeURIComponent(pinToUse)}`, { cache: 'no-store' }),
        fetch('/api/store/', { cache: 'no-store' }),
        fetch(`/api/coupons/?pin=${encodeURIComponent(pinToUse)}`, { cache: 'no-store' }),
      ]);

      const clubData = await clubRes.json();
      if (!clubRes.ok) {
        setErr(clubData.error || 'PIN incorrecto.');
        setBusy(false);
        return false;
      }
      setMembers(clubData.members || []);
      if (!selectedPhone && clubData.members?.length) setSelectedPhone(clubData.members[0].phone);

      if (ordRes.ok) {
        const od = await ordRes.json();
        setOrders(od.orders || []);
        if (od.summary) setSalesSummary(od.summary);
      }
      if (storeRes.ok) {
        const sd = await storeRes.json();
        if (sd.settings) setSettings(sd.settings);
      }
      if (cpRes.ok) {
        const cd = await cpRes.json();
        setCoupons(cd.coupons || []);
      }

      setBusy(false);
      return true;
    } catch {
      setErr('No se pudo conectar con Neon.');
      setBusy(false);
      return false;
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const ok = await loadAll(pin.trim());
    if (ok) {
      setSavedPin(pin.trim());
      setUnlocked(true);
      setPin('');
      playTone('chime', true);
    }
  };

  // Club API actions
  const callClubApi = async (payload) => {
    setBusy(true);
    setErr('');
    try {
      const res = await fetch('/api/sello/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, pin: savedPin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || 'Error en Club VIP.');
      } else {
        setMembers(data.members || []);
      }
    } catch {
      setErr('Error de red.');
    }
    setBusy(false);
  };

  const handleStamp = async (cli, delta, isReferral = false) => {
    const nextVal = Math.max(0, Math.min(MAX_STAMPS, Number(cli.stamps) + delta));
    await callClubApi({ action: 'stamp', phone: cli.phone, delta, isReferral });
    setSelectedPhone(cli.phone);
    playTone(delta > 0 ? 'stamp' : 'remove', true, nextVal);
  };

  const handleRedeem = async (cli) => {
    await callClubApi({ action: 'redeem', phone: cli.phone });
    setSelectedPhone(cli.phone);
    playTone('chime', true);
    flashOk(`Premio canjeado para ${cli.name}`);
  };

  const handleCreateMember = async (e) => {
    e.preventDefault();
    const clean = newPhone.replace(/\D/g, '');
    if (newName.trim().length < 2 || clean.length < 9) {
      setErr('Escribe nombre y celular (9 dígitos).');
      return;
    }
    await callClubApi({ action: 'create', name: newName.trim(), phone: clean, stamps: 1 });
    setSelectedPhone(clean);
    setNewName('');
    setNewPhone('');
    playTone('stamp', true, 1);
    flashOk('Cliente registrado con 1 sello');
  };

  // Order actions
  const updateOrderStatus = async (orderCode, status) => {
    setBusy(true);
    try {
      const res = await fetch('/api/orders/', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: savedPin, orderCode, status }),
      });
      if (res.ok) {
        playTone('pop', true);
        await loadAll();
        flashOk(`Pedido #${orderCode} → ${STATUS_META[status]?.label || status}`);
      }
    } catch {}
    setBusy(false);
  };

  const stampFromOrder = async (ord) => {
    setBusy(true);
    try {
      const res = await fetch('/api/orders/', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: savedPin, orderCode: ord.orderCode, action: 'stamp', phone: ord.customerPhone }),
      });
      if (res.ok) {
        playTone('stamp', true, 3);
        await loadAll();
        flashOk(`+1 sello aplicado al pedido #${ord.orderCode}`);
      }
    } catch {}
    setBusy(false);
  };

  const openOrderWhatsApp = (ord) => {
    const clean = (ord.customerPhone || '').replace(/\D/g, '');
    const waNum = clean.length === 9 ? `51${clean}` : clean;
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://bebecangrejo-web.vercel.app';
    const msgMap = {
      recibido: `¡Hola ${ord.customerName}! Recibimos tu pedido #${ord.orderCode} en Cevichería Bebé Cangrejo 🦀. Puedes seguirlo en vivo aquí: ${origin}/pedido/?codigo=${ord.orderCode}`,
      preparando: `¡Hola ${ord.customerName}! Tu pedido #${ord.orderCode} ya está en cocina preparándose fresquito 🍋🔥. Sigue el estado aquí: ${origin}/pedido/?codigo=${ord.orderCode}`,
      en_camino: `¡Hola ${ord.customerName}! Tu pedido #${ord.orderCode} ya salió en camino con el motorizado 🛵🦀. ¡Buen provecho!`,
      entregado: `¡Gracias por tu pedido #${ord.orderCode}, ${ord.customerName}! 🦀💛 Si te gustó, apóyanos con 5 estrellas aquí: ${RESTAURANT.reviewUrl}`,
    };
    const txt = msgMap[ord.status] || msgMap.preparando;
    window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener,noreferrer');
  };

  // Store settings actions
  const toggleSoldOut = (dishId) => {
    setSettings((prev) => {
      const exists = prev.soldOutIds.includes(dishId);
      const next = exists ? prev.soldOutIds.filter((x) => x !== dishId) : [...prev.soldOutIds, dishId];
      return { ...prev, soldOutIds: next };
    });
    playTone('click', true);
  };

  const saveStoreSettings = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/store/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: savedPin, ...settings }),
      });
      const data = await res.json();
      if (res.ok && data.settings) {
        setSettings(data.settings);
        playTone('chime', true);
        flashOk('Cambios guardados en vivo en toda la web');
      } else {
        setErr(data.error || 'No se pudo guardar.');
      }
    } catch {
      setErr('Error guardando configuración.');
    }
    setBusy(false);
  };

  // Coupon actions
  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const res = await fetch('/api/coupons/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pin: savedPin,
          action: 'create',
          code: cpCode,
          discountAmount: Number(cpDiscount),
          minOrder: Number(cpMin),
          maxUses: Number(cpMax),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCoupons(data.coupons || []);
        setCpCode('');
        playTone('chime', true);
        flashOk('Cupón creado en Neon');
      } else {
        setErr(data.error || 'Error creando cupón.');
      }
    } catch {
      setErr('Error de conexión.');
    }
    setBusy(false);
  };

  const handleCouponAction = async (id, action) => {
    setBusy(true);
    try {
      const res = await fetch('/api/coupons/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: savedPin, action, id }),
      });
      const data = await res.json();
      if (res.ok) {
        setCoupons(data.coupons || []);
        playTone('click', true);
      }
    } catch {}
    setBusy(false);
  };

  const copyMesaLink = (num) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://bebecangrejo-web.vercel.app';
    const url = `${origin}/?mesa=${num}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedMesa(num);
    playTone('pop', true);
    setTimeout(() => setCopiedMesa(null), 1800);
  };

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) => m.phone.includes(q) || m.name.toLowerCase().includes(q) || m.code.includes(q));
  }, [members, search]);

  const vipRadar = useMemo(() => {
    return members.filter((m) => Number(m.stamps) >= 4 && Number(m.stamps) < MAX_STAMPS);
  }, [members]);

  const activeCard = useMemo(() => {
    return members.find((m) => m.phone === selectedPhone) || members[0] || null;
  }, [members, selectedPhone]);

  if (!unlocked) {
    return (
      <div className="max-w-sm mx-auto px-4 py-16">
        <form onSubmit={handleLogin} className="bg-white rounded-3xl p-6 border border-[#0A2239]/15 shadow-xl space-y-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#0A2239] text-[#FCD34D] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-black text-xl text-[#0A2239]">Panel Dueño · Bebé Cangrejo</h1>
          <p className="text-xs text-[#64748B]">Pedidos, Caja del día, Stock, Cupones y Club VIP</p>
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Ingresa tu PIN"
            className="w-full h-12 px-4 rounded-xl border border-[#0A2239]/20 bg-[#FFFBF5] text-center text-lg font-black tracking-[0.35em]"
          />
          {err && <p className="text-xs font-bold text-[#DC2626]">{err}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[48px] rounded-2xl bg-[#0A2239] hover:bg-[#E65127] text-white font-black text-sm cursor-pointer transition-colors"
          >
            {busy ? 'Conectando con Neon...' : 'Entrar al Panel'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-4 py-6 sm:py-8 space-y-5">
      {/* Top Owner Bar */}
      <div className="bg-gradient-to-r from-[#06182B] to-[#12385E] text-white rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        <div>
          <span className="text-[10px] font-black uppercase tracking-wider text-[#4ADE80]">● Neon Postgres en vivo</span>
          <h1 className="text-xl sm:text-2xl font-black">Control Total · Bebé Cangrejo</h1>
        </div>
        <button
          type="button"
          onClick={() => loadAll()}
          disabled={busy}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-extrabold cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} /> Actualizar todo
        </button>
      </div>

      {err && <div className="p-3 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-bold text-[#B91C1C]">{err}</div>}
      {okMsg && <div className="p-3 rounded-2xl bg-[#F0FDF4] border border-[#86EFAC] text-xs font-extrabold text-[#166534]">✓ {okMsg}</div>}

      {/* 4 Mobile-First Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: 'pedidos', label: `Pedidos (${orders.length})`, icon: ShoppingBag },
          { id: 'club', label: `Club VIP (${members.length})`, icon: Star },
          { id: 'stock', label: `Stock (${settings.soldOutIds.length} agot.)`, icon: Power },
          { id: 'cupones', label: `Cupones (${coupons.length})`, icon: Tag },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => { setActiveTab(t.id); playTone('click', true); }}
              className={`py-3 px-3 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 border cursor-pointer transition-all ${
                active
                  ? 'bg-[#0A2239] text-white border-[#0A2239] shadow-md'
                  : 'bg-white text-[#0A2239] border-[#0A2239]/15 hover:border-[#E65127]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" /> <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: PEDIDOS Y CAJA DEL DÍA */}
      {activeTab === 'pedidos' && (
        <div className="space-y-5">
          {/* Caja del Día KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white rounded-2xl p-4 border border-[#0A2239]/10 shadow-sm">
              <p className="text-[11px] font-bold text-[#64748B]">Ventas de hoy</p>
              <p className="text-2xl font-black text-[#16A34A] tabular-nums">{formatPEN(salesSummary.todaySales)}</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-[#0A2239]/10 shadow-sm">
              <p className="text-[11px] font-bold text-[#64748B]">Pedidos hoy</p>
              <p className="text-2xl font-black text-[#0A2239] tabular-nums">{salesSummary.todayCount}</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-[#0A2239]/10 shadow-sm col-span-2">
              <p className="text-[11px] font-bold text-[#64748B] mb-1.5 flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5 text-[#E65127]" /> Caja por método hoy</p>
              <div className="flex flex-wrap gap-2">
                {Object.keys(salesSummary.byPayment || {}).length === 0 ? (
                  <span className="text-xs text-[#94A3B8]">Aún sin ventas registradas hoy</span>
                ) : (
                  Object.entries(salesSummary.byPayment).map(([pm, amt]) => (
                    <span key={pm} className="px-2.5 py-1 rounded-xl bg-[#FFFBF5] border border-[#0A2239]/10 text-xs font-extrabold">
                      {pm}: <span className="text-[#E65127]">{formatPEN(amt)}</span>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {salesSummary.topDishes?.length > 0 && (
            <div className="bg-white rounded-2xl p-4 border border-[#0A2239]/10 shadow-sm">
              <p className="text-xs font-black uppercase text-[#64748B] mb-2">Platos más pedidos hoy</p>
              <div className="flex flex-wrap gap-2">
                {salesSummary.topDishes.map((d) => (
                  <span key={d.name} className="px-3 py-1 rounded-full bg-[#FFF3E8] text-[#B45309] text-xs font-extrabold">
                    {d.qty}× {d.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Orders Feed */}
          <div className="space-y-3">
            {orders.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center border border-[#0A2239]/10">
                <p className="font-black text-base text-[#0A2239] mb-1">Todavía no hay pedidos registrados</p>
                <p className="text-xs text-[#64748B]">Apenas un cliente toque "Enviar Pedido por WhatsApp", aparecerá aquí al instante.</p>
              </div>
            ) : (
              orders.map((ord) => {
                const st = STATUS_META[ord.status] || STATUS_META.recibido;
                return (
                  <div key={ord.orderCode} className="bg-white rounded-3xl p-4 sm:p-5 border border-[#0A2239]/10 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black text-base text-[#0A2239]">#{ord.orderCode}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${st.color}`}>{st.label}</span>
                          <span className="text-[11px] font-bold text-[#64748B]">
                            {new Date(ord.createdAt).toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-sm font-extrabold text-[#0A2239] mt-1">
                          {ord.customerName} {ord.customerPhone ? `· ${ord.customerPhone}` : ''}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {ord.deliveryType === 'mesa'
                            ? `🪑 Mesa ${ord.tableNumber}`
                            : ord.deliveryType === 'pickup'
                              ? '🏪 Recojo en tienda'
                              : `🛵 Delivery: ${ord.address}${ord.reference ? ` (${ord.reference})` : ''}`}
                          {' · '}
                          <strong>{ord.paymentMethod}</strong>
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black text-[#E65127] tabular-nums">{formatPEN(ord.total)}</p>
                        {ord.couponCode && <p className="text-[10px] font-bold text-[#16A34A]">Cupón {ord.couponCode}</p>}
                      </div>
                    </div>

                    <div className="bg-[#FFFBF5] rounded-2xl p-3 border border-[#0A2239]/10 text-xs space-y-1">
                      {ord.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between gap-2">
                          <span className="font-bold text-[#0A2239]">
                            {it.qty}× {it.name} {it.variantLabel ? `(${it.variantLabel})` : ''} {it.spiceLabel ? `· ${it.spiceLabel}` : ''}
                          </span>
                          <span className="font-black tabular-nums">{formatPEN(it.price * it.qty)}</span>
                        </div>
                      ))}
                      {ord.notes && <p className="text-[11px] text-[#B45309] font-bold pt-1">📝 {ord.notes}</p>}
                    </div>

                    {/* 1-Tap Status & Action Buttons */}
                    <div className="flex flex-wrap gap-1.5">
                      <button type="button" onClick={() => updateOrderStatus(ord.orderCode, 'preparando')} className="px-3 py-2 rounded-xl bg-[#FFEDD5] hover:bg-[#FED7AA] text-[#C2410C] text-xs font-extrabold flex items-center gap-1 cursor-pointer">
                        <Flame className="w-3.5 h-3.5" /> En cocina
                      </button>
                      <button type="button" onClick={() => updateOrderStatus(ord.orderCode, 'en_camino')} className="px-3 py-2 rounded-xl bg-[#DBEAFE] hover:bg-[#BFDBFE] text-[#1D4ED8] text-xs font-extrabold flex items-center gap-1 cursor-pointer">
                        <Bike className="w-3.5 h-3.5" /> En camino
                      </button>
                      <button type="button" onClick={() => updateOrderStatus(ord.orderCode, 'entregado')} className="px-3 py-2 rounded-xl bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#15803D] text-xs font-extrabold flex items-center gap-1 cursor-pointer">
                        <PackageCheck className="w-3.5 h-3.5" /> Entregado
                      </button>
                      {ord.customerPhone && (
                        <button type="button" onClick={() => openOrderWhatsApp(ord)} className="px-3 py-2 rounded-xl bg-[#16A34A] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer">
                          <MessageCircle className="w-3.5 h-3.5" /> Avisar WA
                        </button>
                      )}
                      {ord.gpsUrl && (
                        <a href={ord.gpsUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-2 rounded-xl bg-[#0A2239] text-white text-xs font-extrabold">
                          📍 Ver GPS
                        </a>
                      )}
                      {!ord.stamped ? (
                        <button type="button" onClick={() => stampFromOrder(ord)} className="px-3 py-2 rounded-xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#B45309] text-xs font-black cursor-pointer">
                          ⭐ +1 Sello
                        </button>
                      ) : (
                        <span className="px-3 py-2 rounded-xl bg-[#F0FDF4] text-[#16A34A] text-xs font-extrabold">✓ Sellado</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CLUB VIP & RADAR */}
      {activeTab === 'club' && (
        <div className="space-y-5">
          {/* VIP Radar (4 or 5 stamps — 1 tap WhatsApp reactivation) */}
          {vipRadar.length > 0 && (
            <div className="bg-gradient-to-r from-[#FFF7ED] to-[#FEF3C7] rounded-3xl p-4 sm:p-5 border border-[#F59E0B]/40 space-y-3">
              <p className="text-xs font-black uppercase text-[#B45309]">🔥 Radar VIP: A punto de ganar premio (4–5 sellos)</p>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {vipRadar.map((m) => {
                  const missing = MAX_STAMPS - Number(m.stamps);
                  const waNum = m.phone.length === 9 ? `51${m.phone}` : m.phone;
                  const msg = `¡Hola ${m.name}! 🦀💛 En Cevichería Bebé Cangrejo te falta solo ${missing} sello(s) para tu Dúo con Pota + Chicha GRATIS (o S/ 15 de descuento). ¡Te esperamos hoy!`;
                  return (
                    <div key={m.phone} className="bg-white rounded-2xl p-3 flex items-center justify-between gap-2 border border-[#F59E0B]/30">
                      <div className="min-w-0">
                        <p className="font-black text-sm text-[#0A2239] truncate">{m.name}</p>
                        <p className="text-xs text-[#B45309] font-bold">{m.stamps}/6 sellos · Falta {missing}</p>
                      </div>
                      <a
                        href={`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-xl bg-[#16A34A] text-white text-xs font-extrabold flex items-center gap-1 shrink-0"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> Invitar
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 space-y-4">
              {/* Quick register */}
              <form onSubmit={handleCreateMember} className="bg-white rounded-3xl p-4 border border-[#0A2239]/10 shadow-sm flex flex-wrap gap-2">
                <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nombre cliente nuevo" className="flex-1 min-w-[140px] h-10 px-3 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-xs font-bold" />
                <input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="Celular (9 dígitos)" inputMode="numeric" className="w-36 h-10 px-3 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-xs font-bold" />
                <button type="submit" disabled={busy} className="px-4 h-10 rounded-xl bg-[#E65127] text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                  <UserPlus className="w-3.5 h-3.5" /> +1 Sello
                </button>
              </form>

              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar cliente por nombre, celular o código..." className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white border border-[#0A2239]/15 text-sm" />
              </div>

              <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                {filteredMembers.map((cli) => {
                  const st = Number(cli.stamps || 0);
                  const active = activeCard?.phone === cli.phone;
                  return (
                    <div
                      key={cli.phone}
                      onClick={() => setSelectedPhone(cli.phone)}
                      className={`bg-white rounded-2xl p-4 border cursor-pointer transition-all ${active ? 'border-[#E65127] ring-2 ring-[#E65127]/20' : 'border-[#0A2239]/10'}`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div>
                          <p className="font-black text-sm text-[#0A2239]">{cli.name}</p>
                          <p className="text-xs text-[#64748B]">{cli.phone} · Cód: <strong>{cli.code}</strong> · Canjes: {cli.redeemed_count || 0}</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-black ${st >= MAX_STAMPS ? 'bg-[#16A34A] text-white' : 'bg-[#FEF3C7] text-[#B45309]'}`}>
                          {st}/{MAX_STAMPS} ⭐
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button type="button" onClick={() => handleStamp(cli, 1)} className="px-3 py-1.5 rounded-xl bg-[#0A2239] text-white text-xs font-extrabold flex items-center gap-1 cursor-pointer">
                          <Plus className="w-3.5 h-3.5" /> +1 Sello
                        </button>
                        <button type="button" onClick={() => handleStamp(cli, 2, true)} className="px-3 py-1.5 rounded-xl bg-[#FFF3E8] text-[#E65127] text-xs font-extrabold cursor-pointer">
                          +2 Referido
                        </button>
                        <button type="button" onClick={() => handleStamp(cli, -1)} className="px-2.5 py-1.5 rounded-xl bg-[#F1F5F9] text-[#64748B] text-xs font-bold cursor-pointer">
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        {st >= MAX_STAMPS && (
                          <button type="button" onClick={() => handleRedeem(cli)} className="px-3 py-1.5 rounded-xl bg-[#16A34A] text-white text-xs font-black flex items-center gap-1 cursor-pointer">
                            <Gift className="w-3.5 h-3.5" /> Canjear Premio
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Gold VIP Card Preview */}
            <div className="lg:col-span-5">
              {activeCard && (
                <div className="bg-gradient-to-br from-[#071A2F] via-[#0F2C4C] to-[#173E6B] text-white rounded-[28px] p-5 border border-[#F59E0B]/40 shadow-2xl space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <img src={IMAGES.mascot} alt={RESTAURANT.name} className="w-11 h-11 rounded-xl object-cover ring-2 ring-[#FCD34D]" />
                      <div>
                        <p className="text-[10px] font-black uppercase text-[#FCD34D]">Club VIP · Bebé Cangrejo</p>
                        <h3 className="font-black text-base leading-tight">{activeCard.name}</h3>
                      </div>
                    </div>
                    <QrBadge value={`BC-${activeCard.phone}`} size={58} />
                  </div>
                  <div className="grid grid-cols-6 gap-2">
                    {[...Array(MAX_STAMPS)].map((_, idx) => {
                      const filled = idx < Number(activeCard.stamps || 0);
                      return (
                        <div key={idx} className={`aspect-square rounded-2xl flex items-center justify-center border ${filled ? 'bg-[#F59E0B] border-[#FDE047] text-[#06182B]' : 'bg-white/5 border-white/15 text-white/30'}`}>
                          <Star className={`w-5 h-5 ${filled ? 'fill-current' : ''}`} />
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-white/80 text-center">
                    Código: <strong className="text-[#FCD34D]">{activeCard.code}</strong> · {activeCard.stamps}/{MAX_STAMPS} sellos acumulados
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STOCK EN VIVO Y ESTADO DEL LOCAL */}
      {activeTab === 'stock' && (
        <div className="space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white rounded-3xl p-5 border border-[#0A2239]/10 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-black text-base text-[#0A2239]">Estado manual del local</h2>
                  <p className="text-xs text-[#64748B]">Úsalo en feriados o si cierras más temprano</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSettings((p) => ({ ...p, isClosedManual: !p.isClosedManual }))}
                  className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer ${settings.isClosedManual ? 'bg-[#DC2626] text-white' : 'bg-[#16A34A] text-white'}`}
                >
                  {settings.isClosedManual ? 'CERRADO HOY' : 'ABIERTO'}
                </button>
              </div>
              <input
                value={settings.closedMessage}
                onChange={(e) => setSettings((p) => ({ ...p, closedMessage: e.target.value }))}
                placeholder="Mensaje cuando está cerrado..."
                className="w-full h-10 px-3 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-xs font-bold"
              />
            </div>

            <div className="bg-white rounded-3xl p-5 border border-[#0A2239]/10 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-black text-base text-[#0A2239]">Banner Promo Relámpago</h2>
                  <p className="text-xs text-[#64748B]">Aparece en dorado arriba de toda la web</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSettings((p) => ({ ...p, promoBannerActive: !p.promoBannerActive }))}
                  className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer ${settings.promoBannerActive ? 'bg-[#F59E0B] text-[#06182B]' : 'bg-[#E2E8F0] text-[#64748B]'}`}
                >
                  {settings.promoBannerActive ? 'ACTIVO' : 'APAGADO'}
                </button>
              </div>
              <input
                value={settings.promoBannerText}
                onChange={(e) => setSettings((p) => ({ ...p, promoBannerText: e.target.value }))}
                placeholder="Ej: ¡Solo hoy usa el cupón MARTES5 y lleva S/ 5 menos!"
                className="w-full h-10 px-3 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-xs font-bold"
              />
            </div>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-[#0A2239]/10 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-black text-base text-[#0A2239]">Disponibilidad de Platos (Agotado hoy)</h2>
                <p className="text-xs text-[#64748B]">Toca cualquier plato para marcarlo como agotado o disponible</p>
              </div>
              <button
                type="button"
                onClick={saveStoreSettings}
                disabled={busy}
                className="px-5 py-2.5 rounded-2xl bg-[#E65127] hover:bg-[#cf451f] text-white font-black text-xs shadow cursor-pointer"
              >
                {busy ? 'Guardando...' : 'Guardar cambios en vivo'}
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {ALL_CATALOG.map((item) => {
                const out = settings.soldOutIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSoldOut(item.id)}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-2 text-left cursor-pointer transition-all ${out ? 'bg-[#FEF2F2] border-[#FECACA]' : 'bg-[#FFFBF5] border-[#0A2239]/10'}`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={item.image} alt={item.name} className={`w-10 h-10 rounded-xl object-cover shrink-0 ${out ? 'grayscale opacity-60' : ''}`} />
                      <div className="min-w-0">
                        <p className="font-extrabold text-xs text-[#0A2239] truncate">{item.name}</p>
                        <p className="text-[11px] font-bold text-[#64748B]">{formatPEN(item.price)}</p>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black shrink-0 ${out ? 'bg-[#DC2626] text-white' : 'bg-[#DCFCE7] text-[#15803D]'}`}>
                      {out ? 'AGOTADO' : 'DISPONIBLE'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CUPONES Y QR MESAS */}
      {activeTab === 'cupones' && (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-3xl p-5 border border-[#0A2239]/10 shadow-sm space-y-4">
            <h2 className="font-black text-base text-[#0A2239] flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-[#E65127]" /> Crear Cupón de Descuento
            </h2>
            <form onSubmit={handleCreateCoupon} className="grid grid-cols-2 gap-2.5">
              <input value={cpCode} onChange={(e) => setCpCode(e.target.value.toUpperCase())} placeholder="Código (Ej: MARTES5)" className="col-span-2 h-11 px-3.5 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-sm font-black uppercase" />
              <div>
                <label className="text-[10px] font-bold text-[#64748B]">Descuento (S/)</label>
                <input type="number" min="1" value={cpDiscount} onChange={(e) => setCpDiscount(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-sm font-bold" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-[#64748B]">Pedido mínimo (S/)</label>
                <input type="number" min="0" value={cpMin} onChange={(e) => setCpMin(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-sm font-bold" />
              </div>
              <div className="col-span-2 flex gap-2 items-end">
                <div className="flex-1">
                  <label className="text-[10px] font-bold text-[#64748B]">Límite de usos</label>
                  <input type="number" min="1" value={cpMax} onChange={(e) => setCpMax(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-sm font-bold" />
                </div>
                <button type="submit" disabled={busy} className="px-5 h-10 rounded-xl bg-[#0A2239] hover:bg-[#E65127] text-white text-xs font-black cursor-pointer">
                  Crear Cupón
                </button>
              </div>
            </form>

            <div className="space-y-2 pt-2">
              {coupons.length === 0 ? (
                <p className="text-xs text-[#94A3B8]">Aún no creaste cupones.</p>
              ) : (
                coupons.map((c) => (
                  <div key={c.id} className="p-3 rounded-2xl bg-[#FFFBF5] border border-[#0A2239]/10 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-black text-sm text-[#0A2239]">{c.code} <span className="text-[#16A34A]">-{formatPEN(c.discountAmount)}</span></p>
                      <p className="text-[11px] text-[#64748B]">Mín: {formatPEN(c.minOrder)} · Usos: {c.usedCount}/{c.maxUses}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => handleCouponAction(c.id, 'toggle')} className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer ${c.active ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#E2E8F0] text-[#64748B]'}`}>
                        {c.active ? 'Activo' : 'Pausado'}
                      </button>
                      <button type="button" onClick={() => handleCouponAction(c.id, 'delete')} className="p-1.5 rounded-lg bg-[#FEE2E2] text-[#B91C1C] cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* QR Mesas Links */}
          <div className="bg-white rounded-3xl p-5 border border-[#0A2239]/10 shadow-sm space-y-4">
            <div>
              <h2 className="font-black text-base text-[#0A2239] flex items-center gap-1.5">
                <Utensils className="w-4 h-4 text-[#E65127]" /> Enlaces QR para Mesas del Local
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">Convierte estos enlaces en QR para tus mesas: el cliente pide sin esperar mozo y sin llenar dirección.</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                <div key={num} className="p-3 rounded-2xl bg-[#FFFBF5] border border-[#0A2239]/10 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-black text-sm text-[#0A2239]">Mesa {num}</p>
                    <p className="text-[10px] font-bold text-[#64748B]">/?mesa={num}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyMesaLink(num)}
                    className="px-2.5 py-1.5 rounded-xl bg-[#0A2239] hover:bg-[#E65127] text-white text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
                  >
                    {copiedMesa === num ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedMesa === num ? 'Listo' : 'Copiar'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
