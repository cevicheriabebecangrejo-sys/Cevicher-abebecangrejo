'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles, Gift, MessageCircle, RotateCw, Download, Trophy } from 'lucide-react';
import { RESTAURANT, IMAGES, ALL_CATALOG } from '../data/restaurant';
import { useApp } from '../context/AppContext';
import { playTone } from '../utils/sounds';

const SLICES = [
  { id: 'ceviche', dishId: 'ceviche-pescado', fallbackImg: IMAGES.cevichePescado, label: 'Ceviche de Pescado', shortLabel: 'Ceviche', gradStart: '#FF6B3D', gradEnd: '#B92B0C', textColor: '#FFFFFF', kind: 'dish' },
  { id: 's10', label: 'S/ 10 de descuento', shortLabel: 'S/ 10 Dscto', gradStart: '#059669', gradEnd: '#064E3B', textColor: '#D1FAE5', kind: 'bill10' },
  { id: 'retry', label: '¡Casi! Gira otra vez', shortLabel: 'Otra vez', gradStart: '#475569', gradEnd: '#1E293B', textColor: '#F8FAFC', kind: 'retry' },
  { id: 'duo', dishId: 'duo-pota', fallbackImg: IMAGES.duo, label: 'Dúo con Pota + Chicha', shortLabel: 'Dúo + Chicha', gradStart: '#16A34A', gradEnd: '#14532D', textColor: '#FFFFFF', kind: 'dish' },
  { id: 'leche', dishId: 'leche-tigre', fallbackImg: IMAGES.lecheCausa, label: 'Leche de Tigre GRATIS', shortLabel: 'Leche Tigre', gradStart: '#0284C7', gradEnd: '#0C4A6E', textColor: '#FFFFFF', kind: 'dish' },
  { id: 'trio', dishId: 'trio-pota', fallbackImg: IMAGES.trio, label: 'Trío con Pota + Chicha', shortLabel: 'Trío + Chicha', gradStart: '#9333EA', gradEnd: '#581C87', textColor: '#FFFFFF', kind: 'dish' },
  { id: 'ronda', dishId: 'ronda-1', fallbackImg: IMAGES.ronda, label: 'Ronda Marina Familiar', shortLabel: 'Ronda Marina', gradStart: '#EA580C', gradEnd: '#7C2D12', textColor: '#FEF3C7', kind: 'dish' },
  { id: 's100', label: 'S/ 100 en consumo', shortLabel: 'S/ 100', gradStart: '#1D4ED8', gradEnd: '#172554', textColor: '#FEF08A', kind: 'bill100' },
];

const SLICE_DEG = 360 / SLICES.length; // 45 deg
const LED_BULBS = Array.from({ length: 24 }, (_, i) => i * 15);
const CONFETTI_PIECES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 3.7 + 1.5) % 97}%`,
  delay: `${(i % 7) * 0.12}s`,
  duration: `${1.7 + (i % 4) * 0.35}s`,
  color: ['#FDE047', '#F59E0B', '#E65127', '#4ADE80', '#38BDF8', '#FFFFFF'][i % 6],
  size: i % 3 === 0 ? 10 : 7,
}));

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeSlice(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

function BanknoteBadge({ amount = '100', className = 'w-14 h-9' }) {
  const is100 = amount === '100';
  return (
    <svg viewBox="0 0 84 48" className={className} aria-label={`Billete S/ ${amount}`}>
      <defs>
        <linearGradient id={`bn-${amount}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={is100 ? '#3B82F6' : '#10B981'} />
          <stop offset="50%" stopColor={is100 ? '#1D4ED8' : '#047857'} />
          <stop offset="100%" stopColor={is100 ? '#1E3A8A' : '#064E3B'} />
        </linearGradient>
      </defs>
      <rect x="1.5" y="1.5" width="81" height="45" rx="6" fill={`url(#bn-${amount})`} stroke={is100 ? '#FDE047' : '#A7F3D0'} strokeWidth="2" />
      <rect x="5" y="5" width="74" height="38" rx="3.5" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" strokeDasharray="2 1.5" />
      {/* Security holographic band */}
      <rect x="61" y="3" width="6" height="42" fill={is100 ? 'rgba(253,224,71,0.45)' : 'rgba(167,243,208,0.4)'} />
      {/* Peruvian seal emblem */}
      <circle cx="17" cy="24" r="9" fill="rgba(255,255,255,0.16)" stroke={is100 ? '#FDE047' : '#A7F3D0'} strokeWidth="1" />
      <text x="17" y="27" textAnchor="middle" fill={is100 ? '#FEF08A' : '#ECFDF5'} fontSize="8.5" fontWeight="900">🇵🇪</text>
      {/* Main Denomination */}
      <text x="45" y="25" textAnchor="middle" fill="#FFFFFF" fontSize={is100 ? '15.5' : '16.5'} fontWeight="900" style={{ letterSpacing: '-0.5px' }}>
        S/ {amount}
      </text>
      <text x="45" y="36" textAnchor="middle" fill={is100 ? '#FEF08A' : '#A7F3D0'} fontSize="6.5" fontWeight="800" style={{ letterSpacing: '0.8px' }}>
        {is100 ? 'CIEN SOLES' : 'DIEZ SOLES'}
      </text>
    </svg>
  );
}

export default function RuletaVipModal({ member, onClose, onMemberUpdated, soundEnabled = true }) {
  const { getDishImage } = useApp();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const tickTimersRef = useRef([]);

  const canSpin = Number(member?.stamps || 0) >= 6;

  const getSliceImage = (sl) => {
    if (!sl?.dishId) return sl?.fallbackImg || '';
    const dish = ALL_CATALOG.find((d) => d.id === sl.dishId);
    return dish ? getDishImage(dish) : sl.fallbackImg;
  };

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape' && !spinning) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
      tickTimersRef.current.forEach(clearTimeout);
    };
  }, [spinning, onClose]);

  const scheduleTicks = () => {
    tickTimersRef.current.forEach(clearTimeout);
    tickTimersRef.current = [];
    if (!soundEnabled) return;
    const delays = [
      120, 230, 350, 480, 620, 770, 930, 1110, 1310, 1530,
      1780, 2060, 2370, 2720, 3110, 3550, 4050, 4480,
    ];
    delays.forEach((ms) => {
      const id = setTimeout(() => playTone('click', true), ms);
      tickTimersRef.current.push(id);
    });
  };

  const handleSpin = async () => {
    if (spinning || !canSpin) return;
    setSpinning(true);
    setResult(null);
    setErr('');
    playTone('pop', soundEnabled);

    try {
      const res = await fetch('/api/club/spin/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: member.phone }),
      });
      const data = await res.json();
      if (!res.ok || !data.prize) {
        setErr(data.error || 'No se pudo girar la ruleta.');
        setSpinning(false);
        return;
      }

      const idx = Number(data.sliceIndex || 0);
      const sliceCenter = idx * SLICE_DEG + SLICE_DEG / 2;
      const targetMod = (360 - sliceCenter + 360) % 360;
      const currentMod = ((rotation % 360) + 360) % 360;
      const delta = (targetMod - currentMod + 360) % 360;
      const extraSpins = 7 * 360;
      const nextRotation = rotation + extraSpins + delta;
      setRotation(nextRotation);
      scheduleTicks();

      setTimeout(() => {
        setSpinning(false);
        setResult({ prize: data.prize, retry: Boolean(data.retry), slice: SLICES[idx] || null });
        playTone(data.retry ? 'pop' : 'chime', soundEnabled);
        if (data.member && onMemberUpdated) {
          onMemberUpdated(data.member);
        }
      }, 4900);
    } catch {
      setErr('Error de conexión con la nube. Intenta de nuevo.');
      setSpinning(false);
    }
  };

  const claimWhatsApp = () => {
    if (!result?.prize || !member) return;
    const msg = `🎉🦀 *¡GANÉ EN LA RULETA VIP — CEVICHERÍA BEBÉ CANGREJO!*\n\n👤 *Cliente:* ${member.name}\n📱 *Celular:* ${member.phone}\n🔑 *Código:* ${member.code}\n🎁 *Premio ganado:* ${result.prize.label}\n\n¡Hola! Quiero coordinar el canje de mi premio 🙌`;
    window.open(`https://wa.me/${RESTAURANT.whatsappNumber}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const downloadPrizeCard = () => {
    if (!result?.prize || !member) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext('2d');
      const drawRoundRect = (x, y, w, h, r) => {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
      };

      const bg = ctx.createLinearGradient(0, 0, 0, 1920);
      bg.addColorStop(0, '#041222');
      bg.addColorStop(0.5, '#0D2F54');
      bg.addColorStop(1, '#041222');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1080, 1920);

      ctx.save();
      ctx.translate(540, 920);
      for (let i = 0; i < 16; i++) {
        ctx.rotate((Math.PI * 2) / 16);
        ctx.fillStyle = 'rgba(253, 224, 71, 0.045)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-45, -900);
        ctx.lineTo(45, -900);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      const glow = ctx.createRadialGradient(540, 920, 60, 540, 920, 580);
      glow.addColorStop(0, 'rgba(245, 158, 11, 0.42)');
      glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 1080, 1920);

      const colors = ['#FDE047', '#E65127', '#4ADE80', '#38BDF8', '#FFFFFF'];
      for (let i = 0; i < 28; i++) {
        ctx.fillStyle = colors[i % colors.length];
        ctx.globalAlpha = 0.75;
        const side = i % 2 === 0 ? 45 + ((i * 23) % 70) : 965 + ((i * 19) % 70);
        const cy = 140 + ((i * 137) % 1640);
        ctx.beginPath();
        ctx.arc(side, cy, (i % 3) * 4 + 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
      ctx.strokeStyle = '#FCD34D';
      ctx.lineWidth = 3;
      drawRoundRect(150, 160, 780, 82, 41);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FDE047';
      ctx.font = 'bold 31px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🦀 CEVICHERÍA BEBÉ CANGREJO · JICAMARCA', 540, 212);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 72px sans-serif';
      ctx.fillText('¡GANÉ EN LA', 540, 385);
      ctx.fillStyle = '#FDE047';
      ctx.font = '900 86px sans-serif';
      ctx.fillText('RULETA VIP! 🎉', 540, 488);

      ctx.fillStyle = 'rgba(6, 24, 43, 0.92)';
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 7;
      drawRoundRect(95, 585, 890, 690, 52);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FCD34D';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('🏆 MI PREMIO GANADO', 540, 690);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 72px sans-serif';
      const words = String(result.prize.label || '').split(' ');
      const lines = [];
      let line = '';
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > 760) {
          lines.push(line);
          line = w;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      const startY = lines.length > 1 ? 810 : 865;
      lines.slice(0, 3).forEach((ln, idx) => {
        ctx.fillText(ln, 540, startY + idx * 88);
      });

      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      drawRoundRect(160, 1055, 760, 145, 28);
      ctx.fill();

      ctx.fillStyle = '#E2E8F0';
      ctx.font = 'bold 31px sans-serif';
      ctx.fillText(`Ganador: ${member.name}`, 540, 1114);
      ctx.fillStyle = '#4ADE80';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(`Código VIP: ${member.code}  ·  5.0 ⭐ Google Maps`, 540, 1168);

      const ctaGrad = ctx.createLinearGradient(150, 1420, 930, 1530);
      ctaGrad.addColorStop(0, '#E65127');
      ctaGrad.addColorStop(1, '#F59E0B');
      ctx.fillStyle = ctaGrad;
      drawRoundRect(145, 1415, 790, 114, 57);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 36px sans-serif';
      ctx.fillText('Pide y juega en bebecangrejo-web.vercel.app', 540, 1485);

      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.font = 'bold 29px sans-serif';
      ctx.fillText(`WhatsApp ${RESTAURANT.phoneDisplay} · Delivery en Jicamarca`, 540, 1610);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'premio-bebe-cangrejo.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      playTone('pop', soundEnabled);
    } catch {
      // ignore canvas errors
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-2.5 sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#020A14]/92 backdrop-blur-md" onClick={() => !spinning && onClose()} />
      <div className="relative w-full max-w-[440px] bg-gradient-to-b from-[#06182C] via-[#0B2542] to-[#051426] text-white rounded-[32px] p-4 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.8)] border-2 border-[#F59E0B]/50 max-h-[93vh] overflow-y-auto overflow-x-hidden animate-pop-in">
        <div className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-40 rounded-full bg-[#F59E0B]/25 blur-3xl" />

        {result && !result.retry && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden z-30" aria-hidden="true">
            {CONFETTI_PIECES.map((p) => (
              <span
                key={p.id}
                className="confetti-piece"
                style={{
                  left: p.left,
                  width: `${p.size}px`,
                  height: `${p.size * 1.4}px`,
                  backgroundColor: p.color,
                  animationDelay: p.delay,
                  animationDuration: p.duration,
                }}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          disabled={spinning}
          onClick={onClose}
          aria-label="Cerrar ruleta"
          className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center cursor-pointer disabled:opacity-40 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="relative z-10 text-center mb-2.5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#F59E0B]/25 to-[#E65127]/25 border border-[#FDE047]/45 text-[#FDE047] text-[11px] font-black uppercase tracking-wider shadow">
            <Sparkles className="w-3.5 h-3.5" /> Ruleta VIP · Bebé Cangrejo
          </span>
          <h3 className="text-2xl font-black mt-1.5 tracking-tight bg-gradient-to-r from-white via-[#FEF08A] to-white bg-clip-text text-transparent">
            ¡Gira y gana al instante!
          </h3>
          <p className="text-xs text-white/75 mt-0.5">
            Platos reales gratis, billetes de <strong className="text-[#4ADE80]">S/ 10</strong> y hasta <strong className="text-[#FDE047] whitespace-nowrap">S/ 100</strong>
          </p>
        </div>

        {/* Luxury Photorealistic Casino Wheel Stage */}
        <div className="relative w-[312px] h-[312px] sm:w-[340px] sm:h-[340px] mx-auto my-3.5 select-none">
          <div className={`pointer-events-none absolute -inset-3 rounded-full blur-2xl transition-opacity duration-500 ${spinning ? 'bg-[#F59E0B]/50 opacity-100' : 'bg-[#F59E0B]/25 opacity-80'}`} />

          {/* 3D Metallic Pointer Ticker at Top */}
          <div className={`absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 origin-top ${spinning ? 'animate-pointer-tick' : ''}`}>
            <svg width="40" height="46" viewBox="0 0 38 44" className="drop-shadow-[0_6px_10px_rgba(0,0,0,0.8)]">
              <defs>
                <linearGradient id="ptrGold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FEF08A" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#92400E" />
                </linearGradient>
              </defs>
              <path d="M19 42 L4 10 C4 4 10 2 19 2 C28 2 34 4 34 10 Z" fill="url(#ptrGold)" stroke="#FFFBEB" strokeWidth="2" />
              <circle cx="19" cy="12" r="5" fill="#E65127" stroke="#FEF08A" strokeWidth="2" />
            </svg>
          </div>

          {/* 3D Metallic Gold Bezel with 24 Glowing LED Bulbs */}
          <div className="relative w-full h-full rounded-full p-[15px] bg-gradient-to-b from-[#FEF08A] via-[#D97706] to-[#78350F] shadow-[0_16px_42px_rgba(0,0,0,0.7),inset_0_2px_4px_rgba(255,255,255,0.75)] border border-[#FEF08A]/75">
            {LED_BULBS.map((deg, idx) => {
              const rad = ((deg - 90) * Math.PI) / 180;
              const x = 50 + 47.5 * Math.cos(rad);
              const y = 50 + 47.5 * Math.sin(rad);
              const isEven = idx % 2 === 0;
              return (
                <span
                  key={deg}
                  className={`pointer-events-none absolute w-2 h-2 -ml-1 -mt-1 rounded-full ${spinning ? 'animate-led-fast' : 'animate-led-slow'}`}
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    backgroundColor: isEven ? '#FEF9C3' : '#FDBA74',
                    boxShadow: isEven ? '0 0 8px #FDE047, 0 0 14px #F59E0B' : '0 0 6px #FB923C',
                    animationDelay: isEven ? '0s' : '0.4s',
                  }}
                />
              );
            })}

            <div className="relative w-full h-full rounded-full overflow-hidden shadow-[inset_0_0_18px_rgba(0,0,0,0.8)] ring-2 ring-[#451A03]">
              <div
                className="w-full h-full rounded-full"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: spinning ? 'transform 4.8s cubic-bezier(0.1, 0.88, 0.14, 1)' : 'none',
                }}
              >
                <svg viewBox="0 0 340 340" className="w-full h-full">
                  <defs>
                    {SLICES.map((sl, i) => {
                      const mid = i * SLICE_DEG + SLICE_DEG / 2;
                      const imgPos = polarToCartesian(170, 170, 124, mid);
                      return (
                        <React.Fragment key={`defs-${sl.id}`}>
                          <radialGradient id={`sg-${sl.id}`} cx="50%" cy="50%" r="58%">
                            <stop offset="10%" stopColor={sl.gradStart} />
                            <stop offset="100%" stopColor={sl.gradEnd} />
                          </radialGradient>
                          {sl.kind === 'dish' && (
                            <clipPath id={`clip-dish-${sl.id}`}>
                              <circle cx={imgPos.x} cy={imgPos.y} r="25" />
                            </clipPath>
                          )}
                        </React.Fragment>
                      );
                    })}
                    <radialGradient id="wheelDome" cx="35%" cy="22%" r="72%">
                      <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                      <stop offset="55%" stopColor="rgba(255,255,255,0.02)" />
                      <stop offset="100%" stopColor="rgba(0,0,0,0.25)" />
                    </radialGradient>
                  </defs>

                  {SLICES.map((sl, i) => {
                    const start = i * SLICE_DEG;
                    const end = start + SLICE_DEG;
                    const mid = start + SLICE_DEG / 2;
                    const pinPos = polarToCartesian(170, 170, 161, start);
                    const iconPos = polarToCartesian(170, 170, 124, mid);
                    const labelPos = polarToCartesian(170, 170, 80, mid);
                    const imgHref = sl.kind === 'dish' ? getSliceImage(sl) : '';

                    return (
                      <g key={sl.id}>
                        <path
                          d={describeSlice(170, 170, 170, start, end)}
                          fill={`url(#sg-${sl.id})`}
                          stroke="#FDE047"
                          strokeWidth="2"
                        />

                        {/* Visual Medallion: Real Dish Photo OR Realistic Peruvian Bill OR Retry Badge */}
                        {sl.kind === 'dish' && (
                          <g>
                            <circle cx={iconPos.x} cy={iconPos.y} r="26.5" fill="#06182B" stroke="#FEF08A" strokeWidth="2.4" />
                            <image
                              href={imgHref}
                              x={iconPos.x - 25}
                              y={iconPos.y - 25}
                              width="50"
                              height="50"
                              preserveAspectRatio="xMidYMid slice"
                              clipPath={`url(#clip-dish-${sl.id})`}
                            />
                          </g>
                        )}

                        {(sl.kind === 'bill100' || sl.kind === 'bill10') && (
                          <g transform={`translate(${iconPos.x}, ${iconPos.y}) rotate(${mid})`}>
                            <rect
                              x="-28"
                              y="-17"
                              width="56"
                              height="34"
                              rx="5"
                              fill={sl.kind === 'bill100' ? '#1E40AF' : '#047857'}
                              stroke={sl.kind === 'bill100' ? '#FDE047' : '#A7F3D0'}
                              strokeWidth="2"
                            />
                            <rect
                              x="-24"
                              y="-13"
                              width="48"
                              height="26"
                              rx="2.5"
                              fill="none"
                              stroke="rgba(255,255,255,0.4)"
                              strokeWidth="0.9"
                              strokeDasharray="2 1.5"
                            />
                            <rect
                              x="14"
                              y="-16"
                              width="4.5"
                              height="32"
                              fill={sl.kind === 'bill100' ? 'rgba(253,224,71,0.55)' : 'rgba(167,243,208,0.45)'}
                            />
                            <text
                              x="-2"
                              y="2"
                              textAnchor="middle"
                              fill="#FFFFFF"
                              fontSize={sl.kind === 'bill100' ? '12.5' : '13.5'}
                              fontWeight="900"
                            >
                              {sl.kind === 'bill100' ? 'S/100' : 'S/10'}
                            </text>
                            <text
                              x="-2"
                              y="11"
                              textAnchor="middle"
                              fill={sl.kind === 'bill100' ? '#FEF08A' : '#A7F3D0'}
                              fontSize="5.2"
                              fontWeight="900"
                            >
                              {sl.kind === 'bill100' ? 'CIEN SOLES' : 'DIEZ SOLES'}
                            </text>
                          </g>
                        )}

                        {sl.kind === 'retry' && (
                          <g transform={`translate(${iconPos.x}, ${iconPos.y}) rotate(${mid})`}>
                            <circle cx="0" cy="0" r="22" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
                            <text x="0" y="2" textAnchor="middle" dominantBaseline="middle" fontSize="20">🔄</text>
                          </g>
                        )}

                        {/* Short crisp label */}
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          fill={sl.textColor}
                          fontSize="9.8"
                          fontWeight="900"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${mid}, ${labelPos.x}, ${labelPos.y})`}
                        >
                          {sl.shortLabel}
                        </text>

                        {/* Metallic rim pin */}
                        <circle cx={pinPos.x} cy={pinPos.y} r="3.6" fill="#FEF08A" stroke="#78350F" strokeWidth="1.2" />
                      </g>
                    );
                  })}

                  <circle cx="170" cy="170" r="169" fill="url(#wheelDome)" pointerEvents="none" />
                </svg>
              </div>

              {/* 3D Embossed Center Hub with Real Mascot */}
              <button
                type="button"
                onClick={handleSpin}
                disabled={!canSpin || spinning}
                aria-label="Girar ruleta"
                className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[66px] h-[66px] rounded-full bg-gradient-to-b from-[#FEF08A] via-[#F59E0B] to-[#92400E] p-[4px] shadow-[0_6px_22px_rgba(0,0,0,0.7)] transition-transform ${canSpin && !spinning ? 'hover:scale-105 active:scale-95 cursor-pointer' : 'cursor-default'}`}
              >
                <span className="w-full h-full rounded-full overflow-hidden bg-[#06182B] flex items-center justify-center border border-[#FEF08A]/50">
                  <img src={IMAGES.mascot} alt="Bebé Cangrejo" className="w-full h-full object-cover" />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Visual Prize Preview Strip */}
        <div className="relative z-10 mb-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {SLICES.filter((s) => s.kind !== 'retry').map((s) => (
              <div
                key={s.id}
                className="shrink-0 flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-white/10 border border-white/15"
              >
                {s.kind === 'dish' ? (
                  <img src={getSliceImage(s)} alt={s.shortLabel} className="w-7 h-7 rounded-lg object-cover ring-1 ring-[#FDE047]/60" />
                ) : (
                  <BanknoteBadge amount={s.kind === 'bill100' ? '100' : '10'} className="w-10 h-6" />
                )}
                <span className="text-[11px] font-extrabold text-white/95 whitespace-nowrap">{s.shortLabel}</span>
              </div>
            ))}
          </div>
        </div>

        {err && <p className="text-xs font-bold text-[#FCA5A5] text-center mb-2">{err}</p>}

        {/* Result Box with Real Photo or Banknote */}
        {result && (
          <div className={`relative z-20 p-4 rounded-2xl border-2 text-center space-y-2.5 my-2.5 shadow-xl ${result.retry ? 'bg-white/10 border-white/25' : 'bg-gradient-to-b from-[#F59E0B]/25 to-[#0A2239]/90 border-[#FDE047]'}`}>
            <p className="text-xs font-black uppercase tracking-wider text-[#FDE047] flex items-center justify-center gap-1.5">
              {result.retry ? '😮 ¡Qué suspenso!' : <><Trophy className="w-4 h-4" /> ¡FELICIDADES, GANASTE!</>}
            </p>
            {!result.retry && result.slice && (
              <div className="flex justify-center py-1">
                {result.slice.kind === 'dish' ? (
                  <img
                    src={getSliceImage(result.slice)}
                    alt={result.prize.label}
                    className="w-24 h-24 rounded-2xl object-cover ring-2 ring-[#FDE047] shadow-xl"
                  />
                ) : (
                  <BanknoteBadge amount={result.slice.kind === 'bill100' ? '100' : '10'} className="w-32 h-20 drop-shadow-xl" />
                )}
              </div>
            )}
            <p className="text-xl sm:text-2xl font-black text-white leading-tight">{result.prize.label}</p>
            {result.retry ? (
              <p className="text-xs text-white/85">¡No pierdes tus 6 sellos! Toca el botón dorado para girar otra vez gratis.</p>
            ) : (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] text-white/80">Tu premio ya quedó registrado en caja. Reclámalo ahora:</p>
                <button
                  type="button"
                  onClick={claimWhatsApp}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#16A34A] to-[#15803D] hover:opacity-95 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" /> Reclamar por WhatsApp
                </button>
                <button
                  type="button"
                  onClick={downloadPrizeCard}
                  className="w-full py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#FDE047]" /> 📸 Descargar premio para Story
                </button>
              </div>
            )}
          </div>
        )}

        {/* Action Button */}
        <div className="relative z-10 mt-2.5">
          {canSpin ? (
            <button
              type="button"
              onClick={handleSpin}
              disabled={spinning}
              className="w-full py-3.5 rounded-2xl shimmer-gold hover:opacity-95 disabled:opacity-60 text-[#06182B] font-black text-base shadow-[0_10px_28px_rgba(245,158,11,0.45)] flex items-center justify-center gap-2 cursor-pointer tap-bounce"
            >
              <RotateCw className={`w-5 h-5 ${spinning ? 'animate-spin' : ''}`} />
              {spinning ? 'Girando la suerte...' : result?.retry ? '¡Girar otra vez GRATIS!' : '¡GIRAR RULETA VIP!'}
            </button>
          ) : (
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 text-center space-y-1">
              <p className="text-xs font-black text-[#FDE047] flex items-center justify-center gap-1.5">
                <Gift className="w-4 h-4" /> Te faltan {Math.max(0, 6 - Number(member?.stamps || 0))} sello(s) para girar
              </p>
              <p className="text-[11px] text-white/75">Junta 6 sellos con tus compras o invitando amigos (+2 sellos).</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
}
