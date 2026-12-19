'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Award, Gift, Share2, Copy, Check, Users, MessageCircle, Star, RefreshCw, Sparkles, Trophy
} from 'lucide-react';

function MiniWheelIcon({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="16.5" fill="#0A2239" stroke="#FDE047" strokeWidth="2.4" />
      <path d="M18 18 L18 2.5 A15.5 15.5 0 0 1 31.4 10.2 Z" fill="#0284C7" />
      <path d="M18 18 L31.4 10.2 A15.5 15.5 0 0 1 31.4 25.8 Z" fill="#059669" />
      <path d="M18 18 L31.4 25.8 A15.5 15.5 0 0 1 18 33.5 Z" fill="#0284C7" />
      <path d="M18 18 L18 33.5 A15.5 15.5 0 0 1 4.6 25.8 Z" fill="#7C3AED" />
      <path d="M18 18 L4.6 25.8 A15.5 15.5 0 0 1 4.6 10.2 Z" fill="#DC2626" />
      <path d="M18 18 L4.6 10.2 A15.5 15.5 0 0 1 18 2.5 Z" fill="#F59E0B" />
      <circle cx="18" cy="18" r="4.5" fill="#FEF08A" stroke="#78350F" strokeWidth="1.5" />
    </svg>
  );
}
import { RESTAURANT, IMAGES } from '../data/restaurant';
import { useApp } from '../context/AppContext';
import { playTone } from '../utils/sounds';
import QrBadge from './QrBadge';
import RuletaVipModal from './RuletaVipModal';

const MAX_STAMPS = 7;
const REWARD_TEXT = '1 giro en la Ruleta VIP (Platos gratis, S/ 15 de descuento, S/ 30, S/ 50 y hasta S/ 100 en consumo)';

export default function ClubClient() {
  const { soundEnabled, showToast } = useApp();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formRef, setFormRef] = useState('');
  const [formRefName, setFormRefName] = useState('');
  const [formErr, setFormErr] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [wheelOpen, setWheelOpen] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsBox, setShowTermsBox] = useState(false);

  const syncFromCloud = useCallback(async (phone, silent = false) => {
    if (!phone) return;
    if (!silent) setRefreshing(true);
    try {
      const res = await fetch(`/api/club/?phone=${encodeURIComponent(phone)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.member) {
          const normalized = {
            name: data.member.name,
            phone: data.member.phone,
            code: data.member.code,
            stamps: Number(data.member.stamps || 0),
            redeemedCount: Number(data.member.redeemed_count || 0),
            referralsCount: Number(data.member.referrals_count || 0),
            invitedBy: data.member.invited_by || null,
            invitedByName: data.member.invited_by_name || null,
            lastPrize: data.member.last_prize || '',
          };
          setMember(normalized);
          try { localStorage.setItem('bc_club_member', JSON.stringify(normalized)); } catch {}
          if (!silent) {
            playTone('pop', soundEnabled);
            showToast(`Sellos actualizados: ${normalized.stamps}/${MAX_STAMPS}`);
          }
        }
      }
    } catch {}
    if (!silent) setRefreshing(false);
  }, [soundEnabled, showToast]);

  useEffect(() => {
    try {
      const mRaw = localStorage.getItem('bc_club_member');
      if (mRaw) {
        const parsed = JSON.parse(mRaw);
        setMember(parsed);
        if (parsed?.phone) syncFromCloud(parsed.phone, true);
      }
      const params = new URLSearchParams(window.location.search);
      const refParam = params.get('ref');
      const fromParam = params.get('de');
      if (refParam && /^\d{4}$/.test(refParam)) setFormRef(refParam);
      if (fromParam) setFormRefName(fromParam.slice(0, 30));
      if (localStorage.getItem('bc_terms_accepted_v1') === '1') setAcceptedTerms(true);
    } catch {}
  }, [syncFromCloud]);

  const activateCard = async (e) => {
    e.preventDefault();
    const cleanPhone = formPhone.replace(/\D/g, '');
    if (formName.trim().length < 2) return setFormErr('Escribe tu nombre para tu tarjeta.');
    if (cleanPhone.length < 9) return setFormErr('Ingresa tu celular de WhatsApp (9 dígitos).');
    if (!acceptedTerms) return setFormErr('Primero lee y acepta los Términos y Condiciones del Club VIP.');
    try { localStorage.setItem('bc_terms_accepted_v1', '1'); } catch {}
    setFormErr('');
    setLoading(true);

    try {
      const res = await fetch('/api/club/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName.trim(),
          phone: cleanPhone,
          invitedBy: formRef.trim().length === 4 ? formRef.trim() : null,
          invitedByName: formRefName.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.member) {
        setFormErr(data.error || 'No se pudo activar la tarjeta. Intenta de nuevo.');
        setLoading(false);
        return;
      }
      const normalized = {
        name: data.member.name,
        phone: data.member.phone,
        code: data.member.code,
        stamps: Number(data.member.stamps || 0),
        redeemedCount: Number(data.member.redeemed_count || 0),
        referralsCount: Number(data.member.referrals_count || 0),
        invitedBy: data.member.invited_by || null,
        invitedByName: data.member.invited_by_name || null,
        lastPrize: data.member.last_prize || '',
      };
      setMember(normalized);
      try { localStorage.setItem('bc_club_member', JSON.stringify(normalized)); } catch {}
      playTone('chime', soundEnabled);
      showToast(data.existing ? `¡Bienvenido de vuelta, ${normalized.name}!` : '¡Tarjeta Club Bebé Cangrejo activada!');
    } catch {
      setFormErr('Error de conexión. Verifica tu internet e intenta nuevamente.');
    }
    setLoading(false);
  };

  const getInviteLink = () => {
    if (!member) return 'https://bebecangrejo-web.vercel.app/club/';
    const baseUrl = typeof window !== 'undefined' ? `${window.location.origin}/club/` : 'https://bebecangrejo-web.vercel.app/club/';
    return `${baseUrl}?ref=${member.code}&de=${encodeURIComponent(member.name)}`;
  };

  const shareReferralWhatsApp = () => {
    if (!member) return;
    playTone('pop', soundEnabled);
    const inviteLink = getInviteLink();
    const msg = `🎁 ¡Hola! Te regalé tu *Sello 1 GRATIS* en *${RESTAURANT.name}* 🦀🍋\n\nActiva tu Tarjeta VIP con mi enlace aquí:\n${inviteLink}\n\n✨ En el Sello 4 llevas Chicha + cancha y chifles GRATIS, y al completar 7 sellos giras la *Ruleta VIP* (platos gratis, Delivery 1 mes y vales de hasta S/ 100) 🎡`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const copyInviteLink = () => {
    if (!member) return;
    const link = getInviteLink();
    try { navigator.clipboard?.writeText(link); } catch {}
    setCopiedLink(true);
    playTone('pop', soundEnabled);
    showToast('🔗 ¡Tu enlace de invitación fue copiado!');
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const shareInviteNative = async () => {
    if (!member) return;
    const link = getInviteLink();
    const text = `🎁 ¡Te regalé tu Sello 1 GRATIS en ${RESTAURANT.name}! Activa tu Tarjeta VIP y gira la Ruleta de hasta S/ 100 🦀🎡`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: `Invitación VIP · ${RESTAURANT.name}`, text, url: link });
        return;
      } catch {}
    }
    copyInviteLink();
  };

  const requestStampWhatsApp = () => {
    if (!member) return;
    playTone('pop', soundEnabled);
    const lines = [
      '🦀 *CLUB DE SELLOS — CEVICHERÍA BEBÉ CANGREJO*',
      `👤 *Cliente:* ${member.name}`,
      `📱 *Celular:* ${member.phone}`,
      `🔑 *Mi Código:* ${member.code}`,
      `⭐ *Sellos actuales:* ${member.stamps}/${MAX_STAMPS}`,
    ];
    if (member.invitedBy) {
      lines.push(`🤝 *Vengo referido por código:* ${member.invitedBy}${member.invitedByName ? ` (${member.invitedByName})` : ''}`);
    }
    lines.push('', '¡Hola! Quiero sumar mi sello de compra de hoy 🙌');
    window.open(`https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
  };

  const copyCode = () => {
    if (!member) return;
    try { navigator.clipboard?.writeText(member.code); } catch {}
    setCopiedCode(true);
    playTone('pop', soundEnabled);
    showToast(`Código ${member.code} copiado`);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-10">
      <div className="relative bg-gradient-to-br from-[#06182B] via-[#0B2542] to-[#13385E] text-white rounded-[32px] p-7 sm:p-10 overflow-hidden shadow-2xl">
        <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full bg-[#F59E0B]/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#FCD34D] text-xs font-black mb-3">
            <Award className="w-3.5 h-3.5" /> Club Bebé Cangrejo · Tarjeta Digital de Sellos
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight mb-3">
            Junta 7 sellos (¡el 1.° va gratis!) y gira la <span className="text-[#FCD34D]">Ruleta VIP (Platos GRATIS, S/ 15, S/ 30, S/ 50 y hasta <span className="whitespace-nowrap">S/ 100</span>)</span>
          </h1>
          <p className="text-sm sm:text-base text-white/80 leading-relaxed">
            Activa tu tarjeta en 10 segundos solo con tu nombre y celular. Tus sellos se actualizan en tiempo real en la nube tras cada compra y ganas <strong>+2 sellos extra</strong> por cada amigo que invites.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => { playTone('pop', soundEnabled); setWheelOpen(true); }}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#F59E0B] to-[#0284C7] hover:opacity-95 text-[#06182B] font-black text-xs sm:text-sm shadow-lg flex items-center gap-2 cursor-pointer"
            >
              <MiniWheelIcon className="w-5 h-5 shrink-0" />
              {member && member.stamps >= MAX_STAMPS ? '¡GIRAR MI RULETA VIP AHORA!' : 'Ver premios de la Ruleta VIP'}
            </button>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-[#F59E0B]/20 to-[#0284C7]/20 border border-[#FDE047]/55 text-[#FEF08A] text-xs font-black shadow-sm">
              <Trophy className="w-4 h-4 text-[#FDE047] shrink-0" />
              Premio mayor: Hasta S/ 100 + Platos GRATIS
            </span>
          </div>
        </div>
      </div>

      {!member ? (
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <form onSubmit={activateCard} className="lg:col-span-6 bg-white rounded-[28px] p-6 sm:p-8 border border-[#0A2239]/10 shadow-xl space-y-4">
            {formRef && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#FFF7ED] via-[#FEF3C7] to-[#DCFCE7] border-2 border-[#F59E0B]/50 space-y-1 shadow-sm">
                <p className="text-xs font-black uppercase text-[#B45309] flex items-center gap-1.5">
                  <Gift className="w-4 h-4 text-[#0284C7]" /> ¡Invitación VIP recibida!
                </p>
                <p className="text-sm font-black text-[#0A2239]">
                  {formRefName ? `¡${formRefName} te regaló tu Sello 1 GRATIS en Bebé Cangrejo! 🦀` : '¡Un amigo te regaló tu Sello 1 GRATIS en Bebé Cangrejo! 🦀'}
                </p>
                <p className="text-xs font-bold text-[#166534]">
                  Código <strong>#{formRef}</strong> aplicado · Activa tu tarjeta abajo en 10 segundos.
                </p>
              </div>
            )}
            <h2 className="text-2xl font-black text-[#0A2239]">Crea o consulta tu Tarjeta del Club</h2>
            <p className="text-sm text-[#64748B]">Si ya tienes tarjeta, pon tu mismo celular para ver tus sellos al instante.</p>

            <div>
              <label className="block text-xs font-extrabold uppercase text-[#64748B] mb-1.5">Tu nombre *</label>
              <input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Ej: Luisa Ramírez" className="w-full h-12 px-4 rounded-2xl border border-[#0A2239]/15 bg-[#FFFBF5] text-sm font-medium focus:outline-none focus:border-[#0284C7]" />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase text-[#64748B] mb-1.5">Tu celular WhatsApp *</label>
              <input value={formPhone} onChange={(e) => setFormPhone(e.target.value)} placeholder="Ej: 987 654 321" inputMode="tel" className="w-full h-12 px-4 rounded-2xl border border-[#0A2239]/15 bg-[#FFFBF5] text-sm font-medium focus:outline-none focus:border-[#0284C7]" />
            </div>

            <div className="p-4 rounded-2xl bg-[#FFF9F2] border border-[#F59E0B]/30 space-y-2.5">
              <label className="block text-xs font-extrabold uppercase text-[#B45309]">¿Te invitó un amigo? (Opcional)</label>
              <div className="grid sm:grid-cols-2 gap-2.5">
                <input value={formRef} onChange={(e) => setFormRef(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="Código de 4 dígitos" className="w-full h-11 px-3.5 rounded-xl border border-[#0A2239]/15 bg-white text-sm font-black tracking-widest" />
                <input value={formRefName} onChange={(e) => setFormRefName(e.target.value)} placeholder="Nombre de tu amigo" className="w-full h-11 px-3.5 rounded-xl border border-[#0A2239]/15 bg-white text-sm" />
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F0F9FF] border border-[#0284C7]/25 space-y-2">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => { setAcceptedTerms(e.target.checked); if (e.target.checked) setFormErr(''); }}
                  className="mt-0.5 w-4 h-4 accent-[#0284C7] rounded shrink-0 cursor-pointer"
                />
                <span className="text-xs text-[#0A2239] font-semibold leading-snug">
                  He leído y acepto las <strong>cláusulas y Términos y Condiciones</strong> del Club VIP, sellos y promociones.{' '}
                  <button
                    type="button"
                    onClick={() => setShowTermsBox((v) => !v)}
                    className="text-[#0284C7] font-black underline cursor-pointer"
                  >
                    {showTermsBox ? 'Ocultar cláusula' : 'Leer cláusula aquí'}
                  </button>
                </span>
              </label>

              {showTermsBox && (
                <div className="p-3 rounded-xl bg-white border border-[#0284C7]/15 text-[11px] text-[#334155] space-y-1.5 leading-relaxed">
                  <p><strong>• Tope y cálculo de sellos:</strong> +1 sello desde S/ 20 y +2 sellos desde S/ 50, calculados sobre el <strong>total final pagado en platos</strong> (después de descuentos y sin delivery). Máximo <strong>2 sellos por compra al día</strong> por celular.</p>
                  <p><strong>• Cupos de ahorro:</strong> Válidos por <strong>pedido único</strong> según stock de cupos; no acumulables con otros pedidos ni cupones.</p>
                  <p><strong>• Premios Ruleta VIP:</strong> Solo para consumo en carta/delivery (sin vuelto en efectivo), vigentes por <strong>30 días</strong>, canjeables en el siguiente pedido y sujetos a stock.</p>
                  <p><strong>• Uso correcto:</strong> Sellos personales e intransferibles. Bebé Cangrejo puede anular sellos de pedidos cancelados o cuentas duplicadas.</p>
                  <a href="/privacidad/#terminos" className="inline-block text-[#0284C7] font-extrabold underline pt-0.5">
                    Ver documento completo →
                  </a>
                </div>
              )}
            </div>

            {formErr && <p className="text-xs font-bold text-[#DC2626]">{formErr}</p>}

            <button type="submit" disabled={loading} className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-[#0284C7] to-[#06B6D4] hover:from-[#0369A1] hover:to-[#0891B2] disabled:opacity-60 text-white font-black text-base shadow-lg cursor-pointer">
              {loading ? 'Conectando...' : 'Ver / Activar mi Tarjeta Digital'}
            </button>
          </form>

          <div className="lg:col-span-6 space-y-4">
            <h3 className="text-xl font-black text-[#0A2239]">¿Cómo funciona paso a paso?</h3>
            {[
              { step: '01', title: 'Activa tu tarjeta en 10 segundos', desc: 'Solo pones tu nombre y celular. Se genera tu QR personal y tu código de 4 dígitos.' },
              { step: '02', title: 'Suma +1 sello desde S/ 20 (+2 desde S/ 50)', desc: 'Máximo 2 sellos por compra al día por celular. Nuestro equipo lo marca desde caja y aparece al instante.' },
              { step: '03', title: 'Sello 4: Botella de Chicha + cancha y chifles · Sello 7: ¡Ruleta VIP!', desc: 'Además, cada amigo que pida usando tu código te regala +2 sellos extra.' },
            ].map((s) => (
              <div key={s.step} className="bg-white rounded-3xl p-5 border border-[#0A2239]/10 shadow-sm flex gap-4 items-start">
                <span className="w-11 h-11 rounded-2xl bg-[#0A2239] text-[#FCD34D] font-black text-sm flex items-center justify-center shrink-0">{s.step}</span>
                <div>
                  <h4 className="font-black text-base text-[#0A2239]">{s.title}</h4>
                  <p className="text-sm text-[#475569] leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="relative rounded-[32px] bg-gradient-to-br from-[#081726] via-[#0F243B] to-[#1A3552] text-white p-6 sm:p-8 shadow-2xl border border-[#F59E0B]/40 overflow-hidden">
              <div className="flex items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-3">
                  <img src={IMAGES.mascot} alt={RESTAURANT.name} className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#FCD34D]" />
                  <div>
                    <p className="font-black text-lg leading-tight">{RESTAURANT.name}</p>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#FCD34D]">Tarjeta Oficial · En Vivo</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => syncFromCloud(member.phone, false)}
                    disabled={refreshing}
                    title="Actualizar sellos"
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-[#FCD34D] cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                  </button>
                  <span className="font-black text-2xl text-[#FCD34D] tabular-nums">{member.stamps}/{MAX_STAMPS}</span>
                </div>
              </div>

              {/* 7 Live Gold Stamps from Neon (Sello 1 bienvenida · Sello 4 Chicha+cancha+chifle · Sello 7 Ruleta VIP) */}
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 mb-4">
                {Array.from({ length: MAX_STAMPS }).map((_, idx) => {
                  const filled = idx < member.stamps;
                  const isFourth = idx === 3;
                  const isLast = idx === MAX_STAMPS - 1;
                  return (
                    <div
                      key={idx}
                      title={isFourth ? 'Sello 4: Botella de Chicha + cancha y chifles GRATIS' : isLast ? 'Sello 7: ¡Gira la Ruleta VIP!' : `Sello ${idx + 1}`}
                      className={`relative aspect-square rounded-2xl border-2 flex flex-col items-center justify-center transition-all ${
                        filled
                          ? 'bg-gradient-to-br from-[#FBBF24] to-[#F59E0B] border-[#FEF08A] text-[#06182B] shadow-[0_0_16px_rgba(251,191,36,0.45)] scale-105'
                          : isLast
                            ? 'bg-[#F59E0B]/15 border-dashed border-[#FCD34D]/80 text-[#FCD34D]'
                            : isFourth
                              ? 'bg-[#16A34A]/20 border-dashed border-[#4ADE80]/80 text-[#86EFAC]'
                              : 'bg-white/5 border-dashed border-white/25 text-white/40'
                      }`}
                    >
                      {filled ? (
                        <Star className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
                      ) : isLast ? (
                        <div className="flex flex-col items-center justify-center">
                          <MiniWheelIcon className="w-5 h-5 sm:w-6 sm:h-6 drop-shadow" />
                          <span className="text-[8px] font-black leading-none mt-0.5 text-[#FEF08A]">S/100</span>
                        </div>
                      ) : isFourth ? (
                        <div className="relative w-full h-full rounded-[13px] overflow-hidden">
                          <img src={IMAGES.premioSello4} alt="Botella de Chicha con cancha y chifles" className="w-full h-full object-cover opacity-95" />
                          <span className="absolute inset-x-0 bottom-0 bg-[#06182B]/80 text-[#86EFAC] text-[8px] font-black text-center leading-tight py-0.5">4.°</span>
                        </div>
                      ) : (
                        <span className="text-xs font-black">{idx + 1}</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {member.stamps >= 4 && member.stamps < MAX_STAMPS && (
                <div className="mb-5 p-3 rounded-2xl bg-[#16A34A]/20 border border-[#4ADE80]/45 text-xs text-[#DCFCE7] font-bold flex items-center gap-3">
                  <img src={IMAGES.premioSello4} alt="Botella de Chicha con cancha y chifles" className="w-10 h-10 rounded-xl object-cover ring-2 ring-[#4ADE80] shrink-0" />
                  <span>
                    <strong className="text-[#86EFAC]">¡Sello 4 desbloqueado!</strong> Llevas <strong>Botella de Chicha + cancha y chifles GRATIS</strong> en tu próximo pedido (y solo te faltan {MAX_STAMPS - member.stamps} para girar la Ruleta VIP).
                  </span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-5 pt-5 border-t border-white/15">
                <div className="flex items-center gap-4">
                  <QrBadge value={`BC-${member.phone}-${member.code}`} size={104} />
                  <div>
                    <p className="font-black text-xl">{member.name}</p>
                    <p className="text-xs text-[#FCD34D] font-bold">Cel: {member.phone} · Código #{member.code}</p>
                    <p className="text-xs text-white/80 mt-1">
                      {member.stamps >= MAX_STAMPS
                        ? '¡PREMIO LISTO! Gira tu Ruleta VIP y gana al instante'
                        : `Te faltan ${MAX_STAMPS - member.stamps} sello(s) para tu premio gratis`}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-2 w-full sm:w-auto shrink-0">
                  <button type="button" onClick={requestStampWhatsApp} className="px-4 py-3 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow cursor-pointer">
                    <MessageCircle className="w-4 h-4" /> Solicitar sello por WhatsApp
                  </button>
                  <button type="button" onClick={() => { setMember(null); try { localStorage.removeItem('bc_club_member'); } catch {} }} className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white/75 font-bold text-[11px] cursor-pointer">
                    Cambiar de celular
                  </button>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#16A34A]/30 shadow-sm flex items-center gap-3.5">
                <div className="relative w-16 h-16 rounded-2xl overflow-hidden ring-2 ring-[#16A34A]/50 shadow-md shrink-0">
                  <img src={IMAGES.premioSello4} alt="Botella de Chicha con cancha y chifles" className="w-full h-full object-cover" />
                  <span className="absolute inset-x-0 bottom-0 bg-[#15803D]/90 text-white text-[9px] font-black text-center py-0.5">GRATIS</span>
                </div>
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-[#16A34A]">Premio al 4.° sello</p>
                  <p className="font-black text-sm text-[#0A2239] mt-0.5">Botella de Chicha + cancha y chifles GRATIS</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">Se entrega en tu siguiente pedido sin reiniciar tu tarjeta.</p>
                </div>
              </div>
              <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#F59E0B]/40 shadow-sm flex items-center gap-3.5">
                <div className="relative w-16 h-16 rounded-2xl overflow-hidden ring-2 ring-[#F59E0B] shadow-md shrink-0">
                  <img src={IMAGES.cevichePescado} alt="Premios Ruleta VIP" className="w-full h-full object-cover" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-r from-[#0284C7] to-[#F59E0B] text-white text-[9px] font-black text-center py-0.5">HASTA S/100</span>
                </div>
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-[#0284C7] flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Premio mayor al 7.° sello
                  </p>
                  <p className="font-black text-sm text-[#0A2239] mt-0.5">{REWARD_TEXT}</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">+1 sello desde S/ 20 · +2 desde S/ 50 (máx. 2 sellos por compra al día). <a href="/privacidad/#terminos" className="text-[#0284C7] font-bold underline">Ver términos</a></p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-[28px] p-6 border border-[#0A2239]/10 shadow-xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16A34A]/15 text-[#15803D] text-xs font-black">
                <Users className="w-3.5 h-3.5" /> Invita y gana +2 sellos extra
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#FFF3E8] text-[#B45309] text-[11px] font-black">
                🤝 {member.referralsCount || 0} amigo(s) invitado(s)
              </span>
            </div>
            <h3 className="font-black text-2xl text-[#0A2239]">Regala Sello 1 GRATIS y gana +2 sellos</h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              Comparte tu enlace personal: tu amigo arranca con su <strong>Sello 1 GRATIS</strong> y apenas haga su primer pedido confirmado, el sistema te suma <strong>+2 sellos automáticos</strong>. ¡Con 3 amigos ya casi giras la Ruleta VIP!
            </p>
            <div className="p-4 rounded-2xl bg-[#0A2239] text-white flex items-center justify-between">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-white/60 font-bold">Tu código de invitación</span>
                <span className="font-black text-3xl tracking-[0.22em] text-[#FCD34D] tabular-nums">{member.code}</span>
              </div>
              <button type="button" onClick={copyCode} className="px-3.5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer">
                {copiedCode ? <Check className="w-4 h-4 text-[#4ADE80]" /> : <Copy className="w-4 h-4" />}
                {copiedCode ? 'Copiado' : 'Copiar'}
              </button>
            </div>
            <button type="button" onClick={shareReferralWhatsApp} className="w-full min-h-[50px] rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer">
              <MessageCircle className="w-4 h-4" /> Regalar Sello 1 por WhatsApp
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={copyInviteLink} className="py-2.5 px-3 rounded-xl bg-[#FFFBF5] hover:bg-[#FFF3E8] border border-[#0A2239]/15 text-[#0A2239] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
                {copiedLink ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5 text-[#0284C7]" />}
                {copiedLink ? '¡Enlace copiado!' : 'Copiar enlace'}
              </button>
              <button type="button" onClick={shareInviteNative} className="py-2.5 px-3 rounded-xl bg-[#0A2239] hover:bg-[#0284C7] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors">
                <Share2 className="w-3.5 h-3.5" /> Más apps
              </button>
            </div>
          </div>
        </div>
      )}

      {wheelOpen && (
        <RuletaVipModal
          member={member}
          soundEnabled={soundEnabled}
          onClose={() => setWheelOpen(false)}
          onMemberUpdated={(updated) => {
            const normalized = {
              name: updated.name,
              phone: updated.phone,
              code: updated.code,
              stamps: Number(updated.stamps || 0),
              redeemedCount: Number(updated.redeemed_count || 0),
              referralsCount: Number(updated.referrals_count || 0),
              invitedBy: updated.invited_by || null,
              invitedByName: updated.invited_by_name || null,
              lastPrize: updated.last_prize || '',
            };
            setMember(normalized);
            try { localStorage.setItem('bc_club_member', JSON.stringify(normalized)); } catch {}
          }}
        />
      )}
    </div>
  );
}
