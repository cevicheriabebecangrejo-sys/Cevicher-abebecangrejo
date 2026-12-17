'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { ALL_CATALOG, RESTAURANT, formatPEN } from '../data/restaurant';
import { playTone, getTomorrowLimaISO } from '../utils/sounds';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [selectedVariants, setSelectedVariants] = useState(() => {
    const init = {};
    ALL_CATALOG.forEach((it) => { if (it.variants?.length) init[it.id] = it.variants[0].id; });
    return init;
  });
  const [customer, setCustomer] = useState({
    name: '',
    deliveryType: 'delivery',
    address: '',
    reference: '',
    gpsUrl: '',
    payment: 'Yape',
    notes: '',
    causaDate: getTomorrowLimaISO(),
    rememberInfo: true,
  });
  const [orderHistory, setOrderHistory] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isInstallOpen, setIsInstallOpen] = useState(false);
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [quickViewItem, setQuickViewItem] = useState(null);
  const [lightboxItem, setLightboxItem] = useState(null);
  const [toast, setToast] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);

  useEffect(() => {
    try {
      const c = localStorage.getItem('bc_next_cart');
      if (c) setCart(JSON.parse(c));
      const f = localStorage.getItem('bc_next_favs');
      if (f) setFavorites(JSON.parse(f));
      const u = localStorage.getItem('bc_next_customer');
      if (u) setCustomer((prev) => ({ ...prev, ...JSON.parse(u) }));
      const h = localStorage.getItem('bc_next_history');
      if (h) setOrderHistory(JSON.parse(h));
      const s = localStorage.getItem('bc_next_sound');
      if (s !== null) setSoundEnabled(JSON.parse(s));
    } catch {}
    setHydrated(true);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const onBip = (e) => { e.preventDefault(); setDeferredInstallPrompt(e); };
    window.addEventListener('beforeinstallprompt', onBip);
    const triggerInstallApp = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try { await deferredInstallPrompt.userChoice; } catch {}
      setDeferredInstallPrompt(null);
    } else {
      setIsInstallOpen(true);
    }
  };

  return () => window.removeEventListener('beforeinstallprompt', onBip);
  }, []);

  useEffect(() => { if (hydrated) try { localStorage.setItem('bc_next_cart', JSON.stringify(cart)); } catch {} }, [cart, hydrated]);
  useEffect(() => { if (hydrated) try { localStorage.setItem('bc_next_favs', JSON.stringify(favorites)); } catch {} }, [favorites, hydrated]);
  useEffect(() => { if (hydrated && customer.rememberInfo) try { localStorage.setItem('bc_next_customer', JSON.stringify(customer)); } catch {} }, [customer, hydrated]);
  useEffect(() => { if (hydrated) try { localStorage.setItem('bc_next_history', JSON.stringify(orderHistory)); } catch {} }, [orderHistory, hydrated]);
  useEffect(() => { if (hydrated) try { localStorage.setItem('bc_next_sound', JSON.stringify(soundEnabled)); } catch {} }, [soundEnabled, hydrated]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2400);
  }, []);

  const toggleFavorite = (id) => {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      playTone(exists ? 'remove' : 'fav', soundEnabled);
      showToast(exists ? 'Quitado de favoritos' : '❤️ Guardado en favoritos');
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const getCartKey = (item, vId, spice = '') => {
    const parts = [item.id];
    if (vId) parts.push(vId);
    if (spice) parts.push(spice);
    return parts.join('__');
  };

  const getItemDetails = (item, vId) => {
    if (item.variants?.length) {
      const ch = item.variants.find((v) => v.id === vId) || item.variants[0];
      return { variantId: ch.id, variantLabel: ch.label, price: ch.price };
    }
    return { variantId: null, variantLabel: null, price: item.price };
  };

  const addToCart = (item, explicitVariantId = null, spiceLabel = '', customNote = '') => {
    const vId = explicitVariantId || selectedVariants[item.id] || (item.variants?.[0]?.id ?? null);
    const { variantId, variantLabel, price } = getItemDetails(item, vId);
    const key = getCartKey(item, variantId, spiceLabel);
    setCart((prev) => {
      const ex = prev.find((c) => c.key === key);
      if (ex) return prev.map((c) => (c.key === key ? { ...c, qty: c.qty + 1, customNote: customNote || c.customNote } : c));
      return [...prev, {
        key, id: item.id, name: item.name, variantId, variantLabel, spiceLabel, customNote,
        price, qty: 1, image: item.image, freeChicha: Boolean(item.freeChicha), preOrderDays: item.preOrderDays || 0,
      }];
    });
    playTone('pop', soundEnabled);
    showToast(`¡${item.name} agregado al pedido!`);
  };

  const updateQty = (key, delta) => {
    setCart((prev) => prev.map((c) => (c.key === key ? { ...c, qty: c.qty + delta } : c)).filter((c) => c.qty > 0));
    playTone(delta > 0 ? 'pop' : 'remove', soundEnabled);
  };

  const getQtyInCart = (item) => {
    return cart.filter((c) => c.id === item.id).reduce((a, c) => a + c.qty, 0);
  };

  const totalItems = useMemo(() => cart.reduce((a, c) => a + c.qty, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((a, c) => a + c.price * c.qty, 0), [cart]);
  const freeChichas = useMemo(() => cart.reduce((a, c) => a + (c.freeChicha ? c.qty : 0), 0), [cart]);
  const hasCausa = useMemo(() => cart.some((c) => c.preOrderDays > 0), [cart]);

  const sendWhatsAppOrder = () => {
    if (!cart.length) return 'Tu pedido está vacío.';
    if (!customer.name.trim()) return 'Escribe tu nombre completo.';
    if (customer.deliveryType === 'delivery' && !customer.address.trim()) return 'Escribe tu dirección de entrega.';
    if (hasCausa && !customer.causaDate) return 'Elige la fecha para tu Causa Acevichada.';
    playTone('chime', soundEnabled);

    setOrderHistory((prev) => [
      { id: Date.now(), date: new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }), items: cart, subtotal },
      ...prev,
    ].slice(0, 3));

    const lines = [
      '🦀 *NUEVO PEDIDO — CEVICHERÍA BEBÉ CANGREJO*',
      '',
      ...cart.map((c) => {
        const extras = [c.variantLabel, c.spiceLabel, c.customNote].filter(Boolean).join(' · ');
        return `• ${c.qty}x ${c.name}${extras ? ` (${extras})` : ''} — ${formatPEN(c.price * c.qty)}`;
      }),
    ];
    if (freeChichas > 0) lines.push(`🎁 *PROMO:* Incluye ${freeChichas} Chicha(s) Morada(s) GRATIS`);
    lines.push('', `💰 *Subtotal:* ${formatPEN(subtotal)}`);
    lines.push(customer.deliveryType === 'delivery' ? `🛵 *Delivery (S/ 2–4):* ${customer.address}${customer.reference ? ` (Ref: ${customer.reference})` : ''}` : '🏪 *Recojo en tienda:* Los Jazmines Mz. J5 (Gratis)');
    if (customer.deliveryType === 'delivery' && customer.gpsUrl) lines.push(`📍 *Ubicación GPS:* ${customer.gpsUrl}`);
    lines.push(`👤 *Cliente:* ${customer.name}`, `💳 *Pago:* ${customer.payment}`);
    if (hasCausa && customer.causaDate) lines.push(`📅 *Reserva Causa:* ${customer.causaDate}`);
    if (customer.notes.trim()) lines.push(`📝 *Notas:* ${customer.notes.trim()}`);
    try {
      const mRaw = localStorage.getItem('bc_club_member');
      if (mRaw) {
        const m = JSON.parse(mRaw);
        if (m?.code) lines.push('', `🦀 *Club Sellos:* Código ${m.code} (Cel: ${m.phone})`);
        if (m?.invitedBy) lines.push(`🤝 *Vino referido por código:* ${m.invitedBy}${m.invitedByName ? ` (${m.invitedByName})` : ''}`);
      }
    } catch {}

    window.open(`https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
    return '';
  };

  const triggerInstallApp = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try { await deferredInstallPrompt.userChoice; } catch {}
      setDeferredInstallPrompt(null);
    } else {
      setIsInstallOpen(true);
    }
  };

  return (
    <AppContext.Provider value={{
      cart, setCart, favorites, toggleFavorite, selectedVariants, setSelectedVariants,
      customer, setCustomer, orderHistory, soundEnabled, setSoundEnabled,
      isCartOpen, setIsCartOpen, isAssistantOpen, setIsAssistantOpen,
      isInstallOpen, setIsInstallOpen, isReviewOpen, setIsReviewOpen,
      quickViewItem, setQuickViewItem, lightboxItem, setLightboxItem,
      toast, showToast, addToCart, updateQty, getQtyInCart, getCartKey, getItemDetails,
      totalItems, subtotal, freeChichas, hasCausa, sendWhatsAppOrder, triggerInstallApp, canNativeInstall: Boolean(deferredInstallPrompt),
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
