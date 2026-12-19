'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingBag, Volume2, VolumeX, Download, MessageCircle, Home, UtensilsCrossed,
  Flame, Phone, X, Plus, Minus, Send, CheckCircle2, Sparkles, Clock, MapPin,
  Star, Users, ChevronLeft, ChevronRight, Heart, ExternalLink, Smartphone, Tag, PackageCheck, Utensils, Moon, Sun, Bell, BellOff
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RESTAURANT, IMAGES, ALL_CATALOG, GALLERY_ITEMS, ASSISTANT_TOPICS, SPICE_LEVELS, formatPEN } from '../data/restaurant';
import { ORDER_DISCOUNT_TIERS } from '../lib/tierDiscounts';
import { playTone, getOpenStatusLima } from '../utils/sounds';
import ReviewWidget from './ReviewWidget';
import { Crab3D, Gift3D, Scooter3D, Store3D, Lock3D, TopicIcon3D } from './Icons3D';

const NAV = [
  { href: '/', label: 'Inicio', icon: Home },
  { href: '/carta/', label: 'Carta', icon: UtensilsCrossed },
  { href: '/promociones/', label: 'Promos', icon: Flame },
  { href: '/club/', label: 'Club VIP', icon: Sparkles },
  { href: '/nosotros/', label: 'Nosotros', icon: Users },
  { href: '/contacto/', label: 'Contacto', icon: Phone },
];

function PromoCountdownBanner({ storeSettings }) {
  const [countdown, setCountdown] = useState('');
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const ends = storeSettings?.promoEndsAt;
    if (!ends) {
      setCountdown('');
      setExpired(false);
      return;
    }
    const tick = () => {
      const diff = new Date(ends).getTime() - Date.now();
      if (Number.isNaN(diff) || diff <= 0) {
        setCountdown('');
        setExpired(true);
        return;
      }
      setExpired(false);
      const hrs = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setCountdown(`${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [storeSettings?.promoEndsAt]);

  if (storeSettings?.isClosedManual || !storeSettings?.promoBannerActive || !storeSettings?.promoBannerText || expired) {
    return null;
  }
  return (
    <div className="bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#F59E0B] text-[#06182B] text-xs sm:text-sm font-black py-2 px-4 text-center flex flex-wrap items-center justify-center gap-2">
      <span>🔥 {storeSettings.promoBannerText}</span>
      {countdown && (
        <span className="px-2 py-0.5 rounded-lg bg-[#06182B] text-[#FCD34D] text-[11px] font-black tabular-nums">
          ⏱️ {countdown}
        </span>
      )}
    </div>
  );
}

export default function Shell({ children }) {
  const pathname = usePathname() || '/';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  const router = useRouter();
  const {
    cart, setCart, customer, setCustomer, orderHistory, soundEnabled, setSoundEnabled,
    isCartOpen, setIsCartOpen, isAssistantOpen, setIsAssistantOpen,
    isInstallOpen, setIsInstallOpen, isReviewOpen, setIsReviewOpen,
    quickViewItem, setQuickViewItem, lightboxItem, setLightboxItem,
    toast, addToCart, updateQty, totalItems, subtotal, couponDiscount, autoTierInfo, autoTierDiscount, autoTierClaimed, claimAutoTierCupo, usingManualCoupon, discountLabel, finalTotal,
    appliedCoupon, setAppliedCoupon, applyCouponCode,
    freeChichas, hasCausa, sendWhatsAppOrder, submittingOrder, lastOrderCode, clearLastOrderCode,
    storeSettings, favorites, toggleFavorite, triggerInstallApp, canNativeInstall, isStandalone, showToast,
    darkMode, toggleDarkMode, getDishImage, getItemDetails,
    notifEnabled, notifSupported, enablePromoNotifications, disablePromoNotifications,
  } = useApp();



  const [openStatus, setOpenStatus] = useState({ isOpen: false, label: 'Mar–Vie 9 a. m.–9 p. m. · Sáb–Dom 9 a. m.–6 p. m.' });
  const [formErr, setFormErr] = useState(null);
  const [orderSentSuccess, setOrderSentSuccess] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [hideInstallBanner, setHideInstallBanner] = useState(false);
  const [hideNotifBanner, setHideNotifBanner] = useState(false);
  const [isReserveOpen, setIsReserveOpen] = useState(false);
  const [resDay, setResDay] = useState('Sábado');
  const [resTime, setResTime] = useState('1:00 p. m.');
  const [resMode, setResMode] = useState('pickup');

  useEffect(() => {
    try {
      if (localStorage.getItem('bc_hide_notif_banner') === '1') setHideNotifBanner(true);
    } catch {}
  }, []);
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');
  const [couponBusy, setCouponBusy] = useState(false);
  const [acceptedOrderTerms, setAcceptedOrderTerms] = useState(false);
  const [showOrderTerms, setShowOrderTerms] = useState(false);
  useEffect(() => {
    try { if (localStorage.getItem('bc_terms_accepted_v1') === '1') setAcceptedOrderTerms(true); } catch {}
  }, []);
  const [copiedYape, setCopiedYape] = useState(false);

  const nameInputRef = useRef(null);
  const addressInputRef = useRef(null);
  const causaDateRef = useRef(null);

  const [qvVariant, setQvVariant] = useState(null);
  const swipeStartXRef = useRef(null);

  const lightboxIndex = lightboxItem
    ? GALLERY_ITEMS.findIndex((g) => g.id === lightboxItem.id || g.title === lightboxItem.title)
    : -1;

  const stepLightbox = (dir) => {
    if (!GALLERY_ITEMS.length) return;
    const baseIdx = lightboxIndex >= 0 ? lightboxIndex : 0;
    const nextIdx = (baseIdx + dir + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    const nextItem = GALLERY_ITEMS[nextIdx];
    const dish = nextItem.dishId ? ALL_CATALOG.find((d) => d.id === nextItem.dishId) : null;
    playTone('click', soundEnabled);
    setLightboxItem({ ...nextItem, image: dish ? getDishImage(dish) : nextItem.image, index: nextIdx });
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (lightboxItem) setLightboxItem(null);
        else if (isReviewOpen) setIsReviewOpen(false);
        else if (quickViewItem) setQuickViewItem(null);
        else if (isAssistantOpen) setIsAssistantOpen(false);
        else if (isCartOpen) setIsCartOpen(false);
      } else if (lightboxItem && e.key === 'ArrowRight') {
        stepLightbox(1);
      } else if (lightboxItem && e.key === 'ArrowLeft') {
        stepLightbox(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxItem, isReviewOpen, quickViewItem, isAssistantOpen, isCartOpen, lightboxIndex]);
  const [qvSpice, setQvSpice] = useState('Picante suave');
  const [qvNote, setQvNote] = useState('');

  const [chatInput, setChatInput] = useState('');
  const [activeTopicId, setActiveTopicId] = useState('promos');
  const [showTopicsMobile, setShowTopicsMobile] = useState(true);
  const [chatMsgs, setChatMsgs] = useState([
    {
      from: 'bot',
      text: '¡Hola! Soy el Cangrejito Chef 🦀✨ Presiona cualquier duda rápida o pregúntame por cualquier plato (Leche de Tigre, Ceviche, Dúos, Tríos, Rondas, etc.).',
      action: { type: 'add', dishId: 'trio-pescado', label: '+ Probar Trío con Pescado (S/ 28)' },
    },
  ]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    setOpenStatus(getOpenStatusLima());
    try {
      if (sessionStorage.getItem('bc_hide_install_banner') === '1') {
        setHideInstallBanner(true);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (quickViewItem) {
      setQvVariant(quickViewItem.variants?.[0]?.id || null);
      setQvSpice('Picante suave');
      setQvNote('');
    }
  }, [quickViewItem]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMsgs, isAssistantOpen]);

  const dismissInstallBanner = () => {
    setHideInstallBanner(true);
    try { sessionStorage.setItem('bc_hide_install_banner', '1'); } catch {}
  };

  const captureGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      showToast('GPS no disponible; escribe tu dirección y referencia');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const url = `https://maps.google.com/?q=${pos.coords.latitude.toFixed(6)},${pos.coords.longitude.toFixed(6)}`;
        setCustomer((p) => ({ ...p, gpsUrl: url }));
        setGpsLoading(false);
        playTone('chime', soundEnabled);
        showToast('Ubicación GPS lista para el motorizado');
      },
      () => {
        setGpsLoading(false);
        showToast('Activa tu GPS o escribe tu referencia arriba');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href.replace(/\/$/, '')));

  const handleAssistantAction = (act) => {
    if (!act) return;
    playTone('pop', soundEnabled);
    if (act.type === 'add') {
      const d = ALL_CATALOG.find((x) => x.id === act.dishId);
      if (d) addToCart(d, act.variantId || null);
    } else if (act.type === 'navigate') {
      setIsAssistantOpen(false);
      router.push(act.href);
    } else if (act.type === 'openCart') {
      setIsAssistantOpen(false);
      setIsCartOpen(true);
    } else if (act.type === 'openReview') {
      setIsAssistantOpen(false);
      setIsReviewOpen(true);
    } else if (act.type === 'external') {
      window.open(act.url, '_blank', 'noopener,noreferrer');
    }
  };

  const selectTopic = (topic) => {
    setActiveTopicId(topic.id);
    playTone('pop', soundEnabled);
    setChatMsgs((prev) => [
      ...prev,
      { from: 'user', text: `${topic.icon} ${topic.question}` },
      { from: 'bot', text: topic.answer, action: topic.action, secondaryAction: topic.secondaryAction },
    ]);
  };

  const replyBot = (raw) => {
    const q = raw.trim();
    if (!q) return;
    playTone('click', soundEnabled);
    const l = q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    if (l.includes('leche') || l.includes('tigre')) {
      setChatMsgs((prev) => [
        ...prev,
        { from: 'user', text: q },
        {
          from: 'bot',
          text: '¡Sí tenemos Leche de Tigre bien fresquita y cremosa! Viene con cancha crocante y chifles: Clásica a S/ 12.00 y Grande a S/ 15.00.',
          action: { type: 'add', dishId: 'leche-tigre', variantId: 'clasica-12', label: '+ Leche de Tigre Clásica (S/ 12)' },
          secondaryAction: { type: 'add', dishId: 'leche-tigre', variantId: 'grande-15', label: '+ Grande (S/ 15)' },
        },
      ]);
      setChatInput('');
      return;
    }
    if (l.includes('mixto')) {
      setChatMsgs((prev) => [
        ...prev,
        { from: 'user', text: q },
        {
          from: 'bot',
          text: '¡Claro! Nuestro Ceviche Mixto (pescado + pota + chicharrón de pota crocante y chifles) está a S/ 18.00.',
          action: { type: 'add', dishId: 'ceviche-mixto', label: '+ Agregar Ceviche Mixto (S/ 18)' },
        },
      ]);
      setChatInput('');
      return;
    }
    if (l.includes('chicharron')) {
      setChatMsgs((prev) => [
        ...prev,
        { from: 'user', text: q },
        {
          from: 'bot',
          text: '¡Sí! El Chicharrón de Pota bien crocante viene con yuca frita, una porción de ceviche y mayonesa de la casa a S/ 15.00.',
          action: { type: 'add', dishId: 'chicharron-pota', label: '+ Agregar Chicharrón de Pota (S/ 15)' },
        },
      ]);
      setChatInput('');
      return;
    }
    if (l.includes('chaufa')) {
      setChatMsgs((prev) => [
        ...prev,
        { from: 'user', text: q },
        {
          from: 'bot',
          text: 'Nuestro Arroz Chaufa de Mariscos salteado al wok está a S/ 20.00, y también puedes elegirlo dentro de cualquier Dúo o Trío con Chicha GRATIS.',
          action: { type: 'add', dishId: 'chaufa-mariscos', label: '+ Chaufa de Mariscos (S/ 20)' },
          secondaryAction: { type: 'navigate', href: '/promociones/', label: 'Ver Dúos y Tríos' },
        },
      ]);
      setChatInput('');
      return;
    }
    if (l.includes('arroz')) {
      setChatMsgs((prev) => [
        ...prev,
        { from: 'user', text: q },
        {
          from: 'bot',
          text: 'Tenemos Arroz con Mariscos al pisco (S/ 20.00) y Arroz Chaufa de Mariscos (S/ 20.00). ¡También vienen en Dúos y Tríos con Chicha GRATIS!',
          action: { type: 'add', dishId: 'arroz-mariscos', label: '+ Arroz con Mariscos (S/ 20)' },
          secondaryAction: { type: 'add', dishId: 'chaufa-mariscos', label: '+ Chaufa de Mariscos (S/ 20)' },
        },
      ]);
      setChatInput('');
      return;
    }
    if (l.includes('ceviche') && l.includes('pota')) {
      setChatMsgs((prev) => [
        ...prev,
        { from: 'user', text: q },
        {
          from: 'bot',
          text: 'El Ceviche de Pota tierna con camote, choclo y cancha está a S/ 12.00. Si quieres más contundente, el Dúo con Pota + Chicha GRATIS sale S/ 20.00.',
          action: { type: 'add', dishId: 'ceviche-pota', label: '+ Ceviche de Pota (S/ 12)' },
          secondaryAction: { type: 'add', dishId: 'duo-pota', label: '+ Dúo con Pota (S/ 20)' },
        },
      ]);
      setChatInput('');
      return;
    }
    if (l.includes('ceviche') || l.includes('pescado')) {
      setChatMsgs((prev) => [
        ...prev,
        { from: 'user', text: q },
        {
          from: 'bot',
          text: 'Tenemos Ceviche de Pescado fresco del día (S/ 18), Ceviche de Pota (S/ 12) y Ceviche Mixto con chicharrón (S/ 18).',
          action: { type: 'add', dishId: 'ceviche-pescado', label: '+ Ceviche de Pescado (S/ 18)' },
          secondaryAction: { type: 'navigate', href: '/carta/', label: 'Ver toda la carta' },
        },
      ]);
      setChatInput('');
      return;
    }
    if (l.includes('chicha') || l.includes('bebida') || l.includes('tomar')) {
      setChatMsgs((prev) => [
        ...prev,
        { from: 'user', text: q },
        {
          from: 'bot',
          text: 'Nuestra Chicha Morada Casera bien helada cuesta S/ 2.00 (Personal) o S/ 10.00 (Jarra 1L). Además, ¡va GRATIS con cada Dúo o Trío!',
          action: { type: 'add', dishId: 'chicha-morada', variantId: 'personal', label: '+ Chicha Personal (S/ 2)' },
          secondaryAction: { type: 'add', dishId: 'chicha-morada', variantId: 'jarra-1l', label: '+ Jarra 1L (S/ 10)' },
        },
      ]);
      setChatInput('');
      return;
    }
    if (l.includes('club') || l.includes('sello') || l.includes('vip') || l.includes('gratis') || l.includes('premio')) {
      setChatMsgs((prev) => [
        ...prev,
        { from: 'user', text: q },
        {
          from: 'bot',
          text: 'Con el Club VIP arrancas con tu Sello 1 GRATIS al registrarte (+1 sello desde S/ 20, +2 desde S/ 50 o referido con compra). En el Sello 4 ganas Botella de Chicha + cancha y chifles GRATIS, y en el Sello 7 giras la Ruleta VIP con platos gratis y vales de hasta S/ 100.',
          action: { type: 'navigate', href: '/club/', label: 'Activar mi Tarjeta VIP' },
        },
      ]);
      setChatInput('');
      return;
    }
    if (l.includes('seguimiento') || l.includes('donde va') || l.includes('estado') || l.includes('codigo')) {
      setChatMsgs((prev) => [
        ...prev,
        { from: 'user', text: q },
        {
          from: 'bot',
          text: 'Puedes ver en tiempo real si tu pedido ya está en cocina o en camino ingresando tu código en nuestra pantalla de seguimiento.',
          action: { type: 'navigate', href: '/pedido/', label: 'Seguir mi pedido' },
        },
      ]);
      setChatInput('');
      return;
    }

    let matched = null;
    if (l.includes('promo') || l.includes('duo') || l.includes('trio') || l.includes('combo')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'promos');
    else if (l.includes('horario') || l.includes('hora') || l.includes('abierto')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'horario');
    else if (l.includes('delivery') || l.includes('envio') || l.includes('zona')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'delivery');
    else if (l.includes('donde') || l.includes('direccion') || l.includes('mapa') || l.includes('llegar')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'ubicacion');
    else if (l.includes('yape') || l.includes('plin') || l.includes('pago')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'pagos');
    else if (l.includes('causa') || l.includes('encargo')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'causa');
    else if (l.includes('ronda') || l.includes('familia') || l.includes('compartir')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'familiar');
    else if (l.includes('resena') || l.includes('estrella') || l.includes('google') || l.includes('opinion')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'resena');
    else if (l.includes('carta') || l.includes('menu') || l.includes('precio')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'favoritos');

    if (matched) {
      setActiveTopicId(matched.id);
      setChatMsgs((prev) => [...prev, { from: 'user', text: q }, { from: 'bot', text: matched.answer, action: matched.action, secondaryAction: matched.secondaryAction }]);
    } else {
      setChatMsgs((prev) => [
        ...prev,
        { from: 'user', text: q },
        {
          from: 'bot',
          text: '¡Buena pregunta! Tenemos ceviches desde S/ 12, Dúos (S/ 20–23), Tríos con Chicha GRATIS (S/ 25–28) y Rondas Marinas (S/ 50). Toca abajo para ver toda la carta o elige una duda al costado.',
          action: { type: 'navigate', href: '/carta/', label: 'Ver toda la carta' },
          secondaryAction: { type: 'add', dishId: 'ceviche-pescado', label: '+ Ceviche de Pescado (S/ 18)' },
        },
      ]);
    }
    setChatInput('');
  };

  const handleApplyCoupon = async () => {
    setCouponBusy(true);
    setCouponMsg('');
    const res = await applyCouponCode(couponInput);
    setCouponMsg(res.message || '');
    if (res.valid) setCouponInput('');
    setCouponBusy(false);
  };

  const playOrderConfirmedVoice = () => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const audio = new Audio('/audio/pedido-registrado.mp3');
      audio.volume = 0.95;
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {}
  };

  const handleCheckoutSubmit = async () => {
    if (!acceptedOrderTerms) {
      setFormErr({ field: 'terms', message: 'Primero lee y acepta las cláusulas y Términos y Condiciones para continuar.' });
      setShowOrderTerms(true);
      return;
    }
    try { localStorage.setItem('bc_terms_accepted_v1', '1'); } catch {}
    // Unlock audio element synchronously inside the user tap gesture for iOS Safari & Android Chrome
    let primedAudio = null;
    if (soundEnabled && typeof window !== 'undefined') {
      try {
        primedAudio = new Audio('/audio/pedido-registrado.mp3');
        primedAudio.preload = 'auto';
        primedAudio.volume = 0.95;
        primedAudio.load();
      } catch {}
    }
    const err = await sendWhatsAppOrder();
    setFormErr(err);
    if (!err) {
      setOrderSentSuccess(true);
      playTone('chime', soundEnabled);
      if (primedAudio) {
        setTimeout(() => {
          try {
            const p = primedAudio.play();
            if (p && typeof p.catch === 'function') p.catch(() => {});
          } catch {}
        }, 220);
      }
      return;
    }
    if (err.field === 'name' && nameInputRef.current) {
      nameInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      nameInputRef.current.focus();
    } else if (err.field === 'address' && addressInputRef.current) {
      addressInputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      addressInputRef.current.focus();
    } else if (err.field === 'causaDate' && causaDateRef.current) {
      causaDateRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      causaDateRef.current.focus();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5FBFF] text-[#0A2239] pb-24 lg:pb-0 overflow-x-hidden">
      {/* Top Announcement Bar */}
      <div className="bg-[#06182B] text-white text-[11px] sm:text-xs font-bold py-2 px-3 sm:px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 truncate">
              <span className={`w-2 h-2 rounded-full shrink-0 ${storeSettings.isClosedManual ? 'bg-[#EF4444]' : openStatus.isOpen ? 'bg-[#22C55E] animate-pulse' : 'bg-[#38BDF8] animate-pulse'}`} />
              <span className="truncate">{storeSettings.isClosedManual ? 'Cerrado temporalmente hoy' : openStatus.label}</span>
            </span>
            {!openStatus.isOpen && !storeSettings.isClosedManual && (
              <button
                type="button"
                onClick={() => {
                  playTone('reserve', soundEnabled);
                  setIsReserveOpen(true);
                }}
                className="px-2.5 py-0.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white text-[10px] sm:text-[11px] font-black whitespace-nowrap cursor-pointer shrink-0"
              >
                📅 Reservar
              </button>
            )}
            <span className="hidden md:inline text-white/30">•</span>
            <span className="hidden md:inline-flex items-center gap-1 text-[#FCD34D] whitespace-nowrap">
              <Gift3D className="w-4 h-4 shrink-0" /> Chicha Morada GRATIS en Dúos y Tríos
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {lastOrderCode && (
              <div className="inline-flex items-center rounded-full bg-[#16A34A]/25 border border-[#4ADE80]/40 text-[#86EFAC] text-[10px] sm:text-[11px] font-extrabold whitespace-nowrap overflow-hidden">
                <Link
                  href={`/pedido/?codigo=${lastOrderCode}`}
                  className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-0.5 hover:text-white transition-colors"
                >
                  <PackageCheck className="w-3 h-3" /> Seguir #{lastOrderCode}
                </Link>
                <button
                  type="button"
                  onClick={clearLastOrderCode}
                  title="Ocultar seguimiento"
                  aria-label="Ocultar seguimiento"
                  className="px-1.5 py-0.5 hover:bg-white/15 hover:text-white transition-colors border-l border-[#4ADE80]/30 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => { playTone('pop', soundEnabled); setIsReviewOpen(true); }}
              className="inline-flex items-center gap-1 text-[#FCD34D] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Star className="w-3.5 h-3.5 fill-current" /> <span>5★ Google</span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Neon Manual Closed or Flash Promo Banner */}
      {storeSettings.isClosedManual && (
        <div className="bg-[#FEF2F2] border-b border-[#FECACA] text-[#991B1B] text-xs sm:text-sm font-extrabold py-2.5 px-4 text-center">
          🕒 {storeSettings.closedMessage}
        </div>
      )}
      <PromoCountdownBanner storeSettings={storeSettings} />
      {customer.deliveryType === 'mesa' && customer.tableNumber && (
        <div className="bg-[#16A34A] text-white text-xs font-extrabold py-1.5 px-4 text-center flex items-center justify-center gap-2">
          <Utensils className="w-3.5 h-3.5" /> Modo Mesa en Local activo: <strong>Mesa {customer.tableNumber}</strong>
        </div>
      )}

      {/* Sticky Glass Header — Zero Text Wrapping */}
      <header className="sticky top-0 z-40 bg-[#F5FBFF]/95 backdrop-blur-sm border-b border-[#0284C7]/15 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-[68px] sm:h-[74px] flex items-center justify-between gap-2 sm:gap-3">
          <Link href="/" onClick={() => playTone('click', soundEnabled)} className="flex items-center gap-2.5 sm:gap-3 shrink-0 group min-w-0">
            <div className="relative shrink-0">
              <img src={IMAGES.mascot} alt={RESTAURANT.name} className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl object-cover ring-2 ring-[#0284C7]/35 group-hover:ring-[#0284C7] shadow-sm transition-all" />
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#16A34A] border-2 border-[#FFFBF5]" />
            </div>
            <div className="min-w-0">
              <span className="block font-black text-[15px] sm:text-[17px] leading-tight text-[#0A2239] truncate">{RESTAURANT.shortName}</span>
              <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-[#64748B] whitespace-nowrap">
                <MapPin className="w-3 h-3 text-[#0284C7] shrink-0" /> Jicamarca · 5.0 ⭐
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-[#0A2239]/10 shadow-sm shrink-0">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => playTone(n?.href === '/promociones/' ? 'promo' : n?.href === '/club/' ? 'vip' : 'click', soundEnabled)}
                className={`px-3.5 py-2 rounded-xl text-xs xl:text-sm font-extrabold whitespace-nowrap transition-all ${isActive(n.href) ? 'bg-[#0A2239] text-white shadow' : 'text-[#0A2239]/75 hover:bg-[#0A2239]/5 hover:text-[#0A2239]'}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {notifSupported && (
              <button
                type="button"
                onClick={() => (notifEnabled ? disablePromoNotifications() : enablePromoNotifications())}
                title={notifEnabled ? 'Silenciar alertas de promos (9 a. m. – 4 p. m.)' : 'Activar alertas de promos (9 a. m. – 4 p. m.)'}
                aria-label={notifEnabled ? 'Silenciar alertas' : 'Activar alertas'}
                className={`hidden sm:flex w-10 h-10 rounded-xl border items-center justify-center transition-colors cursor-pointer shrink-0 ${notifEnabled ? 'bg-[#FFF3E8] border-[#0284C7] text-[#0284C7]' : 'bg-white border-[#0A2239]/15 text-[#0A2239] hover:border-[#0284C7]'}`}
              >
                {notifEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4 text-[#94A3B8]" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => { toggleDarkMode(); playTone('click', soundEnabled); }}
              title={darkMode ? 'Cambiar a modo claro' : 'Activar modo noche marino'}
              aria-label={darkMode ? 'Modo claro' : 'Modo noche marino'}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white border border-[#0A2239]/15 flex items-center justify-center hover:border-[#0284C7] transition-colors cursor-pointer shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#F59E0B]" /> : <Moon className="w-4 h-4 text-[#0A2239]" />}
            </button>
            <button
              type="button"
              onClick={() => { const next = !soundEnabled; setSoundEnabled(next); if (next) playTone('pop', true); }}
              title={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white border border-[#0A2239]/15 flex items-center justify-center hover:border-[#0284C7] transition-colors cursor-pointer shrink-0"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-[#0A2239]" /> : <VolumeX className="w-4 h-4 text-[#94A3B8]" />}
            </button>
            <button
              type="button"
              onClick={() => { playTone('click', soundEnabled); triggerInstallApp(); }}
              title="Instalar App en tu celular"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 h-10 rounded-xl bg-white border border-[#0A2239]/15 text-xs font-extrabold hover:border-[#0284C7] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
              <span className="hidden sm:inline">Instalar App</span>
            </button>
            <button
              type="button"
              onClick={() => { playTone('cart', soundEnabled); setIsCartOpen(true); }}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 h-9 sm:h-11 rounded-2xl bg-gradient-to-r from-[#0284C7] to-[#0891B2] hover:from-[#0369A1] hover:to-[#b83714] text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-[#0284C7]/25 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">Pedido</span>
              <span className="tabular-nums bg-white/20 px-2 py-0.5 rounded-lg text-[11px] sm:text-xs whitespace-nowrap">{formatPEN(finalTotal)} ({totalItems})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Fast 1-Tap Mobile PWA Install Smart Banner */}
      {!isStandalone && !hideInstallBanner && (
        <div className="lg:hidden bg-gradient-to-r from-[#0A2239] to-[#13385E] text-white px-3.5 py-2.5 border-b border-white/10">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4 text-[#FCD34D]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black leading-tight truncate">Instala la App Bebé Cangrejo</p>
                <p className="text-[10px] text-white/75 truncate">Pide más rápido y mira tus sellos sin navegador</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => { playTone('pop', soundEnabled); triggerInstallApp(); }}
                className="px-3 py-1.5 rounded-xl bg-[#FCD34D] hover:bg-[#F59E0B] text-[#06182B] font-black text-xs cursor-pointer whitespace-nowrap"
              >
                {canNativeInstall ? 'Instalar ya' : 'Instalar'}
              </button>
              <button
                type="button"
                onClick={dismissInstallBanner}
                aria-label="Cerrar aviso"
                className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center text-white/70 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {notifSupported && !notifEnabled && !hideNotifBanner && !pathname.startsWith('/caja-bc-2026') && (
        <div className="bg-[#FFF3E6] border-b border-[#0284C7]/20 px-3.5 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <Bell className="w-4 h-4 text-[#0284C7] shrink-0" />
              <p className="text-[11px] sm:text-xs font-bold text-[#0A2239] truncate">
                ¿Avisos de promos frescas con sonido? <span className="hidden sm:inline font-semibold opacity-75">(Solo 9 a. m. – 4 p. m., sin spam)</span>
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={enablePromoNotifications}
                className="px-3 py-1 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white font-black text-[11px] cursor-pointer whitespace-nowrap"
              >
                Activar 🔔
              </button>
              <button
                type="button"
                onClick={() => {
                  setHideNotifBanner(true);
                  try { localStorage.setItem('bc_hide_notif_banner', '1'); } catch {}
                }}
                aria-label="Ocultar aviso de notificaciones"
                className="w-6 h-6 rounded-lg bg-[#0A2239]/10 flex items-center justify-center text-[#0A2239]/70 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">{children}</main>

      {/* Ocean Wave Divider + Rich Footer */}
      <div className="mt-14 sm:mt-16">
        <svg viewBox="0 0 1440 70" className="w-full h-9 sm:h-14 block fill-[#06182B]" preserveAspectRatio="none">
          <path d="M0,32 C240,80 480,-10 720,32 C960,74 1200,10 1440,36 L1440,70 L0,70 Z" />
        </svg>
        <footer className="bg-[#06182B] text-white pb-6 lg:pb-12">
          <div className="max-w-7xl mx-auto px-4 py-10 sm:py-12 grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <img src={IMAGES.mascot} alt={RESTAURANT.name} className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#0284C7]/60" />
                <div>
                  <h3 className="font-black text-xl">{RESTAURANT.name}</h3>
                  <p className="text-xs text-[#FCD34D] font-bold">5.0 ⭐ en Google Maps · Sabor marino en Jicamarca</p>
                </div>
              </div>
              <p className="text-sm text-white/75 max-w-md leading-relaxed mb-5">
                Ceviches, dúos, tríos y rondas marinas preparados al instante por el chef {RESTAURANT.chefName} Delivery rápido de {RESTAURANT.deliveryRange}.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={RESTAURANT.reviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#06182B] font-black text-xs transition-colors"
                >
                  <Star className="w-4 h-4 fill-current" /> Dejar 5 ⭐ en Google Maps
                </a>
                <a
                  href={`https://wa.me/${RESTAURANT.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp {RESTAURANT.phoneDisplay}
                </a>
              </div>

              {/* Official Social Media Row */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <a
                  href={RESTAURANT.socials.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok Cevichería Bebé Cangrejo"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-black text-white text-xs font-extrabold border border-white/15 transition-all"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>
                  TikTok
                </a>
                <a
                  href={RESTAURANT.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Cevichería Bebé Cangrejo"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-gradient-to-r hover:from-[#E1306C] hover:to-[#F77737] text-white text-xs font-extrabold border border-white/15 transition-all"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                  Instagram
                </a>
                <a
                  href={RESTAURANT.socials.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook Cevichería Bebé Cangrejo"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-[#1877F2] text-white text-xs font-extrabold border border-white/15 transition-all"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  Facebook
                </a>
              </div>
            </div>

            <div>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-white/50 mb-3">Navegación</h4>
              <ul className="space-y-2.5 text-sm">
                {NAV.map((n) => (
                  <li key={n.href}><Link href={n.href} className="text-white/80 hover:text-[#FCD34D] transition-colors">{n.label}</Link></li>
                ))}
                <li><Link href="/pedido/" className="text-white/80 hover:text-[#FCD34D] transition-colors">Seguir mi pedido</Link></li>
                <li><Link href="/privacidad/" className="text-white/80 hover:text-[#FCD34D] transition-colors">Privacidad</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-white/50 mb-3">Horario y Ubicación</h4>
              <p className="text-sm text-white/85 flex items-start gap-2 mb-2"><Clock className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" /> <span>{RESTAURANT.schedule.weekdays}<br />{RESTAURANT.schedule.weekends}</span></p>
              <p className="text-sm text-white/85 flex items-start gap-2 mb-3"><MapPin className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" /> {RESTAURANT.address}</p>
              <p className="text-xs font-bold text-[#4ADE80]">Delivery: {RESTAURANT.deliveryRange}</p>
            </div>
          </div>
          <div className="border-t border-white/10 py-4 px-4 text-center text-xs text-white/50">
            © {new Date().getFullYear()} {RESTAURANT.name} · Todos los derechos reservados · Hecho con cariño marino
          </div>
        </footer>
      </div>

      {/* Compact Non-Intrusive Floating Cangrejito Chef Button (hidden in owner panel /sello/) */}
      {!pathname.startsWith('/caja-bc-2026') && !pathname.startsWith('/sello') && !isCartOpen && !isAssistantOpen && !isReviewOpen && !lightboxItem && !quickViewItem && (
        <button
          type="button"
          onClick={() => { playTone('pop', soundEnabled); setIsAssistantOpen(true); }}
          aria-label="Abrir asistente Cangrejito Chef"
          className="fixed bottom-24 lg:bottom-5 right-3 sm:right-4 z-30 group flex items-center gap-2 p-1 lg:pl-1.5 lg:pr-3.5 lg:py-1.5 rounded-full bg-[#06203A]/95 hover:bg-[#0284C7] text-white shadow-xl border-2 border-[#38BDF8]/40 transition-all cursor-pointer"
        >
          <img src={IMAGES.mascot} alt="Cangrejito Chef" className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover ring-2 ring-[#FCD34D]" />
          <div className="hidden lg:block text-left">
            <span className="block text-[10px] text-[#FCD34D] font-bold leading-none">Asistente</span>
            <span className="block text-xs font-black leading-tight whitespace-nowrap">Cangrejito Chef</span>
          </div>
        </button>
      )}

      {/* Floating iOS Glass Dock (Mobile 5-Tab Navigation) */}
      <nav className="lg:hidden fixed bottom-3 left-3 right-3 z-40 rounded-[26px] bg-white/95 backdrop-blur-sm border border-[#0284C7]/20 p-1.5 grid grid-cols-5 gap-1 shadow-[0_10px_28px_rgba(6,32,58,0.14)]">
        {[
          { href: '/', label: 'Inicio', icon: Home },
          { href: '/carta/', label: 'Carta', icon: UtensilsCrossed },
          { href: '/promociones/', label: 'Promos', icon: Flame },
          { href: '/club/', label: 'Club', icon: Sparkles },
        ].map((t) => {
          const Icon = t.icon;
          const act = isActive(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              onClick={() => playTone('click', soundEnabled)}
              className={`tap-bounce flex flex-col items-center justify-center py-2 rounded-[20px] text-[10.5px] font-extrabold transition-all ${
                act
                  ? 'text-[#0284C7] bg-[#E0F2FE] shadow-inner'
                  : 'text-[#475569] hover:text-[#06203A]'
              }`}
            >
              <Icon className="w-[19px] h-[19px] mb-0.5" />{t.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => { playTone('cart', soundEnabled); setIsCartOpen(true); }}
          className="btn-ocean-motion tap-bounce relative flex flex-col items-center justify-center py-2 rounded-[20px] text-[10.5px] font-black text-white shadow-md cursor-pointer"
        >
          <ShoppingBag className="w-[19px] h-[19px] mb-0.5 text-white" />Pedido
          {totalItems > 0 && (
            <span className="absolute -top-1 right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#06203A] text-[#38BDF8] ring-2 ring-white text-[10px] font-black flex items-center justify-center animate-bounce">
              {totalItems}
            </span>
          )}
        </button>
      </nav>

      {/* Toast Notification (properly centered on narrow mobile screens) */}
      {toast && (
        <div className="fixed top-20 sm:top-24 inset-x-3 z-50 flex justify-center pointer-events-none">
          <div className="max-w-full sm:max-w-md px-4 sm:px-5 py-2.5 rounded-full bg-[#0A2239] text-white text-xs sm:text-sm font-extrabold shadow-2xl flex items-center gap-2 border border-white/15 animate-pop-in pointer-events-auto">
            <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" /> <span className="truncate">{toast}</span>
          </div>
        </div>
      )}

      {/* SIDE-BY-SIDE CANGREJITO CHEF ASSISTANT MODAL */}
      {isAssistantOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-2 sm:p-4">
          <div className="absolute inset-0 bg-[#06182B]/70 backdrop-blur-sm" onClick={() => setIsAssistantOpen(false)} />
          <div className="relative w-full max-w-4xl h-[90dvh] max-h-[720px] bg-white rounded-[24px] sm:rounded-[28px] overflow-hidden shadow-2xl flex flex-col border border-[#0A2239]/15 animate-pop-in">
            <div className="bg-gradient-to-r from-[#06182B] via-[#0B2542] to-[#12385E] text-white px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <img src={IMAGES.mascot} alt="Cangrejito Chef" className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl object-cover ring-2 ring-[#FCD34D] shrink-0" />
                <div className="min-w-0">
                  <h3 className="font-black text-sm sm:text-lg flex items-center gap-2">
                    Cangrejito Chef <span className="px-2 py-0.5 rounded-full bg-[#16A34A] text-[10px] font-extrabold">En línea</span>
                  </h3>
                  <p className="text-[11px] sm:text-xs text-white/75 truncate">Toca una duda rápida o pregúntame por cualquier plato</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAssistantOpen(false)}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 flex flex-col sm:grid sm:grid-cols-[240px_1fr]">
              <aside className="bg-[#FFF9F2] border-b sm:border-b-0 sm:border-r border-[#0A2239]/10 flex flex-col shrink-0 sm:min-h-0">
                <div className="px-3.5 sm:px-3 py-2 sm:py-3 border-b border-[#0A2239]/10 bg-[#FFF3E6] flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#0284C7] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" /> Elige tu consulta
                    </p>
                    <p className="hidden sm:block text-[11px] text-[#64748B] mt-0.5">Respuesta instantánea en 1 toque</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTopicsMobile((v) => !v)}
                    className="sm:hidden px-2.5 py-1 rounded-full bg-white border border-[#0A2239]/15 text-[10px] font-black text-[#0A2239] cursor-pointer"
                  >
                    {showTopicsMobile ? 'Ocultar ▲' : 'Ver opciones ▼'}
                  </button>
                </div>
                <div className={`${showTopicsMobile ? 'grid' : 'hidden'} sm:flex grid-cols-2 sm:flex-col sm:flex-1 max-h-[38vh] sm:max-h-none overflow-y-auto px-2.5 py-2 sm:p-2 gap-1.5`}>
                  {ASSISTANT_TOPICS.map((topic, idx) => {
                    const active = activeTopicId === topic.id;
                    const isOddLast = ASSISTANT_TOPICS.length % 2 === 1 && idx === ASSISTANT_TOPICS.length - 1;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => selectTopic(topic)}
                        className={`${isOddLast ? 'col-span-2 sm:col-span-1' : ''} w-full text-left px-2.5 py-2 sm:px-3 sm:py-2.5 rounded-xl sm:rounded-2xl border text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer flex items-center justify-between gap-1.5 ${
                          active
                            ? 'bg-[#0A2239] text-white border-[#0A2239] shadow-md'
                            : 'bg-white text-[#0A2239] border-[#0A2239]/12 hover:border-[#0284C7] hover:bg-[#FFF5EE]'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 leading-tight min-w-0">
                          <TopicIcon3D id={topic.id} className="w-4 h-4 shrink-0" />
                          <span className="truncate sm:whitespace-normal">{topic.shortLabel}</span>
                        </span>
                        <ChevronRight className={`w-3.5 h-3.5 shrink-0 hidden sm:block ${active ? 'text-[#FCD34D]' : 'text-[#94A3B8]'}`} />
                      </button>
                    );
                  })}
                </div>
              </aside>

              <div className="flex flex-col min-h-0 bg-gradient-to-b from-[#FFFFFF] to-[#FFFBF5]">
                <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3.5">
                  {chatMsgs.map((m, i) => (
                    <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                      <div className={`max-w-[94%] sm:max-w-[85%] rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm leading-relaxed shadow-sm ${
                        m.from === 'user'
                          ? 'bg-[#0284C7] text-white font-bold rounded-br-sm'
                          : 'bg-white text-[#0A2239] border border-[#0A2239]/10 rounded-bl-sm'
                      }`}>
                        <p>{m.text}</p>
                        {(m.action || m.secondaryAction) && (
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {m.action && (
                              <button
                                type="button"
                                onClick={() => handleAssistantAction(m.action)}
                                className="px-3 py-2 rounded-xl bg-[#0A2239] hover:bg-[#0284C7] text-white text-xs font-extrabold transition-colors cursor-pointer"
                              >
                                {m.action.label}
                              </button>
                            )}
                            {m.secondaryAction && (
                              <button
                                type="button"
                                onClick={() => handleAssistantAction(m.secondaryAction)}
                                className="px-3 py-2 rounded-xl bg-[#FFF3E8] hover:bg-[#FFE4CE] text-[#0284C7] text-xs font-extrabold transition-colors cursor-pointer"
                              >
                                {m.secondaryAction.label}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                <form
                  onSubmit={(e) => { e.preventDefault(); replyBot(chatInput); }}
                  className="p-2.5 sm:p-4 bg-white border-t border-[#0A2239]/10 flex gap-2 shrink-0"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        replyBot(chatInput);
                      }
                    }}
                    placeholder="Pregunta por Leche de Tigre, Dúos..."
                    className="flex-1 min-w-0 h-11 px-3.5 sm:px-4 rounded-xl border border-[#0A2239]/15 bg-[#F5FBFF] text-sm focus:outline-none focus:border-[#0284C7]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 sm:px-4 h-11 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold flex items-center gap-1.5 cursor-pointer shadow shrink-0"
                  >
                    <Send className="w-4 h-4" /> <span className="hidden sm:inline text-sm">Enviar</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* QUICK-VIEW DISH CUSTOMIZER BOTTOM SHEET */}
      {quickViewItem && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-[#06182B]/70 backdrop-blur-sm" onClick={() => setQuickViewItem(null)} />
          <div className="relative w-full max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] overflow-hidden shadow-2xl border-t sm:border border-[#0A2239]/10 animate-sheet-up sm:animate-pop-in max-h-[90vh] overflow-y-auto pb-[env(safe-area-inset-bottom)]">
            <div className="sm:hidden flex justify-center pt-2.5 pb-1.5 bg-white sticky top-0 z-10">
              <span className="w-11 h-1.5 rounded-full bg-[#0A2239]/20" />
            </div>
            <div className="relative aspect-[16/10] bg-[#0A2239]/10">
              <img src={getDishImage(quickViewItem)} alt={quickViewItem.name} className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setQuickViewItem(null)}
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite(quickViewItem.id)}
                className={`absolute top-3 left-3 px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow ${favorites.includes(quickViewItem.id) ? 'bg-[#0284C7] text-white' : 'bg-white/95 text-[#0A2239]'}`}
              >
                <Heart className={`w-3.5 h-3.5 ${favorites.includes(quickViewItem.id) ? 'fill-current' : ''}`} />
                {favorites.includes(quickViewItem.id) ? 'En favoritos' : 'Guardar'}
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3 mb-2">
                <h3 className="font-black text-xl sm:text-2xl text-[#0A2239]">{quickViewItem.name}</h3>
                <span className="font-black text-xl sm:text-2xl text-[#0284C7] tabular-nums shrink-0">
                  {formatPEN(getItemDetails(quickViewItem, qvVariant).price)}
                </span>
              </div>
              <p className="text-sm text-[#475569] leading-relaxed mb-5">{quickViewItem.description}</p>

              {quickViewItem.variants && (
                <div className="mb-5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] mb-2">Presentación:</p>
                  <div className="grid grid-cols-2 gap-2">
                    {quickViewItem.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => { setQvVariant(v.id); playTone('click', soundEnabled); }}
                        className={`p-3 rounded-2xl border text-xs font-extrabold cursor-pointer transition-all ${qvVariant === v.id ? 'bg-[#0A2239] text-white border-[#0A2239]' : 'bg-[#F5FBFF] text-[#0A2239] border-[#0A2239]/15'}`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {quickViewItem.customizableSpice && (
                <div className="mb-5">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] mb-2">Nivel de picante:</p>
                  <div className="grid grid-cols-3 gap-2">
                    {SPICE_LEVELS.map((sp) => (
                      <button
                        key={sp.id}
                        type="button"
                        onClick={() => { setQvSpice(sp.label); playTone('click', soundEnabled); }}
                        className={`p-2.5 rounded-2xl border text-xs font-extrabold cursor-pointer transition-all ${qvSpice === sp.label ? 'bg-[#0284C7] text-white border-[#0284C7] shadow' : 'bg-[#F5FBFF] text-[#0A2239] border-[#0A2239]/15'}`}
                      >
                        {sp.emoji} {sp.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#64748B] mb-1.5">Nota para cocina (opcional):</p>
                <input
                  value={qvNote}
                  onChange={(e) => setQvNote(e.target.value)}
                  placeholder="Ej: Sin cebolla, extra cancha, ají aparte..."
                  className="w-full h-11 px-4 rounded-2xl border border-[#0A2239]/15 bg-[#F5FBFF] text-sm"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCart(quickViewItem, qvVariant, quickViewItem.customizableSpice ? qvSpice : '', qvNote.trim());
                  setQuickViewItem(null);
                }}
                className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-[#0284C7] to-[#0891B2] hover:from-[#0369A1] hover:to-[#b83714] text-white font-black text-base flex items-center justify-center gap-2 shadow-xl shadow-[#0284C7]/25 cursor-pointer"
              >
                <Plus className="w-5 h-5" /> Agregar al pedido · {formatPEN(getItemDetails(quickViewItem, qvVariant).price)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GALLERY LIGHTBOX CAROUSEL MODAL */}
      {lightboxItem && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4">
          <div className="absolute inset-0 bg-[#04101E]/90 backdrop-blur-md" onClick={() => setLightboxItem(null)} />
          <div
            className="relative w-full max-w-2xl bg-[#0A2239] rounded-[28px] overflow-hidden shadow-2xl border border-white/15 animate-pop-in"
            onTouchStart={(e) => { swipeStartXRef.current = e.touches?.[0]?.clientX ?? null; }}
            onTouchEnd={(e) => {
              const startX = swipeStartXRef.current;
              const endX = e.changedTouches?.[0]?.clientX ?? null;
              swipeStartXRef.current = null;
              if (startX !== null && endX !== null) {
                const diff = startX - endX;
                if (diff > 45) stepLightbox(1);
                else if (diff < -45) stepLightbox(-1);
              }
            }}
          >
            <div className="relative bg-black/40">
              <img src={lightboxItem.image} alt={lightboxItem.title} className="w-full max-h-[60vh] object-cover" />
              {lightboxIndex >= 0 && (
                <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-black/65 text-white text-xs font-black backdrop-blur-md">
                  {lightboxIndex + 1} / {GALLERY_ITEMS.length}
                </span>
              )}
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Cerrar foto"
                className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => stepLightbox(-1)}
                aria-label="Foto anterior"
                className="absolute left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/65 hover:bg-[#0284C7] text-white flex items-center justify-center shadow-lg transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() => stepLightbox(1)}
                aria-label="Foto siguiente"
                className="absolute right-2.5 sm:right-3.5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/65 hover:bg-[#0284C7] text-white flex items-center justify-center shadow-lg transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
            <div className="p-4 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div className="min-w-0">
                <h4 className="font-black text-lg sm:text-xl leading-tight">{lightboxItem.title}</h4>
                <p className="text-xs sm:text-sm text-white/75 mt-0.5">{lightboxItem.caption}</p>
              </div>
              {lightboxItem.dishId && (
                <button
                  type="button"
                  onClick={() => {
                    const d = ALL_CATALOG.find((x) => x.id === lightboxItem.dishId);
                    if (d) addToCart(d);
                    setLightboxItem(null);
                  }}
                  className="shrink-0 px-5 py-3 rounded-2xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-extrabold text-sm cursor-pointer"
                >
                  + Pedir este plato
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5-STAR GOOGLE REVIEW MODAL */}
      {isReviewOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4">
          <div className="absolute inset-0 bg-[#04101E]/80 backdrop-blur-sm" onClick={() => setIsReviewOpen(false)} />
          <div className="relative w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-[28px] shadow-2xl animate-pop-in">
            <button
              type="button"
              onClick={() => setIsReviewOpen(false)}
              aria-label="Cerrar reseñas"
              className="sticky top-3 float-right mr-3 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#0A2239] shadow-lg flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <ReviewWidget compact />
          </div>
        </div>
      )}

      {/* CART DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[70] flex justify-end">
          <div className="absolute inset-0 bg-[#06182B]/65 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          <aside className="relative w-full max-w-md bg-[#F5FBFF] h-full flex flex-col shadow-2xl animate-pop-in">
            <div className="p-4 sm:p-5 bg-[#0A2239] text-white flex items-center justify-between">
              <div>
                <h2 className="font-black text-lg">Tu Pedido ({totalItems})</h2>
                <p className="text-xs text-white/70">Sin pagos online · Confirmas directo por WhatsApp</p>
              </div>
              <button type="button" onClick={() => setIsCartOpen(false)} className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {!cart.length ? (
                <div className="text-center py-10">
                  <img src={IMAGES.mascot} alt="Vacío" className="w-24 h-24 rounded-3xl mx-auto mb-3 object-cover shadow" />
                  <p className="font-black text-lg mb-1">Tu pedido está vacío</p>
                  <p className="text-sm text-[#64748B] mb-5">Agrega tus platos favoritos o un Dúo/Trío con Chicha GRATIS.</p>
                  <div className="flex flex-col sm:flex-row gap-2.5 justify-center mb-5">
                    <Link
                      href="/carta/"
                      onClick={() => { setIsCartOpen(false); playTone('click', soundEnabled); }}
                      className="px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-black shadow"
                    >
                      🍽️ Ver la Carta
                    </Link>
                    <Link
                      href="/promociones/"
                      onClick={() => { setIsCartOpen(false); playTone('click', soundEnabled); }}
                      className="px-4 py-2.5 rounded-xl bg-[#0A2239] hover:bg-[#13385C] text-white text-xs font-black shadow"
                    >
                      🎁 Ver Promos
                    </Link>
                  </div>
                  {orderHistory.length > 0 && (
                    <div className="text-left bg-white p-4 rounded-2xl border border-[#0A2239]/10">
                      <p className="text-xs font-extrabold uppercase text-[#64748B] mb-2">Repetir último pedido</p>
                      {orderHistory.map((h) => (
                        <button key={h.id} type="button" onClick={() => { setCart(h.items); playTone('pop', soundEnabled); }} className="w-full text-left p-2.5 rounded-xl hover:bg-[#F5FBFF] border border-[#0A2239]/10 mb-2 flex justify-between items-center text-xs cursor-pointer">
                          <span>{h.date} · {h.items.length} ítems</span>
                          <span className="font-black text-[#0284C7]">{formatPEN(h.subtotal)}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {cart.map((c) => (
                    <div key={c.key} className="bg-white p-3.5 rounded-2xl border border-[#0A2239]/10 flex gap-3 items-center shadow-sm">
                      <img src={c.image} alt={c.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-extrabold text-sm truncate">{c.name}</p>
                        {(c.variantLabel || c.spiceLabel || c.customNote) && (
                          <p className="text-[11px] text-[#64748B] leading-snug">
                            {[c.variantLabel, c.spiceLabel, c.customNote].filter(Boolean).join(' · ')}
                          </p>
                        )}
                        <p className="font-black text-sm text-[#0284C7] tabular-nums mt-0.5">{formatPEN(c.price * c.qty)}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-[#F5FBFF] border border-[#0A2239]/10 rounded-xl p-1 shrink-0">
                        <button type="button" onClick={() => updateQty(c.key, -1)} className="w-7 h-7 rounded-lg hover:bg-white flex items-center justify-center cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
                        <span className="w-6 text-center text-xs font-black tabular-nums">{c.qty}</span>
                        <button type="button" onClick={() => updateQty(c.key, 1)} className="w-7 h-7 rounded-lg bg-[#0284C7] text-white flex items-center justify-center cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ))}

                  {freeChichas > 0 && (
                    <div className="p-3.5 rounded-2xl bg-[#16A34A]/10 border border-[#16A34A]/25 text-xs font-extrabold text-[#15803D]">
                      🎁 ¡Promo aplicada! Incluye {freeChichas} Chicha(s) Morada(s) GRATIS.
                    </div>
                  )}

                  {/* Alibaba-style Single-Order Tiered Cupos with Live Stock & Reclamar Cupo */}
                  {(() => {
                    const liveTiers = autoTierInfo?.tiers || ORDER_DISCOUNT_TIERS;
                    const active = autoTierInfo?.activeTier;
                    const next = autoTierInfo?.nextTier;
                    const rem = autoTierInfo?.remaining || 0;
                    const targetMin = next ? next.min : (active?.min || 500);
                    const pct = next
                      ? Math.min(100, Math.round((subtotal / targetMin) * 100))
                      : (active ? 100 : 0);
                    return (
                      <div className="bg-gradient-to-br from-[#F0F9FF] to-[#FFFFFF] p-3.5 rounded-2xl border border-[#0284C7]/25 space-y-2.5 shadow-sm">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-black text-[#06203A] flex items-center gap-1.5">
                            🎟️ Cupos de ahorro por pedido
                          </p>
                          {active && autoTierClaimed && !usingManualCoupon ? (
                            <span className="px-2 py-0.5 rounded-full bg-[#16A34A] text-white text-[10px] font-black tabular-nums shrink-0">
                              ✓ - {formatPEN(active.discount)} reclamado
                            </span>
                          ) : active && !usingManualCoupon ? (
                            <span className="px-2 py-0.5 rounded-full bg-[#0284C7] text-white text-[10px] font-black shrink-0">
                              ¡Cupo listo!
                            </span>
                          ) : (
                            <span className="text-[11px] font-extrabold text-[#0284C7] tabular-nums shrink-0">
                              {pct}%
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] font-bold text-[#0A2239] leading-snug">
                          {usingManualCoupon
                            ? `Tu cupón ${appliedCoupon?.code} te da un ahorro mayor (-${formatPEN(couponDiscount)}) en este pedido.`
                            : !active && !next
                              ? 'Los cupos de ahorro de hoy se agotaron por ahora.'
                              : !active
                                ? <>¡Agrega <span className="text-[#0284C7] font-black">{formatPEN(rem)}</span> más en este pedido para reclamar tu cupo de <span className="text-[#16A34A] font-black">-{formatPEN(next.discount)}</span>!</>
                                : !autoTierClaimed
                                  ? <>¡Llegaste al monto! Toca abajo para reclamar tu cupo de <span className="text-[#16A34A] font-black">-{formatPEN(active.discount)}</span> ({active.remaining} disponibles).</>
                                  : next
                                    ? <>¡Cupo <span className="text-[#16A34A] font-black">-{formatPEN(active.discount)}</span> reclamado! Agrega <span className="text-[#0284C7] font-black">{formatPEN(rem)}</span> más para subir a <span className="text-[#16A34A] font-black">-{formatPEN(next.discount)}</span>.</>
                                    : <>🏆 ¡Cupo máximo de <span className="text-[#16A34A] font-black">-{formatPEN(active.discount)}</span> reclamado en este pedido!</>}
                        </p>

                        {active && !autoTierClaimed && !usingManualCoupon && (
                          <button
                            type="button"
                            onClick={claimAutoTierCupo}
                            className="w-full py-2.5 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] active:scale-[0.98] text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-transform"
                          >
                            🎟️ Reclamar cupo (-{formatPEN(active.discount)}) · Quedan {active.remaining}
                          </button>
                        )}

                        <div className="h-2 rounded-full bg-[#0284C7]/15 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${active ? 'bg-gradient-to-r from-[#06B6D4] to-[#16A34A]' : 'bg-gradient-to-r from-[#38BDF8] to-[#0284C7]'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="grid grid-cols-4 gap-1.5">
                          {liveTiers.map((t) => {
                            const left = Number(t.remaining ?? 0);
                            const soldOut = t.active === false || left <= 0;
                            const unlocked = !soldOut && subtotal >= Number(t.min || 0);
                            const isCurrent = active?.code === t.code && !usingManualCoupon;
                            return (
                              <div
                                key={t.code}
                                className={`px-1 py-1.5 rounded-xl text-center border text-[10px] leading-tight transition-colors ${
                                  soldOut
                                    ? 'bg-[#F1F5F9] text-[#94A3B8] border-[#CBD5E1] line-through font-bold'
                                    : isCurrent && autoTierClaimed
                                      ? 'bg-[#16A34A] text-white border-[#15803D] font-black shadow-xs'
                                      : isCurrent
                                        ? 'bg-[#0284C7] text-white border-[#0369A1] font-black'
                                        : unlocked
                                          ? 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC] font-extrabold'
                                          : 'bg-white text-[#475569] border-[#0A2239]/10 font-bold'
                                }`}
                              >
                                <div className="tabular-nums">S/{t.min}</div>
                                <div className="tabular-nums">-S/{t.discount}</div>
                                <div className="text-[9px] opacity-85 tabular-nums mt-0.5">
                                  {soldOut ? 'Agotado' : `${left} cupos`}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <p className="text-[10px] text-[#64748B] font-semibold flex items-center justify-between gap-2">
                          <span>1 cupo por pedido único · No acumulable.</span>
                          <Link href="/privacidad/#terminos" onClick={() => setIsCartOpen(false)} className="text-[#0284C7] font-extrabold underline shrink-0">Ver términos</Link>
                        </p>
                      </div>
                    );
                  })()}

                  {/* Neon Live Coupon Box */}
                  <div className="bg-white p-3.5 rounded-2xl border border-[#0A2239]/10 space-y-2">
                    <p className="text-xs font-black text-[#0A2239] flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-[#0284C7]" /> ¿Tienes un cupón de descuento?
                    </p>
                    {appliedCoupon ? (
                      <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F0FDF4] border border-[#86EFAC] text-xs font-extrabold text-[#166534]">
                        <span>Cupón {appliedCoupon.code} (-{formatPEN(couponDiscount)})</span>
                        <button type="button" onClick={() => { setAppliedCoupon(null); setCouponMsg(''); }} className="text-[#DC2626] hover:underline cursor-pointer">Quitar</button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          placeholder="Ej: JICAMARCA5"
                          className="flex-1 h-10 px-3 rounded-xl border border-[#0A2239]/15 bg-[#F5FBFF] text-xs font-bold uppercase"
                        />
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={couponBusy}
                          className="px-3.5 h-10 rounded-xl bg-[#0A2239] hover:bg-[#0284C7] text-white text-xs font-extrabold cursor-pointer shrink-0"
                        >
                          {couponBusy ? '...' : 'Aplicar'}
                        </button>
                      </div>
                    )}
                    {couponMsg && !appliedCoupon && <p className="text-[11px] font-bold text-[#DC2626]">{couponMsg}</p>}
                  </div>

                  {/* VIP Stamp Progress Upsell Meter */}
                  {(() => {
                    const toOne = Math.max(0, 20 - finalTotal);
                    const toTwo = Math.max(0, 50 - finalTotal);
                    const pct = finalTotal < 20
                      ? Math.min(100, Math.round((finalTotal / 20) * 100))
                      : Math.min(100, Math.round((finalTotal / 50) * 100));
                    return (
                      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#0A2239] to-[#12365A] text-white space-y-2 shadow-sm">
                        <div className="flex items-center justify-between gap-2 text-xs font-black">
                          <span>
                            {finalTotal < 20
                              ? `⭐ Te faltan ${formatPEN(toOne)} para ganar +1 sello VIP`
                              : finalTotal < 50
                                ? `⭐ ¡+1 sello asegurado! Te faltan ${formatPEN(toTwo)} para +2 sellos`
                                : '🏆 ¡DOBLE SELLO VIP (+2 sellos) asegurado!'}
                          </span>
                          <span className="text-[#FCD34D] tabular-nums shrink-0">
                            {finalTotal >= 50 ? '2/2 ⭐' : finalTotal >= 20 ? '1/2 ⭐' : `${pct}%`}
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${finalTotal >= 50 ? 'bg-[#4ADE80]' : 'bg-gradient-to-r from-[#F59E0B] to-[#FCD34D]'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })()}

                  {/* Context-Aware Smart Cart Upsell */}
                  {(() => {
                    const hasChicha = cart.some((c) => c.id === 'chicha-morada');
                    const hasChicharron = cart.some((c) => c.id === 'chicharron-pota');
                    const hasLeche = cart.some((c) => c.id === 'leche-de-tigre');
                    const suggestions = [];
                    if (totalItems >= 2) {
                      if (!hasChicha) suggestions.push({ id: 'chicha-morada', vId: 'jarra-1l', label: '+ Jarra Chicha 1L (S/ 10)' });
                      if (!hasChicharron) suggestions.push({ id: 'chicharron-pota', vId: null, label: '+ Chicharrón de Pota (S/ 15)' });
                      if (!hasLeche) suggestions.push({ id: 'leche-de-tigre', vId: null, label: '+ Leche de Tigre (S/ 12)' });
                    } else {
                      if (!hasChicha) suggestions.push({ id: 'chicha-morada', vId: 'personal', label: '+ Chicha Personal (S/ 2)' });
                      if (!hasLeche) suggestions.push({ id: 'leche-de-tigre', vId: null, label: '+ Leche de Tigre (S/ 12)' });
                      if (!hasChicharron) suggestions.push({ id: 'chicharron-pota', vId: null, label: '+ Chicharrón de Pota (S/ 15)' });
                    }
                    if (!suggestions.length) return null;
                    return (
                      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF7ED] to-[#FEF3C7] border border-[#F59E0B]/30 space-y-2">
                        <p className="text-xs font-black text-[#0A2239]">
                          {totalItems >= 2 ? '🔥 Ideal para compartir en tu pedido:' : '🍋 ¿Completas tu plato con algo heladito o crocante?'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {suggestions.slice(0, 3).map((s) => (
                            <button
                              key={`${s.id}-${s.vId || 'base'}`}
                              type="button"
                              onClick={() => { const item = ALL_CATALOG.find((x) => x.id === s.id); if (item) addToCart(item, s.vId); }}
                              className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#0A2239] hover:text-white border border-[#0A2239]/15 text-[11px] font-extrabold cursor-pointer transition-colors"
                            >
                              {s.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })()}

                  <div className="bg-white p-4 rounded-2xl border border-[#0A2239]/10 space-y-3.5 shadow-sm">
                    <p className="font-black text-sm text-[#0A2239]">¿Cómo recibes tu pedido?</p>
                    <div className={`grid ${customer.tableNumber ? 'grid-cols-3' : 'grid-cols-2'} gap-2`}>
                      <button type="button" onClick={() => setCustomer((p) => ({ ...p, deliveryType: 'delivery' }))} className={`py-2.5 px-2 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center justify-center gap-1 ${customer.deliveryType === 'delivery' ? 'bg-[#0A2239] text-white border-[#0A2239] shadow' : 'bg-[#F5FBFF] border-[#0A2239]/15'}`}>
                        <Scooter3D className="w-4 h-4" /> Delivery
                      </button>
                      <button type="button" onClick={() => setCustomer((p) => ({ ...p, deliveryType: 'pickup' }))} className={`py-2.5 px-2 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center justify-center gap-1 ${customer.deliveryType === 'pickup' ? 'bg-[#0A2239] text-white border-[#0A2239] shadow' : 'bg-[#F5FBFF] border-[#0A2239]/15'}`}>
                        <Store3D className="w-4 h-4" /> Recojo
                      </button>
                      {customer.tableNumber && (
                        <button type="button" onClick={() => setCustomer((p) => ({ ...p, deliveryType: 'mesa' }))} className={`py-2.5 px-2 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center justify-center gap-1 ${customer.deliveryType === 'mesa' ? 'bg-[#16A34A] text-white border-[#16A34A] shadow' : 'bg-[#F5FBFF] border-[#0A2239]/15'}`}>
                          <Utensils className="w-3.5 h-3.5" /> {customer.tableNumber?.startsWith('Reserva') ? 'En mesa' : `Mesa ${customer.tableNumber}`}
                        </button>
                      )}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-extrabold uppercase text-[#64748B] mb-1">Tu nombre *</label>
                        <input
                          ref={nameInputRef}
                          value={customer.name}
                          onChange={(e) => { setCustomer((p) => ({ ...p, name: e.target.value })); if (formErr?.field === 'name') setFormErr(null); }}
                          placeholder="Ej: Carlos Mendoza"
                          className={`w-full h-11 px-3.5 rounded-xl border bg-[#F5FBFF] text-sm ${formErr?.field === 'name' ? 'border-[#DC2626] ring-2 ring-[#DC2626]/20' : 'border-[#0A2239]/15'}`}
                        />
                        {formErr?.field === 'name' && <p className="text-xs font-bold text-[#DC2626] mt-1">{formErr.message}</p>}
                      </div>
                      <div>
                        <label className="block text-[11px] font-extrabold uppercase text-[#64748B] mb-1">Celular (para sellos)</label>
                        <input
                          type="tel"
                          inputMode="numeric"
                          value={customer.phone}
                          onChange={(e) => setCustomer((p) => ({ ...p, phone: e.target.value }))}
                          placeholder="Ej: 987654321"
                          className="w-full h-11 px-3.5 rounded-xl border border-[#0A2239]/15 bg-[#F5FBFF] text-sm"
                        />
                      </div>
                    </div>

                    {customer.deliveryType === 'mesa' && customer.tableNumber ? (
                      <div className="p-3 rounded-xl bg-[#F0FDF4] border border-[#16A34A]/25 text-xs text-[#166534]">
                        <p className="font-extrabold">🪑 {customer.tableNumber?.startsWith('Reserva') ? 'Reserva en mesa en local' : `Atención en Mesa ${customer.tableNumber}`} (sin costo de envío).</p>
                      </div>
                    ) : customer.deliveryType === 'delivery' ? (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] font-extrabold uppercase text-[#64748B] mb-1">Dirección exacta *</label>
                          <input
                            ref={addressInputRef}
                            value={customer.address}
                            onChange={(e) => { setCustomer((p) => ({ ...p, address: e.target.value })); if (formErr?.field === 'address') setFormErr(null); }}
                            placeholder="Mz., Lt., Calle o Sector (Anexo 8)"
                            className={`w-full h-11 px-3.5 rounded-xl border bg-[#F5FBFF] text-sm ${formErr?.field === 'address' ? 'border-[#DC2626] ring-2 ring-[#DC2626]/20' : 'border-[#0A2239]/15'}`}
                          />
                          {formErr?.field === 'address' && <p className="text-xs font-bold text-[#DC2626] mt-1">{formErr.message}</p>}
                          <button
                            type="button"
                            onClick={captureGps}
                            disabled={gpsLoading}
                            className={`mt-2 w-full min-h-[42px] px-3.5 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                              customer.gpsUrl
                                ? 'bg-[#F0FDF4] border-[#16A34A] text-[#15803D]'
                                : 'bg-[#0A2239]/5 hover:bg-[#0A2239]/10 border-[#0A2239]/15 text-[#0A2239]'
                            }`}
                          >
                            <MapPin className="w-4 h-4 text-[#0284C7]" />
                            {gpsLoading ? 'Obteniendo GPS...' : customer.gpsUrl ? 'Ubicación GPS adjunta ✓ (Actualizar)' : 'Adjuntar mi ubicación GPS (para llegar exacto)'}
                          </button>
                        </div>
                        <div>
                          <label className="block text-[11px] font-extrabold uppercase text-[#64748B] mb-1">Referencia para llegar rápido (opcional)</label>
                          <input value={customer.reference} onChange={(e) => setCustomer((p) => ({ ...p, reference: e.target.value }))} placeholder="Ej: Frente a la loza, casa portón azul..." className="w-full h-11 px-3.5 rounded-xl border border-[#0A2239]/15 bg-[#F5FBFF] text-sm" />
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {[
                              'Frente a la loza deportiva, portón azul',
                              'A 2 cuadras del paradero, tienda esquina',
                              'Portón negro, llamar al llegar',
                            ].map((ex) => (
                              <button key={ex} type="button" onClick={() => setCustomer((p) => ({ ...p, reference: ex }))} className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#FFF3E8] hover:bg-[#FFE4CE] text-[#B45309] cursor-pointer">
                                + {ex}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 rounded-xl bg-[#F0FDF4] border border-[#16A34A]/25 text-xs text-[#166534] space-y-1">
                        <p className="font-extrabold">Recojo gratis en tienda:</p>
                        <p>{RESTAURANT.address}</p>
                      </div>
                    )}

                    {hasCausa && (
                      <div>
                        <label className="block text-xs font-bold text-[#0284C7] mb-1">Fecha de entrega para Causa Acevichada *</label>
                        <input ref={causaDateRef} type="date" value={customer.causaDate} onChange={(e) => setCustomer((p) => ({ ...p, causaDate: e.target.value }))} className="w-full h-11 px-3.5 rounded-xl border border-[#0284C7]/40 text-sm" />
                        {formErr?.field === 'causaDate' && <p className="text-xs font-bold text-[#DC2626] mt-1">{formErr.message}</p>}
                      </div>
                    )}

                    {(() => {
                      const rawSlot = customer.scheduledSlot || '';
                      const isSat = rawSlot.startsWith('Sábado');
                      const isSun = rawSlot.startsWith('Domingo');
                      const activeDay = isSat ? 'Sábado' : isSun ? 'Domingo' : (openStatus.isOpen ? 'Ahora' : 'Sábado');
                      const activeHour = rawSlot.includes('·') ? rawSlot.split('·')[1].trim() : '1:00 p. m.';
                      const HOURS = [
                        'Apenas abran (9:30 a. m.)',
                        '10:00 a. m.',
                        '11:00 a. m.',
                        '12:00 p. m.',
                        '1:00 p. m.',
                        '2:00 p. m.',
                        '3:00 p. m.',
                        '4:00 p. m.',
                        '5:00 p. m.',
                      ];
                      const pickDay = (day) => {
                        playTone('click', soundEnabled);
                        if (day === 'Ahora') {
                          setCustomer((p) => ({ ...p, scheduledSlot: '' }));
                        } else {
                          setCustomer((p) => ({ ...p, scheduledSlot: `${day} · ${activeHour}` }));
                        }
                      };
                      const pickHour = (hr) => {
                        const d = activeDay === 'Domingo' ? 'Domingo' : 'Sábado';
                        setCustomer((p) => ({ ...p, scheduledSlot: `${d} · ${hr}` }));
                      };
                      return (
                        <div className="space-y-2">
                          <label className="block text-[11px] font-extrabold uppercase text-[#64748B]">
                            📅 ¿Para cuándo lo quieres? {!openStatus.isOpen && <span className="text-[#0284C7]">(Reserva Finde)</span>}
                          </label>
                          <div className={`grid gap-1.5 ${openStatus.isOpen ? 'grid-cols-3' : 'grid-cols-2'}`}>
                            {openStatus.isOpen && (
                              <button
                                type="button"
                                onClick={() => pickDay('Ahora')}
                                className={`py-2 px-2 rounded-xl text-xs font-extrabold border cursor-pointer transition-all ${
                                  activeDay === 'Ahora'
                                    ? 'bg-[#0A2239] text-[#FCD34D] border-[#0A2239] shadow-sm'
                                    : 'bg-[#F5FBFF] text-[#0A2239] border-[#0A2239]/15 hover:border-[#0284C7]'
                                }`}
                              >
                                ⚡ Ahora mismo
                              </button>
                            )}
                            {['Sábado', 'Domingo'].map((day) => (
                              <button
                                key={day}
                                type="button"
                                onClick={() => pickDay(day)}
                                className={`py-2 px-2 rounded-xl text-xs font-extrabold border cursor-pointer transition-all ${
                                  activeDay === day
                                    ? 'bg-[#0A2239] text-[#FCD34D] border-[#0A2239] shadow-sm'
                                    : 'bg-[#F5FBFF] text-[#0A2239] border-[#0A2239]/15 hover:border-[#0284C7]'
                                }`}
                              >
                                📅 {day}
                              </button>
                            ))}
                          </div>
                          {activeDay !== 'Ahora' && (
                            <select
                              value={HOURS.includes(activeHour) ? activeHour : '1:00 p. m.'}
                              onChange={(e) => pickHour(e.target.value)}
                              aria-label="Hora aproximada de entrega o recojo"
                              className="w-full h-10 px-3 rounded-xl border border-[#0A2239]/20 bg-[#F5FBFF] text-xs font-extrabold text-[#0A2239]"
                            >
                              {HOURS.map((hr) => (
                                <option key={hr} value={hr}>
                                  🕒 {activeDay} · {hr}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>
                      );
                    })()}

                    <div>
                      <label className="block text-[11px] font-extrabold uppercase text-[#64748B] mb-1">Método de pago</label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {RESTAURANT.paymentMethods.map((pm) => (
                          <button key={pm} type="button" onClick={() => setCustomer((p) => ({ ...p, payment: pm }))} className={`py-2 rounded-xl text-[11px] font-extrabold border cursor-pointer ${customer.payment === pm ? 'bg-[#0284C7] text-white border-[#0284C7]' : 'bg-[#F5FBFF] border-[#0A2239]/15'}`}>{pm}</button>
                        ))}
                      </div>
                      {(customer.payment === 'Yape' || customer.payment === 'Plin') && (() => {
                        const isYape = customer.payment === 'Yape';
                        const qrSrc = isYape ? storeSettings?.imageOverrides?.yape_qr : storeSettings?.imageOverrides?.plin_qr;
                        return (
                          <div className={`mt-2 p-3 rounded-2xl border space-y-2.5 ${isYape ? 'bg-[#FAF5FF] border-[#D8B4FE] text-[#581C87]' : 'bg-[#F0FDFA] border-[#99F6E4] text-[#115E59]'}`}>
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[11px] font-black">
                                  {isYape ? '💜 Yapea' : '🩵 Plinea'} {formatPEN(finalTotal)} al {RESTAURANT.phoneDisplay}
                                </p>
                                <p className="text-[10px] font-bold opacity-80 truncate">Titular: {RESTAURANT.name} · Envía captura por WhatsApp</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  try { navigator.clipboard?.writeText('943534956'); } catch {}
                                  setCopiedYape(true);
                                  playTone('pop', soundEnabled);
                                  showToast('📋 Número 943 534 956 copiado');
                                  setTimeout(() => setCopiedYape(false), 2500);
                                }}
                                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black shrink-0 cursor-pointer ${isYape ? 'bg-[#7E22CE] text-white' : 'bg-[#0F766E] text-white'}`}
                              >
                                {copiedYape ? '✓ Copiado' : 'Copiar N°'}
                              </button>
                            </div>
                            {qrSrc && (
                              <div className="flex items-center gap-3 pt-2 border-t border-current/15">
                                <img src={qrSrc} alt={`QR ${customer.payment} ${RESTAURANT.name}`} className="w-24 h-24 rounded-xl bg-white p-1 border border-current/20 object-contain shrink-0 shadow-sm" />
                                <div className="space-y-1.5 min-w-0">
                                  <p className="text-[11px] font-extrabold leading-snug">
                                    Escanea el QR o guárdalo para subirlo desde tu app de {customer.payment}.
                                  </p>
                                  <a
                                    href={qrSrc}
                                    download={`QR-${customer.payment}-Bebe-Cangrejo.jpg`}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black text-white ${isYape ? 'bg-[#7E22CE]' : 'bg-[#0F766E]'}`}
                                  >
                                    ⬇️ Guardar QR
                                  </a>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold uppercase text-[#64748B] mb-1">Nota para cocina o entrega (opcional)</label>
                      <textarea rows={2} value={customer.notes} onChange={(e) => setCustomer((p) => ({ ...p, notes: e.target.value }))} placeholder="Ej: Ají aparte, sin cebolla, traer sencillo..." className="w-full p-3 rounded-xl border border-[#0A2239]/15 bg-[#F5FBFF] text-sm resize-none" />
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {[
                          'Ají aparte y extra canchita por favor',
                          'Sin cebolla en el ceviche, limón suave',
                          'Traer sencillo para billete de S/ 50',
                        ].map((ex) => (
                          <button key={ex} type="button" onClick={() => setCustomer((p) => ({ ...p, notes: ex }))} className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#0A2239]/5 hover:bg-[#0A2239]/10 text-[#0A2239] cursor-pointer">
                            + {ex}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {orderSentSuccess && (
                    <div className="p-4 rounded-2xl bg-[#F0FDF4] border border-[#86EFAC] text-center space-y-2.5">
                      {lastOrderCode && (
                        <>
                          <p className="text-xs font-black text-[#166534]">✅ Pedido #{lastOrderCode} registrado en cocina</p>
                          <button
                            type="button"
                            onClick={playOrderConfirmedVoice}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#86EFAC] text-[#15803D] text-[11px] font-extrabold cursor-pointer hover:bg-[#DCFCE7] transition-colors"
                          >
                            🔊 Escuchar confirmación
                          </button>
                          <Link
                            href={`/pedido/?codigo=${lastOrderCode}`}
                            onClick={() => setIsCartOpen(false)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A2239] text-white font-black text-xs"
                          >
                            <PackageCheck className="w-4 h-4 text-[#4ADE80]" /> Ver seguimiento en vivo →
                          </Link>
                        </>
                      )}
                      <div className="pt-2 border-t border-[#16A34A]/20">
                        <a
                          href={RESTAURANT.reviewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F59E0B] text-[#06182B] font-black text-xs"
                        >
                          <Star className="w-3.5 h-3.5 fill-current" /> Dejar 5 ⭐ en Google Maps <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-4 sm:p-5 bg-white border-t border-[#0A2239]/10 space-y-2.5">
                <div className="space-y-1">
                  {couponDiscount > 0 && (
                    <div className="flex justify-between items-center text-xs font-extrabold text-[#16A34A]">
                      <span>{discountLabel || `Descuento cupón (${appliedCoupon?.code})`}</span>
                      <span>- {formatPEN(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm font-bold text-[#64748B]">Total platos</span>
                    <span className="font-black text-2xl text-[#0A2239] tabular-nums">{formatPEN(finalTotal)}</span>
                  </div>
                  {customer.deliveryType === 'delivery' ? (
                    <div className="flex justify-between items-center text-xs font-bold text-[#B45309]">
                      <span>+ Delivery según zona</span>
                      <span>S/ 2.00 – S/ 4.00</span>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center text-xs font-bold text-[#15803D]">
                      <span>{customer.deliveryType === 'mesa' ? (customer.tableNumber?.startsWith('Reserva') ? `🪑 ${customer.tableNumber}` : `Mesa ${customer.tableNumber || 'en local'}`) : 'Recojo en tienda'}</span>
                      <span>GRATIS</span>
                    </div>
                  )}
                </div>
                <div className="p-2.5 rounded-xl bg-[#F0F9FF] border border-[#0284C7]/20 space-y-1.5">
                  <label className="flex items-start gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={acceptedOrderTerms}
                      onChange={(e) => {
                        setAcceptedOrderTerms(e.target.checked);
                        if (e.target.checked && formErr?.field === 'terms') setFormErr(null);
                      }}
                      className="mt-0.5 w-4 h-4 accent-[#0284C7] rounded shrink-0 cursor-pointer"
                    />
                    <span className="text-[11px] text-[#0A2239] font-semibold leading-snug">
                      Acepto los <strong>Términos y Condiciones</strong> de promos, cupos y sellos.{' '}
                      <button
                        type="button"
                        onClick={() => setShowOrderTerms((v) => !v)}
                        className="text-[#0284C7] font-black underline cursor-pointer"
                      >
                        {showOrderTerms ? 'Ocultar' : 'Leer cláusula'}
                      </button>
                    </span>
                  </label>
                  {showOrderTerms && (
                    <div className="p-2.5 rounded-lg bg-white border border-[#0284C7]/15 text-[10.5px] text-[#334155] space-y-1 leading-relaxed">
                      <p>• <strong>Cupos:</strong> 1 cupo por pedido único, sujeto a disponibilidad, no acumulable con otros pedidos ni cupones.</p>
                      <p>• <strong>Sellos VIP:</strong> +1 desde S/ 20 y +2 desde S/ 50 sobre el <strong>total final pagado en platos</strong> (después de descuentos, sin delivery). Máx. 2 sellos por compra al día.</p>
                      <p>• <strong>Premios Ruleta:</strong> Solo consumo en carta/delivery, vigencia 30 días, sin vuelto en efectivo.</p>
                      <Link href="/privacidad/#terminos" onClick={() => setIsCartOpen(false)} className="inline-block text-[#0284C7] font-extrabold underline">
                        Leer términos completos →
                      </Link>
                    </div>
                  )}
                </div>
                {(formErr?.field === 'stock' || formErr?.field === 'terms') && (
                  <p className="p-2.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-extrabold text-[#B91C1C]">
                    ⚠️ {formErr.message}
                  </p>
                )}
                <button
                  type="button"
                  disabled={submittingOrder}
                  onClick={handleCheckoutSubmit}
                  className="w-full min-h-[52px] rounded-2xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-70 text-white font-black text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5" /> {submittingOrder ? 'Registrando pedido...' : 'Enviar Pedido por WhatsApp'}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* INSTALL PWA MODAL */}
      {isReserveOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="absolute inset-0 bg-[#06182B]/70 backdrop-blur-sm" onClick={() => setIsReserveOpen(false)} />
          <div className="relative w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 shadow-2xl border border-[#0284C7]/20 animate-sheet-up space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-[0.18em] text-[#0891B2]">
                  📅 Reserva de fin de semana
                </span>
                <h3 className="font-display text-2xl font-extrabold text-[#06203A] mt-0.5">
                  Separa tu horario
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Mar–Vie 9:00 a. m.–9:00 p. m. · Sáb–Dom 9:00 a. m.–6:00 p. m. (Lunes descanso)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsReserveOpen(false)}
                aria-label="Cerrar"
                className="w-9 h-9 rounded-full bg-[#F0F9FF] hover:bg-[#E0F2FE] text-[#06203A] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1. Elegir Día */}
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#0891B2] mb-2">1. Elige el día</p>
              <div className="grid grid-cols-3 gap-2">
                {['Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => { setResDay(d); playTone('click', soundEnabled); }}
                    className={`py-3 rounded-2xl text-sm font-black border transition-colors cursor-pointer ${
                      resDay === d
                        ? 'bg-[#06203A] text-white border-[#06203A] shadow-sm'
                        : 'bg-[#F5FBFF] text-[#06203A] border-[#0284C7]/20 hover:border-[#0284C7]'
                    }`}
                  >
                    📅 {d}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Elegir Hora */}
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#0891B2] mb-2">2. Elige la hora</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {['10:00 a. m.', '11:00 a. m.', '12:00 p. m.', '1:00 p. m.', '2:00 p. m.', '3:00 p. m.', '4:00 p. m.', '5:00 p. m.'].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => { setResTime(h); playTone('click', soundEnabled); }}
                    className={`py-2 px-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer tabular-nums ${
                      resTime === h
                        ? 'bg-[#0284C7] text-white border-[#0284C7] shadow-sm'
                        : 'bg-[#F5FBFF] text-[#06203A] border-[#0284C7]/15 hover:border-[#0284C7]'
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Modalidad */}
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-[#0891B2] mb-2">3. ¿Cómo lo recibirás?</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'pickup', label: '🏪 Recojo', sub: 'Gratis' },
                  { id: 'delivery', label: '🛵 Delivery', sub: 'S/ 2–4' },
                  { id: 'mesa', label: '🍽️ En local', sub: 'Mesa' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => { setResMode(m.id); playTone('click', soundEnabled); }}
                    className={`p-2.5 rounded-2xl border text-center transition-colors cursor-pointer ${
                      resMode === m.id
                        ? 'bg-[#06203A] text-white border-[#06203A] shadow-sm'
                        : 'bg-[#F5FBFF] text-[#06203A] border-[#0284C7]/15 hover:border-[#0284C7]'
                    }`}
                  >
                    <span className="block text-xs font-black">{m.label}</span>
                    <span className={`block text-[10px] font-bold ${resMode === m.id ? 'text-[#7DD3FC]' : 'text-[#64748B]'}`}>{m.sub}</span>
                  </button>
                ))}
              </div>

            </div>

            <button
              type="button"
              onClick={() => {
                const slot = `${resDay} · ${resTime}`;
                setCustomer((p) => ({
                  ...p,
                  scheduledSlot: slot,
                  deliveryType: resMode,
                  tableNumber: resMode === 'mesa' ? (p.tableNumber || 'Reserva en mesa') : p.tableNumber,
                }));
                setIsReserveOpen(false);
                playTone('chime', soundEnabled);
                if (cart.length > 0) {
                  showToast(`📅 Reserva fijada: ${slot}`);
                  setIsCartOpen(true);
                } else {
                  showToast(`📅 Horario separado (${slot}). Ahora elige tus platos`);
                  router.push('/carta/');
                }
              }}
              className="btn-ocean-motion tap-bounce w-full min-h-[52px] rounded-2xl text-white font-black text-sm shadow-lg cursor-pointer"
            >
              {cart.length > 0
                ? `Confirmar ${resDay} ${resTime} y ver pedido →`
                : `Separar ${resDay} ${resTime} y elegir platos →`}
            </button>
          </div>
        </div>
      )}

      {isInstallOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#06182B]/65 backdrop-blur-sm" onClick={() => setIsInstallOpen(false)} />
          <div className="relative w-full max-w-md bg-white rounded-[28px] p-6 shadow-2xl animate-pop-in">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <img src={IMAGES.mascot} alt={RESTAURANT.name} className="w-11 h-11 rounded-2xl object-cover ring-2 ring-[#0284C7]/40" />
                <div>
                  <h3 className="font-black text-lg leading-tight">Instala nuestra App</h3>
                  <p className="text-xs text-[#64748B]">Acceso directo en tu pantalla</p>
                </div>
              </div>
              <button type="button" onClick={() => setIsInstallOpen(false)} className="w-8 h-8 rounded-lg bg-[#0A2239]/5 flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <p className="text-sm text-[#475569] mb-4">Agrega <strong>{RESTAURANT.name}</strong> a tu celular y entra en 1 toque sin ocupar memoria:</p>
            <div className="space-y-2.5 text-sm mb-5">
              <div className="p-3.5 rounded-2xl bg-[#F5FBFF] border border-[#0A2239]/10">
                <strong className="block text-[#0A2239] mb-0.5">Android (Chrome):</strong>
                Toca los <strong>3 puntos (⋮)</strong> arriba a la derecha → <em>Agregar a la pantalla principal / Instalar app</em>.
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F5FBFF] border border-[#0A2239]/10">
                <strong className="block text-[#0A2239] mb-0.5">iPhone (Safari):</strong>
                Toca el botón <strong>Compartir (↑)</strong> abajo → <em>Agregar a inicio</em> → <em>Agregar</em>.
              </div>
            </div>
            <button type="button" onClick={() => setIsInstallOpen(false)} className="w-full min-h-[46px] rounded-2xl bg-[#0A2239] text-white font-extrabold cursor-pointer">¡Entendido!</button>
          </div>
        </div>
      )}
    </div>
  );
}
