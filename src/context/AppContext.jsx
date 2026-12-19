'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { ALL_CATALOG, RESTAURANT, formatPEN } from '../data/restaurant';
import { ORDER_DISCOUNT_TIERS, getAutoTierDiscount } from '../lib/tierDiscounts';
import { playTone, getTomorrowLimaISO } from '../utils/sounds';
import { primeVoiceEngine } from '../utils/voice';
import { maybeFireScheduledPromoNotification, showLocalPromoNotification, playNotificationChime } from '../utils/notifications';

const AppContext = createContext(null);

const DEFAULT_STORE = {
  isClosedManual: false,
  closedMessage: 'Volvemos pronto con pescado fresco del día.',
  soldOutIds: [],
  promoBannerActive: false,
  promoBannerText: '',
  customItems: [],
};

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
    phone: '',
    deliveryType: 'delivery',
    tableNumber: '',
    address: '',
    reference: '',
    gpsUrl: '',
    payment: 'Yape',
    notes: '',
    causaDate: getTomorrowLimaISO(),
    scheduledSlot: '',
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
  const [isStandalone, setIsStandalone] = useState(false);

  // Live Neon Pro states
  const [storeSettings, setStoreSettings] = useState(DEFAULT_STORE);

  const lastLiveSyncRef = useRef(0);

  const refreshAutoTiers = useCallback(() => {
    fetch('/api/coupons/?auto=1', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (Array.isArray(d?.tiers) && d.tiers.length) setAutoTiers(d.tiers); })
      .catch(() => {});
  }, []);

  const refreshLiveStore = useCallback((force = false) => {
    const now = Date.now();
    if (!force && now - lastLiveSyncRef.current < 10000) return;
    lastLiveSyncRef.current = now;
    fetch('/api/store/', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.settings) setStoreSettings(d.settings);
        if (Array.isArray(d?.topDishIds)) setTopDishIds(d.topDishIds);
      })
      .catch(() => {});
    refreshAutoTiers();
  }, [refreshAutoTiers]);

  useEffect(() => {
    refreshLiveStore(true);
    const onVisible = () => {
      if (document.visibilityState === 'visible') refreshLiveStore(false);
    };
    const onFocus = () => refreshLiveStore(false);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onFocus);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onFocus);
    };
  }, [refreshLiveStore]);

  useEffect(() => {
    if (isCartOpen) refreshLiveStore(false);
  }, [isCartOpen, refreshLiveStore]);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [autoTiers, setAutoTiers] = useState(ORDER_DISCOUNT_TIERS);
  const [autoTierClaimed, setAutoTierClaimed] = useState(false);
  const [lastOrderCode, setLastOrderCode] = useState('');
  const [topDishIds, setTopDishIds] = useState([]);
  const [darkMode, setDarkMode] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [notifSupported, setNotifSupported] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);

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
      const lo = localStorage.getItem('bc_last_order_code');
      if (lo) {
        setLastOrderCode(lo);
        fetch(`/api/orders/?code=${encodeURIComponent(lo)}`, { cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : { missing: true }))
          .then((d) => {
            const st = d?.order?.status;
            if (d?.missing || st === 'entregado' || st === 'cancelado') {
              setLastOrderCode('');
              try {
      localStorage.removeItem('bc_last_order_code');
      localStorage.removeItem('bc_tracked_order_codes');
    } catch {}
            }
          })
          .catch(() => {});
      }
      const dm = localStorage.getItem('bc_next_dark');
      if (dm === 'true') { setDarkMode(true); document.documentElement.setAttribute('data-theme', 'night'); }

      // Detect QR Table mode (?mesa=2)
      const params = new URLSearchParams(window.location.search);
      const mesa = params.get('mesa');
      if (mesa && /^[0-9A-Za-z-]{1,10}$/.test(mesa)) {
        setCustomer((prev) => ({ ...prev, deliveryType: 'mesa', tableNumber: mesa }));
      }
    } catch {}
    setHydrated(true);

    // Live store settings & cupos are synced via refreshLiveStore() on mount, tab return, and cart open

    if (typeof window !== 'undefined') {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;
      setIsStandalone(standalone);
      const hasNotif = 'Notification' in window;
      setNotifSupported(hasNotif);
      if (hasNotif && Notification.permission === 'granted' && localStorage.getItem('bc_notif_enabled') === '1') {
        setNotifEnabled(true);
      }
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then((reg) => reg.update().catch(() => {})).catch(() => {});
    }

    const onBip = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const onInstalled = () => {
      setIsStandalone(true);
      setDeferredInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBip);
    window.addEventListener('appinstalled', onInstalled);
    const onFirstGesture = () => {
      primeVoiceEngine();
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
    window.addEventListener('pointerdown', onFirstGesture, { passive: true });
    window.addEventListener('keydown', onFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('beforeinstallprompt', onBip);
      window.removeEventListener('appinstalled', onInstalled);
    };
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

  const fullCatalog = useMemo(() => [
    ...ALL_CATALOG,
    ...(Array.isArray(storeSettings?.customItems) ? storeSettings.customItems : []),
  ], [storeSettings?.customItems]);

  const isSoldOut = useCallback((dishId) => {
    return Array.isArray(storeSettings.soldOutIds) && storeSettings.soldOutIds.includes(dishId);
  }, [storeSettings.soldOutIds]);

  const getDishImage = useCallback((item) => {
    return storeSettings?.imageOverrides?.[item?.id] || item?.image || '';
  }, [storeSettings?.imageOverrides]);

  const isTopToday = useCallback((dishId) => {
    return Array.isArray(topDishIds) && topDishIds.includes(dishId);
  }, [topDishIds]);

  const getStockLeft = useCallback((dishId) => {
    const v = storeSettings?.stockCounts?.[dishId];
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.trunc(n) : null;
  }, [storeSettings?.stockCounts]);

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('bc_next_dark', String(next));
        if (next) document.documentElement.setAttribute('data-theme', 'night');
        else document.documentElement.removeAttribute('data-theme');
      } catch {}
      return next;
    });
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
    const liveOverride = storeSettings?.priceOverrides?.[item.id];
    const hasOverride = Number.isFinite(Number(liveOverride)) && Number(liveOverride) > 0;
    if (item.variants?.length) {
      const ch = item.variants.find((v) => v.id === vId) || item.variants[0];
      return {
        variantId: ch.id,
        variantLabel: ch.cartLabel || ch.label,
        price: (hasOverride && Number(ch.price) === Number(item.price)) ? Number(liveOverride) : ch.price,
      };
    }
    return {
      variantId: null,
      variantLabel: null,
      price: hasOverride ? Number(liveOverride) : item.price,
    };
  };

  const addToCart = (item, explicitVariantId = null, spiceLabel = '', customNote = '') => {
    if (isSoldOut(item.id)) {
      showToast(`${item.name} está agotado por hoy.`);
      return;
    }
    const stockLeft = getStockLeft(item.id);
    if (stockLeft !== null && getQtyInCart(item) >= stockLeft) {
      showToast(`⏳ Solo quedan ${stockLeft} porción(es) de ${item.name} hoy`);
      return;
    }
    const vId = explicitVariantId || selectedVariants[item.id] || (item.variants?.[0]?.id ?? null);
    if (explicitVariantId && item.variants?.length) {
      setSelectedVariants((p) => ({ ...p, [item.id]: explicitVariantId }));
    }
    const { variantId, variantLabel, price } = getItemDetails(item, vId);
    const key = getCartKey(item, variantId, spiceLabel);
    setCart((prev) => {
      const ex = prev.find((c) => c.key === key);
      if (ex) return prev.map((c) => (c.key === key ? { ...c, qty: c.qty + 1, customNote: customNote || c.customNote } : c));
      return [...prev, {
        key, id: item.id, name: item.name, variantId, variantLabel, spiceLabel, customNote,
        price, qty: 1, image: getDishImage(item), freeChicha: Boolean(item.freeChicha), preOrderDays: item.preOrderDays || 0,
      }];
    });
    playTone('add', soundEnabled);
    showToast(`¡${item.name} agregado al pedido!`);
  };

  const updateQty = (key, delta) => {
    if (delta > 0) {
      const target = cart.find((c) => c.key === key);
      if (target) {
        const stockLeft = getStockLeft(target.id);
        const currentTotal = cart.filter((c) => c.id === target.id).reduce((a, c) => a + c.qty, 0);
        if (stockLeft !== null && currentTotal + delta > stockLeft) {
          showToast(`⏳ Solo quedan ${stockLeft} porción(es) de ${target.name} hoy`);
          return;
        }
      }
    }
    setCart((prev) => prev.map((c) => (c.key === key ? { ...c, qty: c.qty + delta } : c)).filter((c) => c.qty > 0));
    playTone(delta > 0 ? 'pop' : 'remove', soundEnabled);
  };

  const getQtyInCart = (item) => {
    return cart.filter((c) => c.id === item.id).reduce((a, c) => a + c.qty, 0);
  };

  const getVariantQtyInCart = (item, vId) => {
    if (!vId) return getQtyInCart(item);
    return cart.filter((c) => c.id === item.id && c.variantId === vId).reduce((a, c) => a + c.qty, 0);
  };

  const totalItems = useMemo(() => cart.reduce((a, c) => a + c.qty, 0), [cart]);
  const subtotal = useMemo(() => cart.reduce((a, c) => a + c.price * c.qty, 0), [cart]);
  const manualCouponDiscount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (subtotal < Number(appliedCoupon.minOrder || 0)) return 0;
    return Math.min(subtotal, Number(appliedCoupon.discountAmount || 0));
  }, [appliedCoupon, subtotal]);
  const autoTierInfo = useMemo(() => getAutoTierDiscount(subtotal, autoTiers), [subtotal, autoTiers]);
  const eligibleAutoDiscount = autoTierInfo.discount;
  const autoTierDiscount = autoTierClaimed ? eligibleAutoDiscount : 0;
  const usingManualCoupon = manualCouponDiscount > 0 && manualCouponDiscount >= autoTierDiscount;
  const couponDiscount = usingManualCoupon ? manualCouponDiscount : autoTierDiscount;
  const discountLabel = usingManualCoupon
    ? `Cupón ${appliedCoupon?.code || ''}`
    : (autoTierClaimed && autoTierInfo.activeTier ? `Cupo reclamado (${autoTierInfo.activeTier.label})` : '');

  const claimAutoTierCupo = useCallback(() => {
    if (!autoTierInfo.activeTier) return;
    setAutoTierClaimed(true);
    playTone('promo', soundEnabled);
    showToast(`🎟️ ¡Cupo de -${formatPEN(autoTierInfo.activeTier.discount)} reclamado!`);
  }, [autoTierInfo.activeTier, soundEnabled, showToast]);
  const finalTotal = useMemo(() => Math.max(0, Math.round((subtotal - couponDiscount) * 100) / 100), [subtotal, couponDiscount]);
  const freeChichas = useMemo(() => cart.reduce((a, c) => a + (c.freeChicha ? c.qty : 0), 0), [cart]);
  const hasCausa = useMemo(() => cart.some((c) => c.preOrderDays > 0), [cart]);

  const applyCouponCode = async (rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase();
    if (!code) return { valid: false, message: 'Escribe un código de cupón.' };
    try {
      const res = await fetch(`/api/coupons/?code=${encodeURIComponent(code)}&subtotal=${subtotal}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.valid) {
        setAppliedCoupon({ code: data.code, discountAmount: data.discountAmount, minOrder: data.minOrder || 0 });
        playTone('chime', soundEnabled);
        showToast(data.message);
        return data;
      }
      return { valid: false, message: data.message || 'Cupón no válido.' };
    } catch {
      return { valid: false, message: 'No se pudo validar el cupón ahora.' };
    }
  };

  const sendWhatsAppOrder = async () => {
    if (!cart.length) return { field: 'cart', message: 'Tu pedido está vacío.' };
    if (!customer.name.trim()) return { field: 'name', message: 'Escribe tu nombre completo.' };
    if (customer.deliveryType === 'delivery' && !customer.address.trim()) return { field: 'address', message: 'Escribe tu dirección de entrega.' };
    if (hasCausa && !customer.causaDate) return { field: 'causaDate', message: 'Elige la fecha para tu Causa Acevichada.' };

    setSubmittingOrder(true);
    playTone('chime', soundEnabled);

    // Get club phone if not typed
    let clubMember = null;
    try {
      const mRaw = localStorage.getItem('bc_club_member');
      if (mRaw) clubMember = JSON.parse(mRaw);
    } catch {}
    const effectivePhone = customer.phone.trim() || clubMember?.phone || '';

    // Register order in Neon Postgres (with safe timeout so WhatsApp always opens smoothly)
    let orderCode = '';
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const res = await fetch('/api/orders/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          customerName: customer.name.trim(),
          customerPhone: effectivePhone,
          deliveryType: customer.deliveryType,
          tableNumber: customer.tableNumber,
          address: customer.address,
          reference: customer.reference,
          gpsUrl: customer.gpsUrl,
          paymentMethod: customer.payment,
          items: cart.map((c) => ({
            id: c.id, name: c.name, variantId: c.variantId, variantLabel: c.variantLabel,
            spiceLabel: c.spiceLabel, customNote: c.customNote,
            price: c.price, qty: c.qty,
          })),
          subtotal,
          couponCode: usingManualCoupon ? appliedCoupon?.code : '',
          claimAutoTier: Boolean(autoTierClaimed),
          notes: customer.notes,
          scheduledSlot: customer.scheduledSlot || '',
        }),
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (data?.orderCode) {
          orderCode = data.orderCode;
          setLastOrderCode(orderCode);
          try {
            localStorage.setItem('bc_last_order_code', orderCode);
            const prevCodes = JSON.parse(localStorage.getItem('bc_tracked_order_codes') || '[]');
            const nextCodes = [orderCode, ...(Array.isArray(prevCodes) ? prevCodes.filter((c) => c !== orderCode) : [])].slice(0, 6);
            localStorage.setItem('bc_tracked_order_codes', JSON.stringify(nextCodes));
          } catch {}
        }
      } else if (res.status === 400) {
        const errData = await res.json().catch(() => ({}));
        setSubmittingOrder(false);
        fetch('/api/store/', { cache: 'no-store' })
          .then((r) => r.json())
          .then((d) => { if (d?.settings) setStoreSettings(d.settings); })
          .catch(() => {});
        const msg = errData?.error || 'Revisa los platos de tu carrito (alguno se agotó).';
        showToast(msg);
        return { field: 'stock', message: msg };
      }
    } catch {}

    setOrderHistory((prev) => [
      { id: Date.now(), date: new Date().toLocaleDateString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }), items: cart, subtotal: finalTotal },
      ...prev,
    ].slice(0, 3));

    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://bebecangrejo-web.vercel.app';
    const lines = [
      `🦀 *NUEVO PEDIDO${orderCode ? ` #${orderCode}` : ''} — CEVICHERÍA BEBÉ CANGREJO*`,
      '',
      ...cart.map((c) => {
        const extras = [c.variantLabel, c.spiceLabel, c.customNote].filter(Boolean).join(' · ');
        return `• ${c.qty}x ${c.name}${extras ? ` (${extras})` : ''} — ${formatPEN(c.price * c.qty)}`;
      }),
    ];
    if (freeChichas > 0) lines.push(`🎁 *PROMO:* Incluye ${freeChichas} Chicha(s) Morada(s) GRATIS`);
    lines.push('', `💰 *Subtotal:* ${formatPEN(subtotal)}`);
    if (couponDiscount > 0) {
      if (usingManualCoupon && appliedCoupon) {
        lines.push(`🎟️ *Cupón ${appliedCoupon.code}:* -${formatPEN(couponDiscount)}`);
      } else if (autoTierInfo.activeTier) {
        lines.push(`🎁 *Ahorro por pedido (${autoTierInfo.activeTier.label}):* -${formatPEN(couponDiscount)}`);
      }
      lines.push(`✅ *Total platos:* ${formatPEN(finalTotal)}`);
    }
    if (customer.deliveryType === 'mesa' && customer.tableNumber) {
      lines.push(customer.tableNumber.startsWith('Reserva')
        ? `🪑 *Modalidad:* Reserva en mesa (en local)`
        : `🪑 *Pedido en local:* Mesa ${customer.tableNumber}`);
    } else if (customer.deliveryType === 'delivery') {
      lines.push(`🛵 *Delivery (S/ 2–4 según zona):* ${customer.address}${customer.reference ? ` (Ref: ${customer.reference})` : ''}`);
      if (customer.gpsUrl) lines.push(`📍 *Ubicación GPS:* ${customer.gpsUrl}`);
    } else {
      lines.push('🏪 *Recojo en tienda:* Los Jazmines Mz. J5 (Gratis)');
    }
    lines.push(`👤 *Cliente:* ${customer.name}`, `💳 *Pago:* ${customer.payment}`);
    if (effectivePhone) lines.push(`📱 *Celular:* ${effectivePhone}`);
    if (customer.scheduledSlot) lines.push(`📅 *Reserva programada:* ${customer.scheduledSlot}`);
    if (hasCausa && customer.causaDate) lines.push(`📅 *Reserva Causa:* ${customer.causaDate}`);
    if (customer.notes.trim()) lines.push(`📝 *Notas:* ${customer.notes.trim()}`);
    if (clubMember?.code) lines.push('', `🦀 *Club Sellos:* Código ${clubMember.code} (Cel: ${clubMember.phone})`);
    if (clubMember?.invitedBy) lines.push(`🤝 *Vino referido por código:* ${clubMember.invitedBy}${clubMember.invitedByName ? ` (${clubMember.invitedByName})` : ''}`);
    if (orderCode) lines.push('', `🔎 *Seguimiento en vivo:* ${origin}/pedido/?codigo=${orderCode}`);

    setSubmittingOrder(false);
    setCart([]);
    setAppliedCoupon(null);
    setAutoTierClaimed(false);
    setIsCartOpen(false);
    refreshAutoTiers();
    try { localStorage.removeItem('bc_next_cart'); } catch {}
    showToast(orderCode ? `¡Pedido #${orderCode} registrado!` : '¡Pedido enviado por WhatsApp!');
    window.open(`https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
    return null;
  };

  useEffect(() => {
    if (!notifEnabled) return;
    const id = setInterval(() => {
      maybeFireScheduledPromoNotification({ soundEnabled });
    }, 60000);
    const onVis = () => {
      if (document.visibilityState === 'visible') {
        maybeFireScheduledPromoNotification({ soundEnabled });
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [notifEnabled, soundEnabled]);

  const enablePromoNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showToast('Tu navegador no soporta notificaciones');
      return false;
    }
    try {
      const perm = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (perm !== 'granted') {
        showToast('Permiso de notificaciones bloqueado en el navegador');
        return false;
      }
      localStorage.setItem('bc_notif_enabled', '1');
      localStorage.setItem('bc_notif_last_ts', String(Date.now()));
      setNotifEnabled(true);
      playNotificationChime();
      await showLocalPromoNotification({
        title: '🦀 ¡Alertas activadas en Bebé Cangrejo!',
        body: 'Te avisaremos promos frescas cada 50 min solo de 9:00 a. m. a 4:00 p. m.',
        url: '/promociones/',
        withSound: false,
      });
      showToast('🔔 ¡Alertas activadas (9 a. m. – 4 p. m.)!');
      return true;
    } catch {
      return false;
    }
  };

  const disablePromoNotifications = () => {
    try { localStorage.setItem('bc_notif_enabled', '0'); } catch {}
    setNotifEnabled(false);
    showToast('🔕 Alertas de promos silenciadas');
  };

  const triggerInstallApp = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        const choice = await deferredInstallPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          showToast('¡App instalada en tu celular! 🦀📲');
        }
      } catch {}
      setDeferredInstallPrompt(null);
    } else {
      setIsInstallOpen(true);
    }
  };

  const clearLastOrderCode = () => {
    setLastOrderCode('');
    try { localStorage.removeItem('bc_last_order_code'); } catch {}
  };

  const repeatLastOrder = () => {
    const latest = orderHistory?.[0];
    if (!latest?.items?.length) return;
    const restored = [];
    for (const old of latest.items) {
      const dish = fullCatalog.find((d) => d.id === old.id);
      if (!dish || isSoldOut(dish.id)) continue;
      const { variantId, variantLabel, price } = getItemDetails(dish, old.variantId || null);
      const key = getCartKey(dish, variantId, old.spiceLabel || '');
      restored.push({
        key,
        id: dish.id,
        name: dish.name,
        variantId,
        variantLabel,
        spiceLabel: old.spiceLabel || '',
        customNote: old.customNote || '',
        price,
        qty: Math.max(1, Math.min(30, Number(old.qty) || 1)),
        image: getDishImage(dish),
        freeChicha: Boolean(dish.freeChicha),
        preOrderDays: dish.preOrderDays || 0,
      });
    }
    if (!restored.length) {
      showToast('Los platos de tu último pedido están agotados hoy.');
      return;
    }
    setCart(restored);
    setIsCartOpen(true);
    playTone('pop', soundEnabled);
    showToast('🔄 ¡Último pedido cargado en tu carrito!');
  };

  return (
    <AppContext.Provider value={{
      cart, setCart, favorites, toggleFavorite, selectedVariants, setSelectedVariants,
      customer, setCustomer, orderHistory, soundEnabled, setSoundEnabled,
      isCartOpen, setIsCartOpen, isAssistantOpen, setIsAssistantOpen,
      isInstallOpen, setIsInstallOpen, isReviewOpen, setIsReviewOpen,
      quickViewItem, setQuickViewItem, lightboxItem, setLightboxItem,
      toast, showToast, addToCart, updateQty, getQtyInCart, getVariantQtyInCart, getCartKey, getItemDetails,
      totalItems, subtotal, couponDiscount, manualCouponDiscount, autoTierInfo, autoTierDiscount, autoTierClaimed, claimAutoTierCupo, usingManualCoupon, discountLabel, finalTotal, appliedCoupon, setAppliedCoupon, applyCouponCode,
      freeChichas, hasCausa, sendWhatsAppOrder, submittingOrder, lastOrderCode, clearLastOrderCode,
      storeSettings, fullCatalog, isSoldOut, getDishImage, getStockLeft, repeatLastOrder, topDishIds, isTopToday, darkMode, toggleDarkMode, triggerInstallApp,
      canNativeInstall: Boolean(deferredInstallPrompt), isStandalone,
      notifEnabled, notifSupported, enablePromoNotifications, disablePromoNotifications,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
