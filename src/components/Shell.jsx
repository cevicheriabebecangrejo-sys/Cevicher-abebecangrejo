'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShoppingBag, Volume2, VolumeX, Download, MessageCircle, Home, UtensilsCrossed,
  Flame, Phone, X, Plus, Minus, Send, CheckCircle2, Sparkles, Clock, MapPin,
  Star, Users, ChevronRight, Heart, ExternalLink
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { RESTAURANT, IMAGES, ALL_CATALOG, ASSISTANT_TOPICS, SPICE_LEVELS, formatPEN } from '../data/restaurant';
import { playTone, getOpenStatusLima } from '../utils/sounds';
import ReviewWidget from './ReviewWidget';
import { Crab3D, Gift3D, Star3D, Scooter3D, Store3D, Lock3D, TopicIcon3D } from './Icons3D';

const NAV = [
  { href: '/', label: 'Inicio', icon: Home },
  { href: '/carta/', label: 'Carta', icon: UtensilsCrossed },
  { href: '/promociones/', label: 'Promos', icon: Flame },
  { href: '/club/', label: 'Club VIP', icon: Sparkles },
  { href: '/nosotros/', label: 'Nosotros', icon: Users },
  { href: '/contacto/', label: 'Contacto', icon: Phone },
];

export default function Shell({ children }) {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const {
    cart, setCart, customer, setCustomer, orderHistory, soundEnabled, setSoundEnabled,
    isCartOpen, setIsCartOpen, isAssistantOpen, setIsAssistantOpen,
    isInstallOpen, setIsInstallOpen, isReviewOpen, setIsReviewOpen,
    quickViewItem, setQuickViewItem, lightboxItem, setLightboxItem,
    toast, addToCart, updateQty, totalItems, subtotal, freeChichas, hasCausa, sendWhatsAppOrder,
    favorites, toggleFavorite, triggerInstallApp, showToast,
  } = useApp();

  const [openStatus, setOpenStatus] = useState({ isOpen: true, label: 'Abierto hoy · 9:00 a. m. – 9:00 p. m.' });
  const [formErr, setFormErr] = useState('');
  const [orderSentSuccess, setOrderSentSuccess] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  // QuickView state
  const [qvVariant, setQvVariant] = useState(null);
  const [qvSpice, setQvSpice] = useState('Picante suave');
  const [qvNote, setQvNote] = useState('');

  // Side-by-side Cangrejito Chef Assistant state
  const [chatInput, setChatInput] = useState('');
  const [activeTopicId, setActiveTopicId] = useState('promos');
  const [chatMsgs, setChatMsgs] = useState([
    {
      from: 'bot',
      text: '¡Hola! Soy el Cangrejito Chef 🦀✨ Presiona cualquier duda en la lista del costado o escríbeme aquí abajo.',
      action: { type: 'add', dishId: 'trio-pescado', label: '+ Probar Trío con Pescado (S/ 28)' },
    },
  ]);
  const chatEndRef = useRef(null);

  useEffect(() => { setOpenStatus(getOpenStatusLima()); }, []);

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
      if (d) addToCart(d);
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
    const l = q.toLowerCase();
    let matched = null;
    if (l.includes('promo') || l.includes('chicha') || l.includes('duo') || l.includes('dúo') || l.includes('trio') || l.includes('trío')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'promos');
    else if (l.includes('horario') || l.includes('hora') || l.includes('abierto')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'horario');
    else if (l.includes('delivery') || l.includes('envio') || l.includes('envío') || l.includes('zona')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'delivery');
    else if (l.includes('donde') || l.includes('dónde') || l.includes('direccion') || l.includes('dirección') || l.includes('mapa')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'ubicacion');
    else if (l.includes('yape') || l.includes('plin') || l.includes('pago')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'pagos');
    else if (l.includes('causa') || l.includes('encargo')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'causa');
    else if (l.includes('ronda') || l.includes('familia') || l.includes('compartir')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'familiar');
    else if (l.includes('reseña') || l.includes('estrella') || l.includes('google') || l.includes('opinion')) matched = ASSISTANT_TOPICS.find((t) => t.id === 'resena');

    if (matched) {
      setActiveTopicId(matched.id);
      setChatMsgs((prev) => [...prev, { from: 'user', text: q }, { from: 'bot', text: matched.answer, action: matched.action, secondaryAction: matched.secondaryAction }]);
    } else {
      setChatMsgs((prev) => [
        ...prev,
        { from: 'user', text: q },
        {
          from: 'bot',
          text: '¡Buena pregunta! Te recomiendo el Ceviche de Pescado (S/ 18) o el Trío con Pescado (S/ 28 con Chicha GRATIS). También puedes presionar cualquiera de las dudas del costado.',
          action: { type: 'add', dishId: 'ceviche-pescado', label: '+ Agregar Ceviche de Pescado (S/ 18)' },
        },
      ]);
    }
    setChatInput('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF5] text-[#0A2239] pb-20 lg:pb-0">
      {/* Top Announcement Bar */}
      <div className="bg-[#06182B] text-white text-xs font-bold py-2 px-4 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${openStatus.isOpen ? 'bg-[#22C55E] animate-pulse' : 'bg-[#F59E0B]'}`} />
              <span>{openStatus.label}</span>
            </span>
            <span className="hidden md:inline text-white/30">•</span>
            <span className="hidden md:inline text-[#FCD34D]"><Gift3D className="w-4 h-4 mr-1" /> Chicha Morada GRATIS en todos los Dúos y Tríos</span>
          </div>
          <button
            type="button"
            onClick={() => { playTone('pop', soundEnabled); setIsReviewOpen(true); }}
            className="inline-flex items-center gap-1.5 text-[#FCD34D] hover:text-white transition-colors cursor-pointer"
          >
            <Star className="w-3.5 h-3.5 fill-current" /> <span>Califícanos 5 <Star3D className="w-3.5 h-3.5" /> en Google</span>
          </button>
        </div>
      </div>

      {/* Sticky Glass Header */}
      <header className="sticky top-0 z-40 bg-[#FFFBF5]/85 backdrop-blur-2xl border-b border-[#0A2239]/10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-[74px] flex items-center justify-between gap-3">
          <Link href="/" onClick={() => playTone('click', soundEnabled)} className="flex items-center gap-3 shrink-0 group">
            <div className="relative">
              <img src={IMAGES.mascot} alt={RESTAURANT.name} className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#E65127]/35 group-hover:ring-[#E65127] shadow-sm transition-all" />
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#16A34A] border-2 border-[#FFFBF5]" />
            </div>
            <div>
              <span className="block font-black text-[17px] leading-tight text-[#0A2239]">{RESTAURANT.name}</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#64748B]">
                <MapPin className="w-3 h-3 text-[#E65127]" /> Jicamarca · Anexo 8 · 5.0
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-[#0A2239]/10 shadow-sm">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => playTone('click', soundEnabled)}
                className={`px-4 py-2 rounded-xl text-sm font-extrabold transition-all ${isActive(n.href) ? 'bg-[#0A2239] text-white shadow' : 'text-[#0A2239]/75 hover:bg-[#0A2239]/5 hover:text-[#0A2239]'}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => { const next = !soundEnabled; setSoundEnabled(next); if (next) playTone('pop', true); }}
              title={soundEnabled ? 'Silenciar sonidos' : 'Activar sonidos'}
              className="w-10 h-10 rounded-xl bg-white border border-[#0A2239]/15 flex items-center justify-center hover:border-[#E65127] transition-colors cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-[#0A2239]" /> : <VolumeX className="w-4 h-4 text-[#94A3B8]" />}
            </button>
            <button
              type="button"
              onClick={() => { playTone('click', soundEnabled); setIsAssistantOpen(true); }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl bg-[#0A2239]/5 hover:bg-[#0A2239]/10 border border-[#0A2239]/10 text-xs font-extrabold text-[#0A2239] cursor-pointer"
            >
              <Crab3D className="w-4 h-4" /> Asistente
            </button>
            <button
              type="button"
              onClick={() => { playTone('click', soundEnabled); triggerInstallApp(); }}
              className="hidden xl:inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl bg-white border border-[#0A2239]/15 text-xs font-extrabold hover:border-[#E65127] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#E65127]" /> Instalar App
            </button>
            <button
              type="button"
              onClick={() => { playTone('click', soundEnabled); setIsCartOpen(true); }}
              className="inline-flex items-center gap-2 px-4 h-11 rounded-2xl bg-gradient-to-r from-[#E65127] to-[#D9431A] hover:from-[#cf451f] hover:to-[#b83714] text-white font-extrabold text-sm shadow-lg shadow-[#E65127]/25 transition-all cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Pedido</span>
              <span className="tabular-nums bg-white/20 px-2 py-0.5 rounded-lg text-xs">{formatPEN(subtotal)} ({totalItems})</span>
            </button>
          </div>
        </div>
      </header>

      <main key={pathname} className="flex-1 animate-fade-in">{children}</main>

      {/* Ocean Wave Divider + Rich Footer */}
      <div className="mt-16">
        <svg viewBox="0 0 1440 70" className="w-full h-10 sm:h-14 block fill-[#06182B]" preserveAspectRatio="none">
          <path d="M0,32 C240,80 480,-10 720,32 C960,74 1200,10 1440,36 L1440,70 L0,70 Z" />
        </svg>
        <footer className="bg-[#06182B] text-white">
          <div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <img src={IMAGES.mascot} alt={RESTAURANT.name} className="w-14 h-14 rounded-2xl object-cover ring-2 ring-[#E65127]/60" />
                <div>
                  <h3 className="font-black text-xl">{RESTAURANT.name}</h3>
                  <p className="text-xs text-[#FCD34D] font-bold">5.0 ⭐ en Google Maps · Sabor marino en Jicamarca</p>
                </div>
              </div>
              <p className="text-sm text-white/75 max-w-md leading-relaxed mb-5">
                Ceviches, dúos, tríos y rondas marinas preparados al instante por el chef {RESTAURANT.chefName}. Delivery rápido de {RESTAURANT.deliveryRange}.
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
            </div>

            <div>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-white/50 mb-3">Navegación</h4>
              <ul className="space-y-2.5 text-sm">
                {NAV.map((n) => (
                  <li key={n.href}><Link href={n.href} className="text-white/80 hover:text-[#FCD34D] transition-colors">{n.label}</Link></li>
                ))}
                <li><Link href="/privacidad/" className="text-white/80 hover:text-[#FCD34D] transition-colors">Privacidad</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-white/50 mb-3">Horario y Ubicación</h4>
              <p className="text-sm text-white/85 flex items-start gap-2 mb-2"><Clock className="w-4 h-4 text-[#E65127] shrink-0 mt-0.5" /> <span>{RESTAURANT.schedule.weekdays}<br />{RESTAURANT.schedule.weekends}</span></p>
              <p className="text-sm text-white/85 flex items-start gap-2 mb-3"><MapPin className="w-4 h-4 text-[#E65127] shrink-0 mt-0.5" /> {RESTAURANT.address}</p>
              <p className="text-xs font-bold text-[#4ADE80]">Delivery: {RESTAURANT.deliveryRange}</p>
            </div>
          </div>
          <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
            © {new Date().getFullYear()} {RESTAURANT.name} · Todos los derechos reservados · Hecho con cariño marino{' '}
            <Link href="/sello/" title="Acceso privado" className="inline-block ml-2 opacity-40 hover:opacity-100 transition-opacity"><Lock3D className="w-4 h-4" /></Link>
          </div>
        </footer>
      </div>

      {/* Floating Cangrejito Chef Button */}
      <button
        type="button"
        onClick={() => { playTone('pop', soundEnabled); setIsAssistantOpen(true); }}
        className="fixed bottom-20 lg:bottom-6 right-3 sm:right-5 z-40 group flex items-center gap-2.5 p-1.5 sm:pl-2 sm:pr-4 sm:py-2 rounded-full bg-[#0A2239] hover:bg-[#E65127] text-white shadow-2xl border-2 border-white/25 transition-all cursor-pointer"
      >
        <img src={IMAGES.mascot} alt="Cangrejito Chef" className="w-11 h-11 rounded-full object-cover ring-2 ring-[#FCD34D]" />
        <div className="hidden sm:block text-left">
          <span className="block text-[11px] text-[#FCD34D] font-bold leading-none">¿Tienes dudas?</span>
          <span className="block text-sm font-black leading-tight">Cangrejito Chef</span>
        </div>
      </button>

      {/* Native Mobile 5-Tab Bottom Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xl border-t border-[#0A2239]/10 px-2 py-1.5 grid grid-cols-5 gap-1 shadow-[0_-8px_24px_rgba(10,34,57,0.08)]">
        {[
          { href: '/', label: 'Inicio', icon: Home },
          { href: '/carta/', label: 'Carta', icon: UtensilsCrossed },
          { href: '/promociones/', label: 'Promos', icon: Flame },
          { href: '/club/', label: 'Club', icon: Sparkles },
        ].map((t) => {
          const Icon = t.icon;
          const act = isActive(t.href);
          return (
            <Link key={t.href} href={t.href} onClick={() => playTone('click', soundEnabled)} className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-bold ${act ? 'text-[#E65127] bg-[#E65127]/10' : 'text-[#64748B]'}`}>
              <Icon className="w-5 h-5 mb-0.5" />{t.label}
            </Link>
          );
        })}
        <button type="button" onClick={() => { playTone('click', soundEnabled); setIsCartOpen(true); }} className="relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-extrabold text-[#0A2239] bg-[#FFF3E8] cursor-pointer">
          <ShoppingBag className="w-5 h-5 mb-0.5 text-[#E65127]" />Pedido
          {totalItems > 0 && <span className="absolute top-1 right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E65127] text-white text-[10px] font-black flex items-center justify-center">{totalItems}</span>}
        </button>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#0A2239] text-white text-sm font-extrabold shadow-2xl flex items-center gap-2 border border-white/15 animate-pop-in">
          <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" /> {toast}
        </div>
      )}

      {/* SIDE-BY-SIDE CANGREJITO CHEF ASSISTANT MODAL ("al costado, no abajo") */}
      {isAssistantOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
          <div className="absolute inset-0 bg-[#06182B]/70 backdrop-blur-sm" onClick={() => setIsAssistantOpen(false)} />
          <div className="relative w-full max-w-4xl h-[86vh] max-h-[680px] bg-white rounded-[28px] overflow-hidden shadow-2xl flex flex-col border border-[#0A2239]/15 animate-pop-in">
            {/* Top Bar */}
            <div className="bg-gradient-to-r from-[#06182B] via-[#0B2542] to-[#12385E] text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <img src={IMAGES.mascot} alt="Cangrejito Chef" className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#FCD34D]" />
                <div>
                  <h3 className="font-black text-base sm:text-lg flex items-center gap-2">
                    Cangrejito Chef <span className="px-2 py-0.5 rounded-full bg-[#16A34A] text-[10px] font-extrabold">En línea</span>
                  </h3>
                  <p className="text-xs text-white/75">Asistente oficial · Toca una duda al costado o escribe tu consulta</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAssistantOpen(false)}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* SPLIT 2-COLUMN BODY: Side Options ALWAYS on the side! */}
            <div className="flex-1 min-h-0 grid grid-cols-[142px_1fr] sm:grid-cols-[240px_1fr]">
              {/* LEFT SIDEBAR: "Presiona tu duda" */}
              <aside className="bg-[#FFF9F2] border-r border-[#0A2239]/10 flex flex-col min-h-0">
                <div className="px-3 py-3 border-b border-[#0A2239]/10 bg-[#FFF3E6]">
                  <p className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-[#E65127] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" /> Presiona tu duda
                  </p>
                  <p className="hidden sm:block text-[11px] text-[#64748B] mt-0.5">Respuesta instantánea en 1 toque</p>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                  {ASSISTANT_TOPICS.map((topic) => {
                    const active = activeTopicId === topic.id;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => selectTopic(topic)}
                        className={`w-full text-left px-2.5 sm:px-3 py-2.5 rounded-2xl border text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer flex items-center justify-between gap-1.5 ${
                          active
                            ? 'bg-[#0A2239] text-white border-[#0A2239] shadow-md'
                            : 'bg-white text-[#0A2239] border-[#0A2239]/10 hover:border-[#E65127] hover:bg-[#FFF5EE]'
                        }`}
                      >
                        <span className="flex items-center gap-1.5 leading-tight">
                          <TopicIcon3D id={topic.id} className="w-4 h-4" />
                          <span>{topic.shortLabel}</span>
                        </span>
                        <ChevronRight className={`w-3.5 h-3.5 shrink-0 hidden sm:block ${active ? 'text-[#FCD34D]' : 'text-[#94A3B8]'}`} />
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* RIGHT MAIN COLUMN: Chat Conversation */}
              <div className="flex flex-col min-h-0 bg-gradient-to-b from-[#FFFFFF] to-[#FFFBF5]">
                <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-3.5">
                  {chatMsgs.map((m, i) => (
                    <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                      <div className={`max-w-[92%] sm:max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-sm ${
                        m.from === 'user'
                          ? 'bg-[#E65127] text-white font-bold rounded-br-sm'
                          : 'bg-white text-[#0A2239] border border-[#0A2239]/10 rounded-bl-sm'
                      }`}>
                        <p>{m.text}</p>
                        {(m.action || m.secondaryAction) && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {m.action && (
                              <button
                                type="button"
                                onClick={() => handleAssistantAction(m.action)}
                                className="px-3 py-2 rounded-xl bg-[#0A2239] hover:bg-[#E65127] text-white text-xs font-extrabold transition-colors cursor-pointer"
                              >
                                {m.action.label}
                              </button>
                            )}
                            {m.secondaryAction && (
                              <button
                                type="button"
                                onClick={() => handleAssistantAction(m.secondaryAction)}
                                className="px-3 py-2 rounded-xl bg-[#FFF3E8] hover:bg-[#FFE4CE] text-[#E65127] text-xs font-extrabold transition-colors cursor-pointer"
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

                {/* Chat Input */}
                <form
                  onSubmit={(e) => { e.preventDefault(); replyBot(chatInput); }}
                  className="p-3 sm:p-4 bg-white border-t border-[#0A2239]/10 flex gap-2 shrink-0"
                >
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="O escribe tu pregunta aquí..."
                    className="flex-1 h-11 px-4 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-sm focus:outline-none focus:border-[#E65127]"
                  />
                  <button
                    type="submit"
                    className="px-4 h-11 rounded-xl bg-[#E65127] hover:bg-[#cf451f] text-white font-bold flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <Send className="w-4 h-4" /> <span className="hidden sm:inline text-sm">Enviar</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* QUICK-VIEW DISH CUSTOMIZER MODAL */}
      {quickViewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#06182B]/70 backdrop-blur-sm" onClick={() => setQuickViewItem(null)} />
          <div className="relative w-full max-w-lg bg-white rounded-[28px] overflow-hidden shadow-2xl border border-[#0A2239]/10 animate-pop-in max-h-[92vh] overflow-y-auto">
            <div className="relative aspect-[16/10] bg-[#0A2239]/10">
              <img src={quickViewItem.image} alt={quickViewItem.name} className="w-full h-full object-cover" />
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
                className={`absolute top-3 left-3 px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow ${favorites.includes(quickViewItem.id) ? 'bg-[#E65127] text-white' : 'bg-white/95 text-[#0A2239]'}`}
              >
                <Heart className={`w-3.5 h-3.5 ${favorites.includes(quickViewItem.id) ? 'fill-current' : ''}`} />
                {favorites.includes(quickViewItem.id) ? 'En favoritos' : 'Guardar'}
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-start justify-between gap-3 mb-2">
                <h3 className="font-black text-2xl text-[#0A2239]">{quickViewItem.name}</h3>
                <span className="font-black text-2xl text-[#E65127] tabular-nums">
                  {formatPEN(quickViewItem.variants?.find((v) => v.id === qvVariant)?.price ?? quickViewItem.price)}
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
                        className={`p-3 rounded-2xl border text-xs font-extrabold cursor-pointer transition-all ${qvVariant === v.id ? 'bg-[#0A2239] text-white border-[#0A2239]' : 'bg-[#FFFBF5] text-[#0A2239] border-[#0A2239]/15'}`}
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
                        className={`p-2.5 rounded-2xl border text-xs font-extrabold cursor-pointer transition-all ${qvSpice === sp.label ? 'bg-[#E65127] text-white border-[#E65127] shadow' : 'bg-[#FFFBF5] text-[#0A2239] border-[#0A2239]/15'}`}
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
                  className="w-full h-11 px-4 rounded-2xl border border-[#0A2239]/15 bg-[#FFFBF5] text-sm"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCart(quickViewItem, qvVariant, quickViewItem.customizableSpice ? qvSpice : '', qvNote.trim());
                  setQuickViewItem(null);
                }}
                className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-[#E65127] to-[#D9431A] hover:from-[#cf451f] hover:to-[#b83714] text-white font-black text-base flex items-center justify-center gap-2 shadow-xl shadow-[#E65127]/25 cursor-pointer"
              >
                <Plus className="w-5 h-5" /> Agregar al pedido · {formatPEN(quickViewItem.variants?.find((v) => v.id === qvVariant)?.price ?? quickViewItem.price)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GALLERY LIGHTBOX MODAL */}
      {lightboxItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#06182B]/85 backdrop-blur-md" onClick={() => setLightboxItem(null)} />
          <div className="relative w-full max-w-2xl bg-[#0A2239] rounded-[28px] overflow-hidden shadow-2xl border border-white/15 animate-pop-in">
            <img src={lightboxItem.image} alt={lightboxItem.title} className="w-full max-h-[65vh] object-cover" />
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-black text-xl">{lightboxItem.title}</h4>
                <p className="text-sm text-white/75">{lightboxItem.caption}</p>
              </div>
              {lightboxItem.dishId && (
                <button
                  type="button"
                  onClick={() => {
                    const d = ALL_CATALOG.find((x) => x.id === lightboxItem.dishId);
                    if (d) addToCart(d);
                    setLightboxItem(null);
                  }}
                  className="shrink-0 px-5 py-3 rounded-2xl bg-[#E65127] hover:bg-[#cf451f] text-white font-extrabold text-sm cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#06182B]/75 backdrop-blur-sm" onClick={() => setIsReviewOpen(false)} />
          <div className="relative w-full max-w-xl animate-pop-in">
            <button
              type="button"
              onClick={() => setIsReviewOpen(false)}
              className="absolute -top-3 -right-3 z-10 w-10 h-10 rounded-full bg-white text-[#0A2239] shadow-lg flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <ReviewWidget compact />
          </div>
        </div>
      )}

      {/* CART DRAWER */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-[#06182B]/65 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          <aside className="relative w-full max-w-md bg-[#FFFBF5] h-full flex flex-col shadow-2xl animate-pop-in">
            <div className="p-5 bg-[#0A2239] text-white flex items-center justify-between">
              <div>
                <h2 className="font-black text-lg">Tu Pedido ({totalItems})</h2>
                <p className="text-xs text-white/70">Sin pagos online · Confirmas directo por WhatsApp</p>
              </div>
              <button type="button" onClick={() => setIsCartOpen(false)} className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {!cart.length ? (
                <div className="text-center py-10">
                  <img src={IMAGES.mascot} alt="Vacío" className="w-24 h-24 rounded-3xl mx-auto mb-3 object-cover shadow" />
                  <p className="font-black text-lg mb-1">Tu pedido está vacío</p>
                  <p className="text-sm text-[#64748B] mb-5">Agrega tus platos favoritos o un Dúo/Trío con Chicha GRATIS.</p>
                  {orderHistory.length > 0 && (
                    <div className="text-left bg-white p-4 rounded-2xl border border-[#0A2239]/10">
                      <p className="text-xs font-extrabold uppercase text-[#64748B] mb-2">Repetir último pedido</p>
                      {orderHistory.map((h) => (
                        <button key={h.id} type="button" onClick={() => { setCart(h.items); playTone('pop', soundEnabled); }} className="w-full text-left p-2.5 rounded-xl hover:bg-[#FFFBF5] border border-[#0A2239]/10 mb-2 flex justify-between items-center text-xs cursor-pointer">
                          <span>{h.date} · {h.items.length} ítems</span>
                          <span className="font-black text-[#E65127]">{formatPEN(h.subtotal)}</span>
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
                        <p className="font-black text-sm text-[#E65127] tabular-nums mt-0.5">{formatPEN(c.price * c.qty)}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-[#FFFBF5] border border-[#0A2239]/10 rounded-xl p-1">
                        <button type="button" onClick={() => updateQty(c.key, -1)} className="w-7 h-7 rounded-lg hover:bg-white flex items-center justify-center cursor-pointer"><Minus className="w-3.5 h-3.5" /></button>
                        <span className="w-6 text-center text-xs font-black tabular-nums">{c.qty}</span>
                        <button type="button" onClick={() => updateQty(c.key, 1)} className="w-7 h-7 rounded-lg bg-[#E65127] text-white flex items-center justify-center cursor-pointer"><Plus className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ))}

                  {freeChichas > 0 && (
                    <div className="p-3.5 rounded-2xl bg-[#16A34A]/10 border border-[#16A34A]/25 text-xs font-extrabold text-[#15803D]">
                      🎁 ¡Promo aplicada! Incluye {freeChichas} Chicha(s) Morada(s) GRATIS.
                    </div>
                  )}

                  {/* Smart Cart Upsell */}
                  {!cart.some((c) => c.id === 'chicha-morada') && (
                    <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF7ED] to-[#FEF3C7] border border-[#F59E0B]/30 space-y-2">
                      <p className="text-xs font-black text-[#0A2239]">¿Completas tu pedido con algo heladito o crocante?</p>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => { const ch = ALL_CATALOG.find((x) => x.id === 'chicha-morada'); if (ch) addToCart(ch, 'personal'); }}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#0A2239] hover:text-white border border-[#0A2239]/15 text-[11px] font-extrabold cursor-pointer transition-colors"
                        >
                          + Chicha Personal (S/ 2)
                        </button>
                        <button
                          type="button"
                          onClick={() => { const ch = ALL_CATALOG.find((x) => x.id === 'chicha-morada'); if (ch) addToCart(ch, 'jarra-1l'); }}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#0A2239] hover:text-white border border-[#0A2239]/15 text-[11px] font-extrabold cursor-pointer transition-colors"
                        >
                          + Jarra Chicha 1L (S/ 10)
                        </button>
                        {!cart.some((c) => c.id === 'chicharron-pota') && (
                          <button
                            type="button"
                            onClick={() => { const cp = ALL_CATALOG.find((x) => x.id === 'chicharron-pota'); if (cp) addToCart(cp); }}
                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#0A2239] hover:text-white border border-[#0A2239]/15 text-[11px] font-extrabold cursor-pointer transition-colors"
                          >
                            + Chicharrón de Pota (S/ 15)
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="bg-white p-4 rounded-2xl border border-[#0A2239]/10 space-y-3.5 shadow-sm">
                    <p className="font-black text-sm text-[#0A2239]">¿Cómo recibes tu pedido?</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={() => setCustomer((p) => ({ ...p, deliveryType: 'delivery' }))} className={`py-2.5 px-2 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center justify-center gap-1.5 ${customer.deliveryType === 'delivery' ? 'bg-[#0A2239] text-white border-[#0A2239] shadow' : 'bg-[#FFFBF5] border-[#0A2239]/15'}`}>
                        <Scooter3D className="w-5 h-5" /> Delivery (S/ 2–4)
                      </button>
                      <button type="button" onClick={() => setCustomer((p) => ({ ...p, deliveryType: 'pickup' }))} className={`py-2.5 px-2 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center justify-center gap-1.5 ${customer.deliveryType === 'pickup' ? 'bg-[#0A2239] text-white border-[#0A2239] shadow' : 'bg-[#FFFBF5] border-[#0A2239]/15'}`}>
                        <Store3D className="w-5 h-5" /> Recojo (Gratis)
                      </button>
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold uppercase text-[#64748B] mb-1">Tu nombre completo *</label>
                      <input value={customer.name} onChange={(e) => setCustomer((p) => ({ ...p, name: e.target.value }))} placeholder="Ej: Carlos Mendoza" className="w-full h-11 px-3.5 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-sm" />
                    </div>

                    {customer.deliveryType === 'delivery' ? (
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] font-extrabold uppercase text-[#64748B] mb-1">Dirección exacta *</label>
                          <input value={customer.address} onChange={(e) => setCustomer((p) => ({ ...p, address: e.target.value }))} placeholder="Mz., Lt., Calle o Sector (Anexo 8)" className="w-full h-11 px-3.5 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-sm" />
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
                            <MapPin className="w-4 h-4 text-[#E65127]" />
                            {gpsLoading ? 'Obteniendo GPS...' : customer.gpsUrl ? 'Ubicación GPS adjunta ✓ (Actualizar)' : 'Adjuntar mi ubicación GPS (para llegar exacto)'}
                          </button>
                        </div>
                        <div>
                          <label className="block text-[11px] font-extrabold uppercase text-[#64748B] mb-1">Referencia para llegar rápido (opcional)</label>
                          <input value={customer.reference} onChange={(e) => setCustomer((p) => ({ ...p, reference: e.target.value }))} placeholder="Ej: Frente a la loza, casa portón azul..." className="w-full h-11 px-3.5 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-sm" />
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
                        <label className="block text-xs font-bold text-[#E65127] mb-1">Fecha de entrega para Causa Acevichada *</label>
                        <input type="date" value={customer.causaDate} onChange={(e) => setCustomer((p) => ({ ...p, causaDate: e.target.value }))} className="w-full h-11 px-3.5 rounded-xl border border-[#E65127]/40 text-sm" />
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-extrabold uppercase text-[#64748B] mb-1">Método de pago</label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {RESTAURANT.paymentMethods.map((pm) => (
                          <button key={pm} type="button" onClick={() => setCustomer((p) => ({ ...p, payment: pm }))} className={`py-2 rounded-xl text-[11px] font-extrabold border cursor-pointer ${customer.payment === pm ? 'bg-[#E65127] text-white border-[#E65127]' : 'bg-[#FFFBF5] border-[#0A2239]/15'}`}>{pm}</button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold uppercase text-[#64748B] mb-1">Nota para cocina o entrega (opcional)</label>
                      <textarea rows={2} value={customer.notes} onChange={(e) => setCustomer((p) => ({ ...p, notes: e.target.value }))} placeholder="Ej: Ají aparte, sin cebolla, traer sencillo..." className="w-full p-3 rounded-xl border border-[#0A2239]/15 bg-[#FFFBF5] text-sm resize-none" />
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
                    {formErr && <p className="text-xs font-bold text-[#DC2626]">{formErr}</p>}
                  </div>

                  {orderSentSuccess && (
                    <div className="p-4 rounded-2xl bg-[#FFF7ED] border border-[#F59E0B]/40 text-center">
                      <p className="text-xs font-extrabold text-[#0A2239] mb-2">¿Te encantó pedir aquí? ¡Apóyanos con 5 ⭐ en Google!</p>
                      <a
                        href={RESTAURANT.reviewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F59E0B] text-[#06182B] font-black text-xs"
                      >
                        <Star className="w-3.5 h-3.5 fill-current" /> Dejar 5 ⭐ en Google Maps <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 bg-white border-t border-[#0A2239]/10">
                <div className="flex justify-between items-baseline mb-3">
                  <span className="text-sm font-bold text-[#64748B]">Subtotal</span>
                  <span className="font-black text-2xl text-[#0A2239] tabular-nums">{formatPEN(subtotal)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const err = sendWhatsAppOrder();
                    setFormErr(err);
                    if (!err) setOrderSentSuccess(true);
                  }}
                  className="w-full min-h-[52px] rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-black text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <MessageCircle className="w-5 h-5" /> Enviar Pedido por WhatsApp
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* INSTALL PWA MODAL */}
      {isInstallOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#06182B]/65 backdrop-blur-sm" onClick={() => setIsInstallOpen(false)} />
          <div className="relative w-full max-w-md bg-white rounded-[28px] p-6 shadow-2xl animate-pop-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black text-xl">Instala nuestra App 📲</h3>
              <button type="button" onClick={() => setIsInstallOpen(false)} className="w-8 h-8 rounded-lg bg-[#0A2239]/5 flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <p className="text-sm text-[#475569] mb-4">Agrega <strong>{RESTAURANT.name}</strong> a tu pantalla de inicio y pide como app nativa sin ocupar espacio:</p>
            <div className="space-y-3 text-sm mb-5">
              <div className="p-3.5 rounded-2xl bg-[#FFFBF5] border border-[#0A2239]/10"><strong>Android (Chrome):</strong> Toca los 3 puntos (⋮) arriba a la derecha → <em>Instalar aplicación</em>.</div>
              <div className="p-3.5 rounded-2xl bg-[#FFFBF5] border border-[#0A2239]/10"><strong>iPhone (Safari):</strong> Toca <em>Compartir</em> → <em>Agregar a inicio</em>.</div>
            </div>
            <button type="button" onClick={() => setIsInstallOpen(false)} className="w-full min-h-[46px] rounded-2xl bg-[#0A2239] text-white font-extrabold cursor-pointer">¡Entendido!</button>
          </div>
        </div>
      )}
    </div>
  );
}
