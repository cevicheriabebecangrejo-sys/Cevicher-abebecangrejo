'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Star, Gift, Plus, Minus, Lock, Unlock, ShieldCheck, Search, RefreshCw, UserPlus,
  ShoppingBag, Tag, Power, MessageCircle, Flame, Bike, PackageCheck,
  Trash2, Copy, Check, Utensils, TrendingUp, QrCode, X, ExternalLink,
  Volume2, VolumeX, Megaphone, Printer, Ban, Share2, Camera, RotateCcw, Sparkles } from 'lucide-react';
import { RESTAURANT, IMAGES, ALL_CATALOG, formatPEN } from '../data/restaurant';
import QrBadge from './QrBadge';
import { playTone } from '../utils/sounds';
import { announceNewOrder, announceOrderReady, speakText, isVoiceSupported, stopVoice } from '../utils/voice';
import { shareOrDownloadOrderReceipt } from '../utils/receipt';

const MAX_STAMPS = 7;

const STATUS_META = {
  recibido: { label: 'Por confirmar pago', color: 'bg-[#FEF3C7] text-[#B45309]' },
  preparando: { label: 'En cocina', color: 'bg-[#FFEDD5] text-[#C2410C]' },
  en_camino: { label: 'En camino', color: 'bg-[#DBEAFE] text-[#1D4ED8]' },
  entregado: { label: 'Entregado', color: 'bg-[#DCFCE7] text-[#15803D]' },
  cancelado: { label: 'Cancelado', color: 'bg-[#FEE2E2] text-[#B91C1C]' },
};

const STORY_FLYER_SLOTS = [
  { key: 'story_ceviche', label: 'Ceviche', defaultImg: '/images/flyers/ceviche-pescado-flyer.jpg' },
  { key: 'story_duo', label: 'Dúo S/ 20', defaultImg: '/images/flyers/duo-pota-flyer.jpg' },
  { key: 'story_trio', label: 'Trío S/ 25', defaultImg: '/images/flyers/trio-pota-flyer.jpg' },
  { key: 'story_ronda', label: 'Ronda S/ 50', defaultImg: '/images/flyers/ronda-1-flyer.jpg' },
  { key: 'story_leche', label: 'Leche Tigre', defaultImg: '/images/flyers/leche-tigre-flyer.jpg' },
  { key: 'story_arroz', label: 'Arroz Mariscos', defaultImg: '/images/flyers/arroz-mariscos-flyer.jpg' },
  { key: 'story_chicharron', label: 'Chicharrón', defaultImg: '/images/flyers/chicharron-pota-flyer.jpg' },
  { key: 'story_chicha', label: 'Chicha', defaultImg: '/images/flyers/chicha-morada-flyer.jpg' },
  { key: 'story_ruleta', label: 'Ruleta VIP', defaultImg: '/images/flyers/ruleta-vip-flyer.jpg' },
];

export default function SelloOwnerClient() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [savedPin, setSavedPin] = useState('');
  const [masterUnlocked, setMasterUnlocked] = useState(false);
  const [showMasterPrompt, setShowMasterPrompt] = useState(false);
  const [masterInput, setMasterInput] = useState('');
  const [savedMasterPass, setSavedMasterPass] = useState('');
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
    promoEndsAt: '',
    priceOverrides: {},
    imageOverrides: {},
    stockCounts: {},
    customItems: [],
  });

  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdCat, setNewProdCat] = useState('Bebidas');
  const [newProdCustomCat, setNewProdCustomCat] = useState('');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdBadge, setNewProdBadge] = useState('');
  const [newProdSpice, setNewProdSpice] = useState(false);
  const [newProdImg, setNewProdImg] = useState('');

  // Coupons state
  const [coupons, setCoupons] = useState([]);
  const [cpCode, setCpCode] = useState('');
  const [cpDiscount, setCpDiscount] = useState('5');
  const [cpMin, setCpMin] = useState('20');
  const [cpMax, setCpMax] = useState('30');
  const [copiedMesa, setCopiedMesa] = useState(null);
  const [qrMesaModal, setQrMesaModal] = useState(null);
  const [speakerMode, setSpeakerMode] = useState(() => {
    if (typeof window === 'undefined') return true;
    try { return localStorage.getItem('bc_speaker_mode') !== '0'; } catch { return true; }
  });
  const [liveSyncTime, setLiveSyncTime] = useState('');
  const [orderFilter, setOrderFilter] = useState('activos');
  const [kitchenMode, setKitchenMode] = useState(false);
  const [ticketOrder, setTicketOrder] = useState(null);
  const knownOrderCodesRef = useRef(new Set());
  const firstOrdersLoadRef = useRef(true);
  const wakeLockRef = useRef(null);

  const flashOk = (msg) => {
    setOkMsg(msg);
    setTimeout(() => setOkMsg((c) => (c === msg ? '' : c)), 2500);
  };

  // Keep kitchen screen awake while live speaker mode is ON
  useEffect(() => {
    if (!unlocked || !speakerMode) {
      if (wakeLockRef.current) {
        try { wakeLockRef.current.release(); } catch {}
        wakeLockRef.current = null;
      }
      return;
    }
    const requestWake = async () => {
      try {
        if ('wakeLock' in navigator && document.visibilityState === 'visible') {
          wakeLockRef.current = await navigator.wakeLock.request('screen');
        }
      } catch {}
    };
    requestWake();
    const onVis = () => { if (document.visibilityState === 'visible') requestWake(); };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (wakeLockRef.current) {
        try { wakeLockRef.current.release(); } catch {}
        wakeLockRef.current = null;
      }
    };
  }, [unlocked, speakerMode]);

  // Real-time auto-poll Neon every 4 seconds (auto-pauses 11pm–8am Lima & when tab is hidden to save Neon/Vercel free tier!)
  useEffect(() => {
    if (!unlocked || !savedPin) return;
    let active = true;
    const isNightSleepLima = () => {
      const limaHour = new Date(Date.now() - 5 * 60 * 60 * 1000).getUTCHours();
      return limaHour >= 23 || limaHour < 8;
    };
    const pollOrders = async (force = false) => {
      if (!force && (isNightSleepLima() || document.visibilityState !== 'visible')) return;
      try {
        const res = await fetch(`/api/orders/?pin=${encodeURIComponent(savedPin)}&_t=${Date.now()}`, { cache: 'no-store' });
        const d = await res.json();
        if (!active || !res.ok || !Array.isArray(d.orders)) return;
        const incoming = d.orders;
        if (firstOrdersLoadRef.current) {
          incoming.forEach((o) => knownOrderCodesRef.current.add(o.orderCode));
          firstOrdersLoadRef.current = false;
        } else {
          const brandNew = incoming.filter((o) => !knownOrderCodesRef.current.has(o.orderCode) && o.status !== 'cancelado');
          if (brandNew.length > 0) {
            brandNew.forEach((o) => knownOrderCodesRef.current.add(o.orderCode));
            if (speakerMode) {
              brandNew.forEach((ord, idx) => {
                setTimeout(() => announceNewOrder(ord), idx * 4200);
              });
            } else {
              playTone('chime', true);
            }
            const first = brandNew[0];
            const where = first.deliveryType === 'mesa' && first.tableNumber ? `Mesa ${first.tableNumber}` : first.customerName;
            flashOk(`🔔 ¡Nuevo pedido en vivo (${where})!`);
          }
        }
        setOrders(incoming);
        if (d.summary) setSalesSummary(d.summary);
        setLiveSyncTime(new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      } catch {}
    };
    pollOrders(true);
    const timer = setInterval(() => pollOrders(false), 4000);
    const onFocus = () => pollOrders(true);
    window.addEventListener('focus', onFocus);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [unlocked, savedPin, speakerMode]);

  useEffect(() => () => stopVoice(), []);

  const toggleSpeakerMode = () => {
    if (!isVoiceSupported()) {
      setErr('Tu navegador no soporta voz automática.');
      return;
    }
    const next = !speakerMode;
    setSpeakerMode(next);
    try { localStorage.setItem('bc_speaker_mode', next ? '1' : '0'); } catch {}
    if (next) {
      playTone('chime', true);
      speakText('Parlante en vivo activado. Escuchando pedidos en tiempo real.');
      flashOk('🔊 Parlante EN VIVO activado (pantalla siempre encendida)');
    } else {
      stopVoice();
      flashOk('Voz en vivo desactivada');
    }
  };

  const sendDailyClosingWhatsApp = () => {
    const payLines = Object.entries(salesSummary.byPayment || {}).map(([pm, amt]) => `• ${pm}: ${formatPEN(amt)}`);
    const topLines = (salesSummary.topDishes || []).map((d) => `• ${d.qty}x ${d.name}`);
    const lines = [
      `📊 *CIERRE DEL DÍA — CEVICHERÍA BEBÉ CANGREJO*`,
      `📅 Fecha: ${salesSummary.todayStr || new Date().toLocaleDateString('es-PE')}`,
      `💰 *Total confirmado hoy:* ${formatPEN(salesSummary.todaySales)}`,
      `🧾 *Pedidos confirmados:* ${salesSummary.todayCount}`,
      ...(salesSummary.pendingCount > 0 ? [`⏳ *Por confirmar pago:* ${salesSummary.pendingCount} (${formatPEN(salesSummary.pendingSales || 0)})`] : []),
      '',
      '💳 *Por método de pago:*',
      ...(payLines.length ? payLines : ['• Sin ventas hoy']),
      '',
      '🔥 *Platos más pedidos:*',
      ...(topLines.length ? topLines : ['• Sin platos hoy']),
    ];
    window.open(`https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
  };

  const copyKitchenTicket = (ord) => {
    const lines = [
      `🧾 COMANDA #${ord.orderCode}`,
      ord.deliveryType === 'mesa'
        ? `🪑 MESA ${ord.tableNumber}`
        : ord.deliveryType === 'pickup'
          ? `🏪 RECOJO: ${ord.customerName}`
          : `🛵 DELIVERY: ${ord.customerName} (${ord.address})`,
      ...ord.items.map((it) => `• ${it.qty}x ${it.name}${it.variantLabel ? ` (${it.variantLabel})` : ''}${it.spiceLabel ? ` · ${it.spiceLabel}` : ''}`),
      ord.notes ? `📝 NOTA: ${ord.notes}` : '',
      `💳 ${ord.paymentMethod} — ${formatPEN(ord.total)}`,
    ].filter(Boolean);
    navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
    playTone('chime', true);
    flashOk(`Comanda #${ord.orderCode} copiada para cocina`);
  };

  const updatePriceOverride = (dishId, rawVal) => {
    setSettings((prev) => {
      const nextMap = { ...(prev.priceOverrides || {}) };
      if (rawVal === '' || Number(rawVal) <= 0) {
        delete nextMap[dishId];
      } else {
        nextMap[dishId] = Number(rawVal);
      }
      return { ...prev, priceOverrides: nextMap };
    });
  };

  const handleUploadDishPhoto = (dishId, dishName, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const targetW = 640;
        const targetH = 480;
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        // Center-crop to 4:3
        const srcRatio = img.width / img.height;
        const dstRatio = targetW / targetH;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (srcRatio > dstRatio) {
          sw = img.height * dstRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / dstRatio;
          sy = (img.height - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        const compressed = canvas.toDataURL('image/jpeg', 0.78);
        const nextImages = { ...(settings.imageOverrides || {}), [dishId]: compressed };
        const nextSettings = { ...settings, imageOverrides: nextImages };
        setSettings(nextSettings);
        saveStoreSettings(nextSettings, `📷 Foto real de ${dishName} guardada en vivo`);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleUploadPaymentQr = (qrKey, label, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 600;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        const scale = Math.min((size - 24) / img.width, (size - 24) / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);
        const compressed = canvas.toDataURL('image/jpeg', 0.9);
        const nextImages = { ...(settings.imageOverrides || {}), [qrKey]: compressed };
        const nextSettings = { ...settings, imageOverrides: nextImages };
        setSettings(nextSettings);
        saveStoreSettings(nextSettings, `💜 ${label} guardado y visible en el carrito`);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleUploadStoryFlyer = (storyKey, storyLabel, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 900;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, targetW, targetH);
        let compressed = canvas.toDataURL('image/jpeg', 0.8);
        if (compressed.length > 300000) {
          compressed = canvas.toDataURL('image/jpeg', 0.65);
        }
        const nextImages = { ...(settings.imageOverrides || {}), [storyKey]: compressed };
        const nextSettings = { ...settings, imageOverrides: nextImages };
        setSettings(nextSettings);
        saveStoreSettings(nextSettings, `📲 Flyer de historia "${storyLabel}" actualizado en vivo`);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleNewProdPhoto = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const targetW = 640;
        const targetH = 480;
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        const srcRatio = img.width / img.height;
        const dstRatio = targetW / targetH;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (srcRatio > dstRatio) {
          sw = img.height * dstRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / dstRatio;
          sy = (img.height - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
        setNewProdImg(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleAddCustomItem = (e) => {
    e.preventDefault();
    const name = newProdName.trim();
    const price = Number(newProdPrice);
    const category = (newProdCat === '__otra__' ? newProdCustomCat.trim() : newProdCat).trim() || 'Extras';
    if (!name) {
      setErr('Escribe el nombre del plato o bebida.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0 || price >= 1000) {
      setErr('Ingresa un precio válido en soles (ej. 5 o 22).');
      return;
    }
    const slug = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'item';
    const id = `custom-${slug}-${Date.now().toString(36).slice(-4)}`;
    const newItem = {
      id,
      name,
      category,
      price: Math.round(price * 100) / 100,
      badge: newProdBadge.trim(),
      serves: '',
      description: newProdDesc.trim() || `${name} preparado al momento.`,
      image: category.toLowerCase() === 'bebidas' ? '/images/chicha-morada.jpg' : '/images/hero-ceviche.jpg',
      customizableSpice: Boolean(newProdSpice),
      isCustom: true,
    };
    const nextCustom = [...(settings.customItems || []), newItem];
    const nextImages = { ...(settings.imageOverrides || {}) };
    if (newProdImg) nextImages[id] = newProdImg;
    const nextSettings = { ...settings, customItems: nextCustom, imageOverrides: nextImages };
    setSettings(nextSettings);
    saveStoreSettings(nextSettings, `➕ "${name}" agregado a tu carta en vivo`);
    setNewProdName('');
    setNewProdPrice('');
    setNewProdCustomCat('');
    setNewProdDesc('');
    setNewProdBadge('');
    setNewProdImg('');
  };

  const handleDeleteCustomItem = (itemId, itemName) => {
    const nextCustom = (settings.customItems || []).filter((x) => x.id !== itemId);
    const nextImages = { ...(settings.imageOverrides || {}) };
    const nextPrices = { ...(settings.priceOverrides || {}) };
    const nextStock = { ...(settings.stockCounts || {}) };
    delete nextImages[itemId];
    delete nextPrices[itemId];
    delete nextStock[itemId];
    const nextSoldOut = (settings.soldOutIds || []).filter((x) => x !== itemId);
    const nextSettings = {
      ...settings,
      customItems: nextCustom,
      imageOverrides: nextImages,
      priceOverrides: nextPrices,
      stockCounts: nextStock,
      soldOutIds: nextSoldOut,
    };
    setSettings(nextSettings);
    saveStoreSettings(nextSettings, `🗑️ "${itemName}" eliminado de la carta`);
  };

  const resetDishPhoto = (dishId, dishName) => {
    const nextImages = { ...(settings.imageOverrides || {}) };
    delete nextImages[dishId];
    const nextSettings = { ...settings, imageOverrides: nextImages };
    setSettings(nextSettings);
    saveStoreSettings(nextSettings, `Foto original de ${dishName} restaurada`);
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

  const handleUnlockMaster = async (e) => {
    e.preventDefault();
    if (!masterInput.trim()) return;
    setBusy(true);
    setErr('');
    try {
      const res = await fetch('/api/sello/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: savedPin, action: 'verify_master', masterPass: masterInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Contraseña maestra incorrecta');
      setMasterUnlocked(true);
      setSavedMasterPass(masterInput);
      setMasterInput('');
      setShowMasterPrompt(false);
      playTone('vip', true);
      flashOk('🔓 Permiso Maestro desbloqueado. Ya puedes borrar pruebas y gestionar clientes.');
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteMember = async (cli) => {
    if (!masterUnlocked) {
      setShowMasterPrompt(true);
      setErr('🔒 Activa primero el Permiso Maestro arriba para borrar clientes.');
      return;
    }
    if (!window.confirm(`¿Borrar definitivamente a ${cli.name} (${cli.phone}) del Club VIP?`)) return;
    setBusy(true);
    try {
      const res = await fetch('/api/sello/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: savedPin, masterPass: savedMasterPass, action: 'delete', phone: cli.phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error borrando cliente');
      setMembers(data.members || []);
      if (selectedPhone === cli.phone) setSelectedPhone(null);
      playTone('remove', true);
      flashOk(`🗑️ Cliente ${cli.name} borrado del Club VIP`);
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
  };

  const handleResetTests = async (scope) => {
    if (!masterUnlocked) {
      setShowMasterPrompt(true);
      return;
    }
    const label = scope === 'orders' ? 'TODOS los pedidos de prueba' : scope === 'club' ? 'TODOS los clientes del Club VIP' : 'TODOS los pedidos y clientes VIP de prueba';
    if (!window.confirm(`⚠️ ¿Seguro que deseas borrar ${label}? Tus platos, fotos y flyers NO se tocan.`)) return;
    setBusy(true);
    try {
      const res = await fetch('/api/sello/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: savedPin, masterPass: savedMasterPass, action: 'reset_tests', scope }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error limpiando pruebas');
      playTone('chime', true);
      flashOk('✅ Datos de prueba formateados. Base de datos limpia para clientes reales.');
      await loadAll();
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setBusy(false);
    }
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
        flashOk(`${Number(ord.total || 0) >= 50 ? '+2 sellos aplicados' : '+1 sello aplicado'} al pedido #${ord.orderCode}`);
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

  // Store settings actions (supports instant auto-save!)
  const saveStoreSettings = async (overrideSettings = null, customMsg = null) => {
    const payload = overrideSettings || settings;
    setBusy(true);
    try {
      const res = await fetch('/api/store/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: savedPin, ...payload }),
      });
      const data = await res.json();
      if (res.ok && data.settings) {
        setSettings(data.settings);
        playTone('chime', true);
        flashOk(customMsg || 'Cambios guardados en vivo en toda la web');
      } else {
        setErr(data.error || 'No se pudo guardar.');
      }
    } catch {
      setErr('Error guardando configuración.');
    }
    setBusy(false);
  };

  const toggleSoldOut = (dishId, dishName = '') => {
    const exists = settings.soldOutIds.includes(dishId);
    const nextIds = exists ? settings.soldOutIds.filter((x) => x !== dishId) : [...settings.soldOutIds, dishId];
    const nextSettings = { ...settings, soldOutIds: nextIds };
    setSettings(nextSettings);
    playTone('click', true);
    saveStoreSettings(
      nextSettings,
      exists ? `${dishName || 'Plato'} vuelto a DISPONIBLE` : `${dishName || 'Plato'} marcado como AGOTADO hoy`
    );
  };

  const updateStockCount = (dishId, rawVal) => {
    const nextCounts = { ...(settings.stockCounts || {}) };
    if (rawVal === '' || rawVal === null || rawVal === undefined) {
      delete nextCounts[dishId];
    } else {
      const n = Math.max(0, Math.min(99, Math.trunc(Number(rawVal) || 0)));
      if (n === 0) delete nextCounts[dishId];
      else nextCounts[dishId] = n;
    }
    setSettings((prev) => ({ ...prev, stockCounts: nextCounts }));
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
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleSpeakerMode}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer transition-all ${
              speakerMode
                ? 'bg-[#E65127] text-white shadow-lg ring-2 ring-[#FCD34D]/60'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
          >
            {speakerMode ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {speakerMode ? '🔊 Voz en vivo: ON' : '🔇 Voz apagada'}
          </button>
          <button
            type="button"
            onClick={() => loadAll()}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-extrabold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} /> Actualizar
          </button>
        </div>
      </div>

      {/* Doble Verificación — Permiso Maestro */}
      <div className={`rounded-2xl p-3.5 sm:p-4 border transition-all ${
        masterUnlocked
          ? 'bg-[#F0FDF4] border-[#86EFAC]'
          : 'bg-[#F0F9FF] border-[#0284C7]/25'
      }`}>
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            {masterUnlocked ? (
              <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0" />
            ) : (
              <Lock className="w-4 h-4 text-[#0284C7] shrink-0" />
            )}
            <p className={`text-xs sm:text-sm font-black ${masterUnlocked ? 'text-[#166534]' : 'text-[#06203A]'}`}>
              {masterUnlocked
                ? 'Permiso Maestro activo · Edición y borrado de pruebas habilitados'
                : '¿Deseas borrar pruebas o autorizar cambios? Solicita permiso de administrador'}
            </p>
          </div>
          {!masterUnlocked ? (
            <button
              type="button"
              onClick={() => { setShowMasterPrompt((v) => !v); playTone('click', true); }}
              className="px-3.5 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
            >
              <Unlock className="w-3.5 h-3.5" /> Acceder con clave
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleResetTests('orders')}
                className="px-3 py-1.5 rounded-xl bg-white border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2] text-[11px] font-black cursor-pointer"
              >
                🧹 Borrar pedidos
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleResetTests('both')}
                className="px-3 py-1.5 rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[11px] font-black cursor-pointer shadow-sm"
              >
                🧹 Formatear todo (Pedidos + VIP)
              </button>
              <button
                type="button"
                onClick={() => { setMasterUnlocked(false); setSavedMasterPass(''); flashOk('🔒 Permiso Maestro bloqueado'); }}
                className="px-3 py-1.5 rounded-xl bg-[#06203A] text-white text-[11px] font-black cursor-pointer"
              >
                🔒 Bloquear
              </button>
            </div>
          )}
        </div>

        {showMasterPrompt && !masterUnlocked && (
          <form onSubmit={handleUnlockMaster} className="mt-3 pt-3 border-t border-[#0284C7]/15 flex flex-wrap gap-2">
            <input
              type="password"
              value={masterInput}
              onChange={(e) => setMasterInput(e.target.value)}
              placeholder="Ingresa la contraseña maestra..."
              autoFocus
              className="flex-1 min-w-[180px] h-10 px-3.5 rounded-xl bg-white border border-[#0284C7]/25 text-xs sm:text-sm font-bold text-[#06203A] focus:outline-none focus:border-[#0284C7]"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-4 h-10 rounded-xl bg-[#06203A] hover:bg-[#0284C7] text-white text-xs font-black cursor-pointer transition-colors"
            >
              Verificar permiso
            </button>
          </form>
        )}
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
              <p className="text-[11px] font-bold text-[#64748B]">Ventas confirmadas hoy</p>
              <p className="text-2xl font-black text-[#16A34A] tabular-nums">{formatPEN(salesSummary.todaySales)}</p>
              {salesSummary.pendingCount > 0 && (
                <p className="text-[10px] font-extrabold text-[#B45309] mt-0.5">
                  ⏳ {salesSummary.pendingCount} por confirmar ({formatPEN(salesSummary.pendingSales || 0)})
                </p>
              )}
            </div>
            <div className="bg-white rounded-2xl p-4 border border-[#0A2239]/10 shadow-sm">
              <p className="text-[11px] font-bold text-[#64748B]">Pedidos confirmados hoy</p>
              <p className="text-2xl font-black text-[#0A2239] tabular-nums">{salesSummary.todayCount}</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-[#0A2239]/10 shadow-sm col-span-2">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <p className="text-[11px] font-bold text-[#64748B] flex items-center gap-1"><TrendingUp className="w-3.5 h-3.5 text-[#E65127]" /> Caja por método hoy</p>
                <button
                  type="button"
                  onClick={sendDailyClosingWhatsApp}
                  className="px-2.5 py-1 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-[10px] font-black flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Share2 className="w-3 h-3" /> Cierre WA
                </button>
              </div>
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

          {/* Order Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {[
                { id: 'activos', label: `Activos (${orders.filter((o) => !['entregado', 'cancelado'].includes(o.status)).length})` },
                { id: 'entregado', label: `Entregados (${orders.filter((o) => o.status === 'entregado').length})` },
                { id: 'todos', label: `Todos (${orders.length})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setOrderFilter(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                    orderFilter === f.id
                      ? 'bg-[#E65127] text-white shadow-sm'
                      : 'bg-white text-[#0A2239] border border-[#0A2239]/15'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => { setKitchenMode((k) => !k); playTone('click', true); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all ${
                  kitchenMode
                    ? 'bg-[#0A2239] text-[#FCD34D] shadow-md ring-2 ring-[#FCD34D]/40'
                    : 'bg-[#FFF3E8] text-[#C2410C] border border-[#F59E0B]/30'
                }`}
              >
                <Flame className="w-3.5 h-3.5" /> {kitchenMode ? '✓ Modo Cocina ON' : 'Modo Cocina'}
              </button>
              <span className="text-[11px] font-bold text-[#64748B]">En vivo cada 4 s</span>
            </div>
          </div>

          {/* Orders Feed */}
          <div className="space-y-3">
            {(() => {
              const visibleOrders = orders.filter((o) => {
                if (orderFilter === 'activos') return !['entregado', 'cancelado'].includes(o.status);
                if (orderFilter === 'entregado') return o.status === 'entregado';
                return true;
              });
              if (kitchenMode) {
                const activeKds = orders.filter((o) => !['entregado', 'cancelado'].includes(o.status));
                if (!activeKds.length) {
                  return (
                    <div className="bg-[#0A2239] text-white rounded-3xl p-10 text-center">
                      <p className="font-black text-xl text-[#4ADE80] mb-1">✅ Cocina al día</p>
                      <p className="text-xs text-white/75">Sin comandas pendientes. Apenas entre un pedido sonará aquí.</p>
                    </div>
                  );
                }
                return (
                  <div className="grid md:grid-cols-2 gap-3.5">
                    {activeKds.map((ord) => {
                      const mins = Math.max(0, Math.round((Date.now() - new Date(ord.createdAt).getTime()) / 60000));
                      const nextStep =
                        ord.status === 'recibido'
                          ? { status: 'preparando', label: '🔥 Empezar a preparar', cls: 'bg-[#EA580C] hover:bg-[#C2410C]' }
                          : ord.status === 'preparando'
                            ? { status: 'en_camino', label: '🛵 Listo · En camino', cls: 'bg-[#1D4ED8] hover:bg-[#1E40AF]' }
                            : { status: 'entregado', label: '✅ Marcar Entregado', cls: 'bg-[#16A34A] hover:bg-[#15803D]' };
                      return (
                        <div key={ord.orderCode} className="bg-[#0A2239] text-white rounded-3xl p-4 sm:p-5 border-2 border-[#FCD34D]/35 shadow-xl flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/15">
                              <div>
                                <span className="font-black text-xl text-[#FCD34D]">#{ord.orderCode}</span>
                                <span className="ml-2 text-xs font-extrabold text-white/80">
                                  {ord.deliveryType === 'mesa' ? `🪑 MESA ${ord.tableNumber}` : ord.deliveryType === 'pickup' ? '🏪 RECOJO' : '🛵 DELIVERY'}
                                </span>
                              </div>
                              <span className={`px-2.5 py-1 rounded-full text-[11px] font-black ${mins >= 15 ? 'bg-[#DC2626] text-white' : 'bg-white/15 text-[#FCD34D]'}`}>
                                ⏱ {mins} min
                              </span>
                            </div>
                            <p className="text-xs font-bold text-white/80 mt-2">{ord.customerName} · {ord.paymentMethod} ({formatPEN(ord.total)}) {ord.scheduledSlot ? `· 📅 ${ord.scheduledSlot}` : ''}</p>
                            <div className="mt-3 space-y-2">
                              {ord.items.map((it, idx) => (
                                <div key={idx} className="p-2.5 rounded-2xl bg-white/10 border border-white/10">
                                  <p className="font-black text-base leading-snug">
                                    <span className="text-[#FCD34D]">{it.qty}×</span> {it.name}
                                  </p>
                                  {(it.variantLabel || it.spiceLabel || it.customNote) && (
                                    <p className="text-xs font-bold text-[#FDE68A] mt-0.5">
                                      {[it.variantLabel, it.spiceLabel, it.customNote].filter(Boolean).join(' · ')}
                                    </p>
                                  )}
                                </div>
                              ))}
                              {ord.notes && (
                                <p className="p-2.5 rounded-xl bg-[#FEF3C7] text-[#92400E] text-xs font-black">
                                  📝 NOTA: {ord.notes}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => updateOrderStatus(ord.orderCode, nextStep.status)}
                              className={`flex-1 py-3 rounded-2xl text-white font-black text-sm cursor-pointer shadow-lg transition-all ${nextStep.cls}`}
                            >
                              {nextStep.label}
                            </button>
                            {ord.customerPhone && (
                              <button
                                type="button"
                                onClick={() => openOrderWhatsApp(ord)}
                                title="Avisar por WhatsApp"
                                className="px-3.5 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white cursor-pointer"
                              >
                                <MessageCircle className="w-5 h-5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              }
              if (visibleOrders.length === 0) {
                return (
                  <div className="bg-white rounded-3xl p-8 text-center border border-[#0A2239]/10">
                    <p className="font-black text-base text-[#0A2239] mb-1">No hay pedidos en esta vista</p>
                    <p className="text-xs text-[#64748B]">Apenas entre un pedido nuevo aparecerá aquí y sonará automáticamente.</p>
                  </div>
                );
              }
              return visibleOrders.map((ord) => {
                const st = STATUS_META[ord.status] || STATUS_META.recibido;
                return (
                  <div key={ord.orderCode} className="bg-white rounded-3xl p-4 sm:p-5 border border-[#0A2239]/10 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black text-base text-[#0A2239]">#{ord.orderCode}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${st.color}`}>{st.label}</span>
                          {ord.scheduledSlot && <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#EDE9FE] text-[#6D28D9]">📅 {ord.scheduledSlot}</span>}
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
                          <span className="font-black tabular-nums whitespace-nowrap shrink-0">{formatPEN(it.price * it.qty)}</span>
                        </div>
                      ))}
                      {ord.notes && <p className="text-[11px] text-[#B45309] font-bold pt-1">📝 {ord.notes}</p>}
                    </div>

                    {/* 1-Tap Status & Action Buttons */}
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(ord.orderCode, 'preparando')}
                        className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1 cursor-pointer transition-all ${
                          ord.status === 'preparando'
                            ? 'bg-[#EA580C] text-white shadow-md ring-2 ring-[#EA580C]/30'
                            : 'bg-[#FFEDD5] hover:bg-[#FED7AA] text-[#C2410C]'
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5" /> {ord.status === 'preparando' ? '✓ En cocina' : 'En cocina'}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(ord.orderCode, 'en_camino')}
                        className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1 cursor-pointer transition-all ${
                          ord.status === 'en_camino'
                            ? 'bg-[#1D4ED8] text-white shadow-md ring-2 ring-[#1D4ED8]/30'
                            : 'bg-[#DBEAFE] hover:bg-[#BFDBFE] text-[#1D4ED8]'
                        }`}
                      >
                        <Bike className="w-3.5 h-3.5" /> {ord.status === 'en_camino' ? '✓ En camino' : 'En camino'}
                      </button>
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(ord.orderCode, 'entregado')}
                        className={`px-3 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1 cursor-pointer transition-all ${
                          ord.status === 'entregado'
                            ? 'bg-[#15803D] text-white shadow-md ring-2 ring-[#15803D]/30'
                            : 'bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#15803D]'
                        }`}
                      >
                        <PackageCheck className="w-3.5 h-3.5" /> {ord.status === 'entregado' ? '✓ Entregado' : 'Entregado'}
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
                          ⭐ {ord.total >= 50 ? '+2 Sellos' : '+1 Sello'}
                        </button>
                      ) : (
                        <span className="px-3 py-2 rounded-xl bg-[#F0FDF4] text-[#16A34A] text-xs font-extrabold">✓ Sellado</span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          announceOrderReady(ord);
                          flashOk(`📣 Anunciando pedido #${ord.orderCode} por parlante`);
                        }}
                        className="px-3 py-2 rounded-xl bg-[#F3E8FF] hover:bg-[#E9D5FF] text-[#7E22CE] text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                      >
                        <Megaphone className="w-3.5 h-3.5" /> Anunciar listo
                      </button>
                      <button
                        type="button"
                        onClick={() => setTicketOrder(ord)}
                        className="px-3 py-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0A2239] text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" /> Ticket
                      </button>
                      {ord.status !== 'cancelado' && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`¿Anular el pedido #${ord.orderCode}? Se descontará de la Caja del Día.`)) {
                              updateOrderStatus(ord.orderCode, 'cancelado');
                            }
                          }}
                          className="px-2.5 py-2 rounded-xl bg-[#FEE2E2] hover:bg-[#FECACA] text-[#B91C1C] text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" /> Anular
                        </button>
                      )}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )}

      {/* TAB 2: CLUB VIP & RADAR */}
      {activeTab === 'club' && (
        <div className="space-y-5">
          {/* VIP Radar (4-6 stamps — 1 tap WhatsApp reactivation) */}
          {vipRadar.length > 0 && (
            <div className="bg-gradient-to-r from-[#FFF7ED] to-[#FEF3C7] rounded-3xl p-4 sm:p-5 border border-[#F59E0B]/40 space-y-3">
              <p className="text-xs font-black uppercase text-[#B45309]">🔥 Radar VIP: A un paso de la Ruleta VIP (4–6 sellos)</p>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {vipRadar.map((m) => {
                  const missing = MAX_STAMPS - Number(m.stamps);
                  const waNum = m.phone.length === 9 ? `51${m.phone}` : m.phone;
                  const msg = `¡Hola ${m.name}! 🦀🎡 En Cevichería Bebé Cangrejo te falta(n) solo ${missing} sello(s) para girar tu Ruleta VIP y ganar platos gratis, Delivery GRATIS 1 mes o vales de hasta S/ 100. ¡Te esperamos este finde!`;
                  return (
                    <div key={m.phone} className="bg-white rounded-2xl p-3 flex items-center justify-between gap-2 border border-[#F59E0B]/30">
                      <div className="min-w-0">
                        <p className="font-black text-sm text-[#0A2239] truncate">{m.name}</p>
                        <p className="text-xs text-[#B45309] font-bold">{m.stamps}/7 sellos · Falta {missing}</p>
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

          {/* Dormant Customers Radar (+14 days inactive) */}
          {(() => {
            const cutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;
            const dormant = members.filter((m) => m.updated_at && new Date(m.updated_at).getTime() < cutoff).slice(0, 8);
            if (!dormant.length) return null;
            return (
              <div className="bg-gradient-to-r from-[#EFF6FF] to-[#E0F2FE] rounded-3xl p-4 sm:p-5 border border-[#38BDF8]/40 space-y-3">
                <p className="text-xs font-black uppercase text-[#0369A1]">💤 Caseros por reactivar (+14 días sin pedir)</p>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {dormant.map((m) => {
                    const daysAgo = Math.max(14, Math.floor((Date.now() - new Date(m.updated_at).getTime()) / 86400000));
                    const waNum = m.phone.length === 9 ? `51${m.phone}` : m.phone;
                    const msg = `¡Hola ${m.name}! 🦀🍋 Te extrañamos en Cevichería Bebé Cangrejo. Tienes ${m.stamps}/7 sellos en tu tarjeta VIP y este fin de semana tenemos ceviches fresquitos, Dúos y Tríos con Chicha GRATIS. ¿Te separamos tu pedido?`;
                    return (
                      <div key={m.phone} className="bg-white rounded-2xl p-3 flex items-center justify-between gap-2 border border-[#38BDF8]/30">
                        <div className="min-w-0">
                          <p className="font-black text-sm text-[#0A2239] truncate">{m.name}</p>
                          <p className="text-xs text-[#0369A1] font-bold">Hace {daysAgo} días · {m.stamps}/7 sellos</p>
                        </div>
                        <a
                          href={`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-extrabold flex items-center gap-1 shrink-0"
                        >
                          <MessageCircle className="w-3.5 h-3.5" /> Reactivar
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* Top Customers Ranking from Neon */}
          {salesSummary.topCustomers?.length > 0 && (
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#0A2239]/10 shadow-sm space-y-3">
              <p className="text-xs font-black uppercase text-[#0A2239]">👑 Top Clientes (Los que más consumen)</p>
              <div className="grid sm:grid-cols-2 gap-2">
                {salesSummary.topCustomers.slice(0, 6).map((c, idx) => {
                  const waNum = c.phone ? (c.phone.length === 9 ? `51${c.phone}` : c.phone) : '';
                  const msg = `¡Hola ${c.name}! 🦀👑 Gracias por ser uno de nuestros clientes top en Cevichería Bebé Cangrejo. ¡Te esperamos pronto con ceviche fresquito!`;
                  return (
                    <div key={`${c.name}-${idx}`} className="p-3 rounded-2xl bg-[#FFFBF5] border border-[#0A2239]/10 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-black text-xs text-[#0A2239] truncate">#{idx + 1} {c.name}</p>
                        <p className="text-[11px] font-bold text-[#64748B]">
                          {c.ordersCount} pedido(s) · <span className="text-[#16A34A]">{formatPEN(c.totalSpent)}</span>
                        </p>
                      </div>
                      {waNum && (
                        <a
                          href={`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 rounded-xl bg-[#0A2239] hover:bg-[#16A34A] text-white text-[10px] font-extrabold shrink-0"
                        >
                          🎁 Saludar WA
                        </a>
                      )}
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
                          {cli.last_prize && <p className="text-[11px] font-black text-[#16A34A] mt-0.5">🎁 Ruleta: {cli.last_prize}</p>}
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
                        {masterUnlocked && (
                          <button
                            type="button"
                            onClick={() => handleDeleteMember(cli)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA] text-xs font-black flex items-center gap-1 cursor-pointer ml-auto"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Borrar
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
                  <div className="grid grid-cols-7 gap-1.5">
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
                  onClick={() => {
                    const next = { ...settings, isClosedManual: !settings.isClosedManual };
                    setSettings(next);
                    saveStoreSettings(next, next.isClosedManual ? 'Local marcado como CERRADO HOY en vivo' : 'Local vuelto a ABIERTO en vivo');
                  }}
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
                  onClick={() => {
                    const next = { ...settings, promoBannerActive: !settings.promoBannerActive };
                    setSettings(next);
                    saveStoreSettings(next, next.promoBannerActive ? '🔥 Banner Promo Relámpago ACTIVADO en vivo' : 'Banner Promo Relámpago apagado');
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-black cursor-pointer ${settings.promoBannerActive ? 'bg-[#F59E0B] text-[#06182B]' : 'bg-[#E2E8F0] text-[#64748B]'}`}
                >
                  {settings.promoBannerActive ? 'ACTIVO' : 'APAGADO'}
                </button>
              </div>
              <input
                value={settings.promoBannerText}
                onChange={(e) => setSettings((p) => ({ ...p, promoBannerText: e.target.value }))}
                placeholder="Ej: ¡Solo por 2 horas: Leche de Tigre a S/ 10!"
                className="w-full h-10 px-3 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-xs font-bold"
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-black uppercase text-[#64748B] mr-1">⏱️ Reloj:</span>
                {[
                  { label: 'Sin reloj', hrs: 0 },
                  { label: '+1 hora', hrs: 1 },
                  { label: '+2 horas', hrs: 2 },
                  { label: '+4 horas', hrs: 4 },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      const iso = opt.hrs > 0 ? new Date(Date.now() + opt.hrs * 3600000).toISOString() : '';
                      const next = { ...settings, promoBannerActive: opt.hrs > 0 ? true : settings.promoBannerActive, promoEndsAt: iso };
                      setSettings(next);
                      saveStoreSettings(next, opt.hrs > 0 ? `⏱️ Promo Relámpago activada por ${opt.hrs}h` : 'Reloj de promo quitado');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#FFF3E8] hover:bg-[#F59E0B] hover:text-[#06182B] text-[#B45309] text-[10px] font-black cursor-pointer transition-colors"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Live Yape / Plin QR Uploader */}
          <div className="bg-white rounded-3xl p-5 border border-[#C084FC]/40 shadow-sm space-y-3">
            <div>
              <h2 className="font-black text-base text-[#0A2239] flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-[#7E22CE]" /> QR de Yape y Plin en vivo (Carrito y Seguimiento)
              </h2>
              <p className="text-xs text-[#64748B]">Sube la captura de tu QR real de Yape (y Plin si usas): aparecerá al instante para que tus clientes paguen en segundos.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { key: 'yape_qr', label: 'QR de Yape', badge: '💜 Más usado en Perú', btnCls: 'bg-[#7E22CE] hover:bg-[#6B21A8]' },
                { key: 'plin_qr', label: 'QR de Plin (opcional)', badge: '🩵 Alternativo', btnCls: 'bg-[#0F766E] hover:bg-[#115E59]' },
              ].map((q) => {
                const src = settings.imageOverrides?.[q.key];
                return (
                  <div key={q.key} className="p-3.5 rounded-2xl bg-[#FFFBF5] border border-[#0A2239]/10 flex items-center gap-3.5">
                    {src ? (
                      <img src={src} alt={q.label} className="w-20 h-20 rounded-xl object-contain bg-white border border-[#0A2239]/15 p-1 shrink-0" />
                    ) : (
                      <div className="w-20 h-20 rounded-xl bg-[#F1F5F9] border border-dashed border-[#94A3B8] flex flex-col items-center justify-center text-[#64748B] shrink-0">
                        <QrCode className="w-6 h-6 mb-0.5 opacity-60" />
                        <span className="text-[9px] font-bold">Sin QR</span>
                      </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-2">
                      <div>
                        <p className="font-black text-xs text-[#0A2239]">{q.label}</p>
                        <p className="text-[10px] font-bold text-[#64748B]">{q.badge}</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <label className={`px-3 py-1.5 rounded-xl text-white text-[11px] font-black flex items-center gap-1 cursor-pointer ${q.btnCls}`}>
                          <Camera className="w-3.5 h-3.5" /> {src ? 'Cambiar QR' : 'Subir QR'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleUploadPaymentQr(q.key, q.label, f);
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {src && (
                          <button
                            type="button"
                            onClick={() => resetDishPhoto(q.key, q.label)}
                            className="px-2.5 py-1.5 rounded-xl bg-[#FEE2E2] text-[#B91C1C] text-[11px] font-bold cursor-pointer"
                          >
                            Quitar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Story Flyers Uploader */}
          <div className="bg-white rounded-3xl p-5 border border-[#F59E0B]/40 shadow-sm space-y-3">
            <div>
              <h2 className="font-black text-base text-[#0A2239] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#E65127]" /> Flyers de Historias en vivo (Inicio)
              </h2>
              <p className="text-xs text-[#64748B]">Sube un flyer nuevo desde tu celular para actualizar cualquier historia al instante sin tocar código.</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {STORY_FLYER_SLOTS.map((st) => {
                const customSrc = settings.imageOverrides?.[st.key];
                const previewSrc = customSrc || st.defaultImg;
                return (
                  <div key={st.key} className="p-2.5 rounded-2xl bg-[#FFFBF5] border border-[#0A2239]/10 flex flex-col gap-2">
                    <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-[#06182B] border border-[#0A2239]/15">
                      <img src={previewSrc} alt={st.label} className="w-full h-full object-cover" />
                      {customSrc && (
                        <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-[#E65127] text-white text-[9px] font-black shadow">
                          EN VIVO
                        </span>
                      )}
                    </div>
                    <p className="font-black text-xs text-[#0A2239] truncate text-center">{st.label}</p>
                    <div className="flex flex-col gap-1">
                      <label className="w-full py-1.5 px-2 rounded-xl bg-[#0A2239] hover:bg-[#13385C] text-white text-[10px] font-black flex items-center justify-center gap-1 cursor-pointer">
                        <Camera className="w-3 h-3" /> {customSrc ? 'Cambiar' : 'Subir flyer'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadStoryFlyer(st.key, st.label, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {customSrc && (
                        <button
                          type="button"
                          onClick={() => resetDishPhoto(st.key, `Historia ${st.label}`)}
                          className="w-full py-1 px-2 rounded-xl bg-[#FEE2E2] text-[#B91C1C] text-[10px] font-bold cursor-pointer"
                        >
                          Restaurar
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Add New Dish / Drink / Category Form */}
          <form onSubmit={handleAddCustomItem} className="bg-white rounded-3xl p-5 border border-[#10B981]/40 shadow-sm space-y-3.5">
            <div>
              <h2 className="font-black text-base text-[#0A2239] flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#10B981]" /> Agregar nuevo plato, bebida o categoría
              </h2>
              <p className="text-xs text-[#64748B]">Crea gaseosas, cervezas, maracuyá, platos nuevos o secciones nuevas directo desde tu celular.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input
                type="text"
                value={newProdName}
                onChange={(e) => setNewProdName(e.target.value)}
                placeholder="Nombre (ej. Inca Kola 500 ml)"
                maxLength={60}
                className="h-10 px-3 rounded-xl border border-[#0A2239]/20 bg-[#FFFBF5] text-xs font-bold text-[#0A2239]"
              />
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="999"
                value={newProdPrice}
                onChange={(e) => setNewProdPrice(e.target.value)}
                placeholder="Precio S/ (ej. 4)"
                className="h-10 px-3 rounded-xl border border-[#0A2239]/20 bg-[#FFFBF5] text-xs font-bold text-[#0A2239]"
              />
              <select
                value={newProdCat}
                onChange={(e) => {
                  const val = e.target.value;
                  setNewProdCat(val);
                  if (['Bebidas', 'Tragos', 'Postres', 'Extras'].includes(val)) setNewProdSpice(false);
                }}
                className="h-10 px-3 rounded-xl border border-[#0A2239]/20 bg-[#FFFBF5] text-xs font-bold text-[#0A2239]"
              >
                <option value="Bebidas">🥤 Bebidas</option>
                <option value="Ceviches">🐟 Ceviches</option>
                <option value="Calientes">🔥 Calientes</option>
                <option value="Promos">🎁 Promos</option>
                <option value="Extras">🍟 Extras / Guarniciones</option>
                <option value="Tragos">🍺 Cervezas / Tragos</option>
                <option value="Postres">🍮 Postres</option>
                <option value="__otra__">✏️ Otra categoría nueva...</option>
              </select>
              <input
                type="text"
                value={newProdBadge}
                onChange={(e) => setNewProdBadge(e.target.value)}
                placeholder="Etiqueta opcional (ej. Helada)"
                maxLength={28}
                className="h-10 px-3 rounded-xl border border-[#0A2239]/20 bg-[#FFFBF5] text-xs font-bold text-[#0A2239]"
              />
            </div>
            {newProdCat === '__otra__' && (
              <input
                type="text"
                value={newProdCustomCat}
                onChange={(e) => setNewProdCustomCat(e.target.value)}
                placeholder="Escribe el nombre de la nueva categoría (ej. Jaleas, Sudados, Desayunos)"
                maxLength={30}
                className="w-full h-10 px-3 rounded-xl border border-[#10B981]/50 bg-[#ECFDF5] text-xs font-bold text-[#0A2239]"
              />
            )}
            <div className="grid sm:grid-cols-3 gap-2.5 items-center">
              <input
                type="text"
                value={newProdDesc}
                onChange={(e) => setNewProdDesc(e.target.value)}
                placeholder="Descripción corta (ej. Botella personal bien helada)"
                maxLength={180}
                className="sm:col-span-2 h-10 px-3 rounded-xl border border-[#0A2239]/20 bg-[#FFFBF5] text-xs font-medium text-[#0A2239]"
              />
              <label className="flex items-center gap-2 text-xs font-bold text-[#0A2239] cursor-pointer px-1">
                <input
                  type="checkbox"
                  checked={newProdSpice}
                  onChange={(e) => setNewProdSpice(e.target.checked)}
                  className="w-4 h-4 accent-[#E65127]"
                />
                Lleva selector de picante
              </label>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <div className="flex items-center gap-2.5">
                {newProdImg && (
                  <img src={newProdImg} alt="Vista previa" className="w-11 h-11 rounded-xl object-cover border border-[#0A2239]/15" />
                )}
                <label className="px-3.5 py-2 rounded-xl bg-[#FFFBF5] hover:bg-[#FFF3E8] border border-[#0A2239]/20 text-[#0A2239] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
                  <Camera className="w-3.5 h-3.5 text-[#E65127]" />
                  {newProdImg ? 'Cambiar foto' : 'Subir foto (opcional)'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleNewProdPhoto(f);
                      e.target.value = '';
                    }}
                  />
                </label>
                {newProdImg && (
                  <button type="button" onClick={() => setNewProdImg('')} className="text-[11px] font-bold text-[#B91C1C] cursor-pointer">
                    Quitar foto
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-2xl bg-[#10B981] hover:bg-[#059669] text-white font-black text-xs shadow flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Agregar a la carta en vivo
              </button>
            </div>
          </form>

          <div className="bg-white rounded-3xl p-5 border border-[#0A2239]/10 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-black text-base text-[#0A2239]">Disponibilidad de Platos (Agotado hoy)</h2>
                <p className="text-xs text-[#64748B]">Toca cualquier plato: se guarda al instante en tu carta en vivo</p>
              </div>
              <button
                type="button"
                onClick={() => saveStoreSettings()}
                disabled={busy}
                className="px-5 py-2.5 rounded-2xl bg-[#E65127] hover:bg-[#cf451f] text-white font-black text-xs shadow cursor-pointer"
              >
                {busy ? 'Guardando...' : 'Guardar cambios en vivo'}
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {[...(settings.customItems || []), ...ALL_CATALOG].map((item) => {
                const out = settings.soldOutIds.includes(item.id);
                const livePrice = settings.priceOverrides?.[item.id] ?? item.price;
                const liveImg = settings.imageOverrides?.[item.id] || item.image;
                const hasCustomImg = Boolean(settings.imageOverrides?.[item.id]);
                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-2xl border space-y-2 transition-all ${out ? 'bg-[#FEF2F2] border-[#FECACA]' : 'bg-[#FFFBF5] border-[#0A2239]/10'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <img src={liveImg} alt={item.name} className={`w-12 h-12 rounded-xl object-cover shrink-0 border border-[#0A2239]/10 ${out ? 'grayscale opacity-60' : ''}`} />
                        <div className="min-w-0 flex-1">
                          <p className="font-extrabold text-xs text-[#0A2239] truncate">{item.name} {item.isCustom && <span className="ml-1 px-1.5 py-0.5 rounded bg-[#DCFCE7] text-[#15803D] text-[9px] font-black">{item.category}</span>}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <span className="text-[11px] font-black text-[#64748B]">S/</span>
                            <input
                              type="number"
                              step="0.5"
                              min="1"
                              value={livePrice}
                              onChange={(e) => updatePriceOverride(item.id, e.target.value)}
                              aria-label={`Precio de ${item.name}`}
                              className="w-16 h-6 px-1.5 rounded-lg border border-[#0A2239]/20 bg-white text-xs font-black text-[#0A2239] tabular-nums"
                            />
                            <span className="text-[10px] font-extrabold text-[#64748B] ml-1">Stock:</span>
                            <input
                              type="number"
                              min="0"
                              max="99"
                              placeholder="∞"
                              value={settings.stockCounts?.[item.id] ?? ''}
                              onChange={(e) => updateStockCount(item.id, e.target.value)}
                              aria-label={`Porciones restantes de ${item.name}`}
                              className="w-12 h-6 px-1.5 rounded-lg border border-[#0A2239]/20 bg-white text-xs font-black text-[#E65127] tabular-nums text-center"
                            />
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSoldOut(item.id, item.name)}
                        className={`px-2.5 py-1.5 rounded-full text-[10px] font-black shrink-0 cursor-pointer ${out ? 'bg-[#DC2626] text-white' : 'bg-[#DCFCE7] text-[#15803D]'}`}
                      >
                        {out ? 'AGOTADO' : 'DISPONIBLE'}
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 pt-1 border-t border-[#0A2239]/10">
                      <label className="flex-1 py-1.5 px-2.5 rounded-xl bg-white hover:bg-[#FFF3E8] border border-[#0A2239]/15 text-[#0A2239] text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
                        <Camera className="w-3.5 h-3.5 text-[#E65127]" />
                        {hasCustomImg ? 'Cambiar foto real' : 'Subir foto real'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadDishPhoto(item.id, item.name, f);
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {hasCustomImg && (
                        <button
                          type="button"
                          onClick={() => resetDishPhoto(item.id, item.name)}
                          title="Restaurar foto original"
                          className="p-1.5 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#64748B] cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {item.isCustom && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomItem(item.id, item.name)}
                          title="Eliminar plato/bebida de la carta"
                          className="p-1.5 rounded-xl bg-[#FEE2E2] hover:bg-[#FECACA] text-[#B91C1C] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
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
                      <p className="text-[11px] text-[#64748B]">
                        Mín: {formatPEN(c.minOrder)} · Usados: {c.usedCount}/{c.maxUses} · <strong className="text-[#0284C7]">Quedan {Math.max(0, c.maxUses - c.usedCount)}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap justify-end">
                      <button type="button" onClick={() => handleCouponAction(c.id, 'add_uses')} className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[#E0F2FE] text-[#0369A1] hover:bg-[#BAE6FD] cursor-pointer">
                        +100 cupos
                      </button>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                <div key={num} className="p-3 rounded-2xl bg-[#FFFBF5] border border-[#0A2239]/10 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-black text-sm text-[#0A2239] whitespace-nowrap">Mesa {num}</p>
                    <p className="text-[11px] font-bold text-[#64748B] whitespace-nowrap">/?mesa={num}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setQrMesaModal(num)}
                      className="px-2.5 py-1.5 rounded-xl bg-[#FFF3E8] hover:bg-[#FFE4CE] text-[#E65127] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <QrCode className="w-3.5 h-3.5" /> Ver QR
                    </button>
                    <button
                      type="button"
                      onClick={() => copyMesaLink(num)}
                      className="px-2.5 py-1.5 rounded-xl bg-[#0A2239] hover:bg-[#E65127] text-white text-[11px] font-extrabold flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      {copiedMesa === num ? <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedMesa === num ? 'Listo' : 'Copiar'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* Kitchen Ticket / Comanda Modal */}
      {ticketOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print-ticket-overlay">
          <div className="absolute inset-0 bg-[#06182B]/75 backdrop-blur-sm no-print" onClick={() => setTicketOrder(null)} />
          <div className="relative w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-[#0A2239]/15 space-y-4 animate-pop-in print-ticket-card">
            <button
              type="button"
              onClick={() => setTicketOrder(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-[#F1F5F9] text-[#0A2239] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="text-center border-b border-dashed border-[#0A2239]/25 pb-3">
              <p className="text-[10px] font-black uppercase tracking-widest text-[#E65127]">COMANDA DE COCINA</p>
              <h3 className="text-xl font-black text-[#0A2239]">Cevichería Bebé Cangrejo</h3>
              <p className="text-sm font-black text-[#0A2239] mt-1">Pedido #{ticketOrder.orderCode}</p>
              <p className="text-[11px] font-bold text-[#64748B]">
                {new Date(ticketOrder.createdAt).toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            <div className="text-xs space-y-1 border-b border-dashed border-[#0A2239]/25 pb-3">
              <p><strong>Cliente:</strong> {ticketOrder.customerName} {ticketOrder.customerPhone ? `(${ticketOrder.customerPhone})` : ''}</p>
              <p>
                <strong>Entrega:</strong>{' '}
                {ticketOrder.deliveryType === 'mesa'
                  ? `MESA ${ticketOrder.tableNumber}`
                  : ticketOrder.deliveryType === 'pickup'
                    ? 'Recojo en tienda'
                    : `Delivery: ${ticketOrder.address}${ticketOrder.reference ? ` (${ticketOrder.reference})` : ''}`}
              </p>
              <p><strong>Pago:</strong> {ticketOrder.paymentMethod}</p>
            </div>
            <div className="space-y-1.5 text-xs border-b border-dashed border-[#0A2239]/25 pb-3">
              {ticketOrder.items.map((it, i) => (
                <div key={i} className="flex justify-between gap-2">
                  <span className="font-extrabold text-[#0A2239]">
                    {it.qty}× {it.name} {it.variantLabel ? `(${it.variantLabel})` : ''} {it.spiceLabel ? `· ${it.spiceLabel}` : ''}
                  </span>
                  <span className="font-black whitespace-nowrap shrink-0">{formatPEN(it.price * it.qty)}</span>
                </div>
              ))}
              {ticketOrder.notes && (
                <p className="mt-2 p-2 rounded-xl bg-[#FEF3C7] text-[#B45309] font-extrabold text-[11px]">
                  📝 {ticketOrder.notes}
                </p>
              )}
            </div>
            <div className="flex justify-between items-center text-base font-black text-[#0A2239]">
              <span>TOTAL</span>
              <span className="text-[#E65127]">{formatPEN(ticketOrder.total)}</span>
            </div>
            <div className="space-y-2 no-print">
              <button
                type="button"
                onClick={async () => {
                  const r = await shareOrDownloadOrderReceipt(ticketOrder);
                  if (r === 'shared') flashOk(`🧾 Nota #${ticketOrder.orderCode} lista para enviar`);
                  else if (r === 'downloaded') flashOk(`🧾 Nota #${ticketOrder.orderCode} guardada en imagen`);
                }}
                className="w-full py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Share2 className="w-3.5 h-3.5" /> Enviar Nota en Imagen (WA)
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => copyKitchenTicket(ticketOrder)}
                  className="flex-1 py-2.5 rounded-xl bg-[#0A2239] hover:bg-[#E65127] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" /> Copiar Cocina
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 rounded-xl bg-[#E65127] hover:bg-[#cf451f] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Imprimir / PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scannable QR Modal for Tables */}
      {qrMesaModal && (() => {
        const origin = typeof window !== 'undefined' ? window.location.origin : 'https://bebecangrejo-web.vercel.app';
        const mesaUrl = `${origin}/?mesa=${qrMesaModal}`;
        const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=12&color=0A2239&bgcolor=FFFFFF&data=${encodeURIComponent(mesaUrl)}`;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-[#06182B]/75 backdrop-blur-sm" onClick={() => setQrMesaModal(null)} />
            <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-[#0A2239]/15 text-center space-y-4 animate-pop-in">
              <button
                type="button"
                onClick={() => setQrMesaModal(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-[#F1F5F9] text-[#0A2239] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <div>
                <p className="text-[11px] font-black uppercase tracking-wider text-[#E65127]">Cevichería Bebé Cangrejo</p>
                <h3 className="text-2xl font-black text-[#0A2239]">QR — Mesa {qrMesaModal}</h3>
                <p className="text-xs text-[#64748B] mt-1">Imprímelo o guárdalo para pegar en tu mesa</p>
              </div>
              <div className="inline-block p-3 rounded-2xl bg-[#FFFBF5] border-2 border-[#0A2239]/15">
                <img src={qrImgUrl} alt={`QR Mesa ${qrMesaModal}`} className="w-56 h-56 mx-auto rounded-xl" />
              </div>
              <p className="text-[11px] font-bold text-[#64748B] break-all">{mesaUrl}</p>
              <div className="flex gap-2">
                <a
                  href={qrImgUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 rounded-xl bg-[#E65127] hover:bg-[#cf451f] text-white text-xs font-black flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Abrir / Guardar QR
                </a>
                <button
                  type="button"
                  onClick={() => copyMesaLink(qrMesaModal)}
                  className="px-4 py-2.5 rounded-xl bg-[#0A2239] text-white text-xs font-black cursor-pointer"
                >
                  {copiedMesa === qrMesaModal ? '¡Copiado!' : 'Copiar'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
