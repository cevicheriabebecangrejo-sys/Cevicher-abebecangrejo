'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Sparkles, Gift, MessageCircle, RotateCw, Download, Trophy, Share2 } from 'lucide-react';
import { RESTAURANT, IMAGES, ALL_CATALOG } from '../data/restaurant';
import { useApp } from '../context/AppContext';
import { playTone } from '../utils/sounds';

const SLICES = [
  { id: 'ceviche-pota', dishId: 'ceviche-pota', fallbackImg: IMAGES.cevichePota, label: 'Ceviche de Pota GRATIS', shortLabel: 'Cev. Pota', radialLabel: 'Ceviche Pota', gradStart: '#FF6B3D', gradEnd: '#B92B0C', textColor: '#FFFFFF', kind: 'dish' },
  { id: 's15', amount: '15', label: 'S/ 15 de descuento', shortLabel: 'S/ 15 Dscto', radialLabel: 'S/ 15 Dscto', gradStart: '#059669', gradEnd: '#064E3B', textColor: '#D1FAE5', kind: 'bill' },
  { id: 'chicha-1l', dishId: 'chicha-morada', fallbackImg: IMAGES.chicha, label: 'Jarra 1L Chicha + Cancha GRATIS', shortLabel: 'Chicha 1L', radialLabel: 'Chicha 1L', gradStart: '#A855F7', gradEnd: '#581C87', textColor: '#F3E8FF', kind: 'dish' },
  { id: 'leche', dishId: 'leche-tigre', fallbackImg: IMAGES.lecheCausa, label: 'Leche de Tigre GRATIS', shortLabel: 'Leche Tigre', radialLabel: 'Leche Tigre', gradStart: '#0284C7', gradEnd: '#0C4A6E', textColor: '#FFFFFF', kind: 'dish' },
  { id: 's30', amount: '30', label: 'Cupón S/ 30 en consumo', shortLabel: 'Cupón S/ 30', radialLabel: 'Cupón S/ 30', gradStart: '#EC4899', gradEnd: '#831843', textColor: '#FCE7F3', kind: 'bill' },
  { id: 'retry-1', label: '¡Casi! Gira otra vez', shortLabel: 'Otra vez', radialLabel: 'Otra vez', gradStart: '#475569', gradEnd: '#1E293B', textColor: '#F8FAFC', kind: 'retry' },
  { id: 'ceviche-pescado', dishId: 'ceviche-pescado', fallbackImg: IMAGES.cevichePescado, label: 'Ceviche de Pescado GRATIS', shortLabel: 'Cev. Pescado', radialLabel: 'Cev. Pescado', gradStart: '#EF4444', gradEnd: '#991B1B', textColor: '#FFFFFF', kind: 'dish' },
  { id: 'combo-delivery-chicha', fallbackImg: IMAGES.premioSello4, label: 'Delivery GRATIS 1 Mes + Chicha en cada pedido', shortLabel: 'Delivery 1 Mes', radialLabel: 'Delivery 1 Mes', gradStart: '#14B8A6', gradEnd: '#115E59', textColor: '#CCFBF1', kind: 'vip-pass' },
  { id: 'chicharron-pota', dishId: 'chicharron-pota', fallbackImg: IMAGES.chicharronChicha, label: 'Chicharrón de Pota GRATIS', shortLabel: 'Chicharrón', radialLabel: 'Chicharrón', gradStart: '#F59E0B', gradEnd: '#92400E', textColor: '#FEF3C7', kind: 'dish' },
  { id: 's50', amount: '50', label: 'S/ 50 en consumo', shortLabel: 'S/ 50', radialLabel: 'Vale S/ 50', gradStart: '#EA580C', gradEnd: '#7C2D12', textColor: '#FEF3C7', kind: 'bill' },
  { id: 'duo', dishId: 'duo-pota', fallbackImg: IMAGES.duo, label: 'Dúo con Pota + Chicha', shortLabel: 'Dúo + Chicha', radialLabel: 'Dúo + Chicha', gradStart: '#16A34A', gradEnd: '#14532D', textColor: '#FFFFFF', kind: 'dish' },
  { id: 'retry-2', label: '¡Casi! Gira otra vez', shortLabel: 'Otra vez', radialLabel: 'Otra vez', gradStart: '#475569', gradEnd: '#1E293B', textColor: '#F8FAFC', kind: 'retry' },
  { id: 's100', amount: '100', label: 'S/ 100 en consumo', shortLabel: 'S/ 100', radialLabel: 'Vale S/ 100', gradStart: '#1D4ED8', gradEnd: '#172554', textColor: '#FEF08A', kind: 'bill' },
];

const BILL_THEMES = {
  '15': { c1: '#10B981', c2: '#047857', c3: '#064E3B', stroke: '#A7F3D0', band: 'rgba(167,243,208,0.45)', sub: 'DESCUENTO', accent: '#34D399' },
  '30': { c1: '#EC4899', c2: '#BE185D', c3: '#831843', stroke: '#FCE7F3', band: 'rgba(252,231,243,0.45)', sub: 'CUPÓN VIP', accent: '#F472B6' },
  '50': { c1: '#F97316', c2: '#C2410C', c3: '#7C2D12', stroke: '#FDE68A', band: 'rgba(253,230,138,0.5)', sub: 'CINCUENTA', accent: '#FDBA74' },
  '100': { c1: '#3B82F6', c2: '#1D4ED8', c3: '#1E3A8A', stroke: '#FDE047', band: 'rgba(253,224,71,0.55)', sub: 'CIEN SOLES', accent: '#FDE047' },
};

const SLICE_DEG = 360 / SLICES.length;
const LED_BULBS = Array.from({ length: 26 }, (_, i) => (i * 360) / 26);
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

function loadCanvasImage(src) {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 3500);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawImageCover(ctx, img, x, y, w, h) {
  if (!img || !img.naturalWidth || !img.naturalHeight) return;
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function drawSparkleStar(ctx, cx, cy, outerR, innerR, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function BanknoteBadge({ amount = '100', className = 'w-14 h-9' }) {
  const th = BILL_THEMES[amount] || BILL_THEMES['100'];
  return (
    <svg viewBox="0 0 84 48" className={className} aria-label={`Billete S/ ${amount}`}>
      <defs>
        <linearGradient id={`bn-${amount}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={th.c1} />
          <stop offset="50%" stopColor={th.c2} />
          <stop offset="100%" stopColor={th.c3} />
        </linearGradient>
      </defs>
      <rect x="1.5" y="1.5" width="81" height="45" rx="6" fill={`url(#bn-${amount})`} stroke={th.stroke} strokeWidth="2" />
      <rect x="5" y="5" width="74" height="38" rx="3.5" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" strokeDasharray="2 1.5" />
      <rect x="61" y="3" width="6" height="42" fill={th.band} />
      <circle cx="17" cy="24" r="9" fill="rgba(255,255,255,0.16)" stroke={th.stroke} strokeWidth="1" />
      <text x="17" y="27" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontWeight="900">🇵🇪</text>
      <text x="45" y="25" textAnchor="middle" fill="#FFFFFF" fontSize={amount === '100' ? '15.5' : '16.5'} fontWeight="900" style={{ letterSpacing: '-0.5px' }}>
        S/ {amount}
      </text>
      <text x="45" y="36" textAnchor="middle" fill={th.stroke} fontSize="6.5" fontWeight="800" style={{ letterSpacing: '0.7px' }}>
        {th.sub}
      </text>
    </svg>
  );
}

export default function RuletaVipModal({ member, onClose, onMemberUpdated, soundEnabled = true }) {
  const { getDishImage } = useApp();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [sharingStory, setSharingStory] = useState(false);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');
  const tickTimersRef = useRef([]);

  const canSpin = Number(member?.stamps || 0) >= 7;

  const getSliceImage = (sl) => {
    if (!sl?.dishId) return sl?.fallbackImg || IMAGES.ronda;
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
        body: JSON.stringify({ phone: member.phone, code: member.code }),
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

  const downloadPrizeCard = async () => {
    if (!result?.prize || !member || sharingStory) return;
    setSharingStory(true);
    try {
      const slice = result.slice || SLICES.find((s) => s.id === result.prize.id) || null;
      const isDish = slice?.kind === 'dish';
      const isVipPass = slice?.kind === 'vip-pass';
      const primarySrc = isDish ? getSliceImage(slice) : isVipPass ? IMAGES.premioSello4 : IMAGES.ronda;
      const fallbackSrc = isDish ? (slice?.fallbackImg || IMAGES.cevichePescado) : IMAGES.cevichePescado;

      const [mascotImg, loadedPrimary, fallbackImg] = await Promise.all([
        loadCanvasImage(IMAGES.mascot),
        loadCanvasImage(primarySrc),
        primarySrc !== fallbackSrc ? loadCanvasImage(fallbackSrc) : Promise.resolve(null),
      ]);
      const heroImg = loadedPrimary || fallbackImg;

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
      bg.addColorStop(0, '#030E1D');
      bg.addColorStop(0.48, '#0B2A4D');
      bg.addColorStop(1, '#040F1E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1080, 1920);

      if (heroImg) {
        ctx.save();
        ctx.globalAlpha = 0.16;
        drawImageCover(ctx, heroImg, 0, 0, 1080, 1920);
        ctx.restore();

        const vignette = ctx.createRadialGradient(540, 860, 180, 540, 960, 1080);
        vignette.addColorStop(0, 'rgba(6, 24, 43, 0.35)');
        vignette.addColorStop(0.6, 'rgba(4, 15, 30, 0.78)');
        vignette.addColorStop(1, 'rgba(2, 9, 19, 0.96)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, 1080, 1920);
      }

      ctx.save();
      ctx.translate(540, 840);
      for (let i = 0; i < 18; i++) {
        ctx.rotate((Math.PI * 2) / 18);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 71, 0.055)' : 'rgba(230, 81, 39, 0.035)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-42, -1080);
        ctx.lineTo(42, -1080);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      const spotlight = ctx.createRadialGradient(540, 820, 40, 540, 820, 560);
      spotlight.addColorStop(0, 'rgba(245, 158, 11, 0.45)');
      spotlight.addColorStop(0.55, 'rgba(230, 81, 39, 0.18)');
      spotlight.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = spotlight;
      ctx.fillRect(0, 0, 1080, 1920);

      const confettiColors = ['#FDE047', '#FB923C', '#E65127', '#4ADE80', '#38BDF8', '#F472B6', '#FFFFFF'];
      for (let i = 0; i < 34; i++) {
        ctx.save();
        const isLeft = i % 2 === 0;
        const cx = isLeft ? 48 + ((i * 37) % 140) : 892 + ((i * 29) % 140);
        const cy = 90 + ((i * 119) % 1720);
        ctx.translate(cx, cy);
        ctx.rotate(((i * 47) % 360) * (Math.PI / 180));
        ctx.fillStyle = confettiColors[i % confettiColors.length];
        ctx.globalAlpha = 0.78;
        if (i % 3 === 0) {
          ctx.fillRect(-13, -5, 26, 10);
        } else if (i % 3 === 1) {
          drawSparkleStar(ctx, 0, 0, 12, 4, confettiColors[i % confettiColors.length]);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Top Brand Header with REAL Bebé Cangrejo Logo
      ctx.save();
      ctx.fillStyle = 'rgba(6, 24, 43, 0.85)';
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
      ctx.lineWidth = 3;
      drawRoundRect(160, 118, 760, 96, 48);
      ctx.fill();
      ctx.stroke();

      if (mascotImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(216, 166, 38, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        drawImageCover(ctx, mascotImg, 178, 128, 76, 76);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(216, 166, 39, 0, Math.PI * 2);
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = '#FDE047';
      ctx.font = '900 30px system-ui, -apple-system, sans-serif';
      ctx.fillText('CEVICHERÍA BEBÉ CANGREJO', 274, 158);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.font = 'bold 23px system-ui, -apple-system, sans-serif';
      ctx.fillText('Jicamarca · 5.0 ★ en Google Maps', 274, 192);
      ctx.restore();

      ctx.textAlign = 'center';
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 66px system-ui, -apple-system, sans-serif';
      ctx.fillText('¡GANÉ EN LA', 540, 318);

      const titleGrad = ctx.createLinearGradient(220, 340, 860, 440);
      titleGrad.addColorStop(0, '#FEF08A');
      titleGrad.addColorStop(0.5, '#F59E0B');
      titleGrad.addColorStop(1, '#FB923C');
      ctx.fillStyle = titleGrad;
      ctx.font = '900 92px system-ui, -apple-system, sans-serif';
      ctx.fillText('RULETA VIP! 🎉', 540, 418);
      ctx.restore();

      // Luxury Hero Showcase Card
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
      ctx.shadowBlur = 45;
      ctx.shadowOffsetY = 18;
      const cardGrad = ctx.createLinearGradient(80, 470, 1000, 1440);
      cardGrad.addColorStop(0, 'rgba(10, 34, 62, 0.94)');
      cardGrad.addColorStop(1, 'rgba(4, 16, 32, 0.96)');
      ctx.fillStyle = cardGrad;
      drawRoundRect(76, 470, 928, 955, 56);
      ctx.fill();
      ctx.restore();

      const borderGrad = ctx.createLinearGradient(76, 470, 1004, 1425);
      borderGrad.addColorStop(0, '#FEF08A');
      borderGrad.addColorStop(0.5, '#F59E0B');
      borderGrad.addColorStop(1, '#E65127');
      ctx.strokeStyle = borderGrad;
      ctx.lineWidth = 7;
      drawRoundRect(76, 470, 928, 955, 56);
      ctx.stroke();

      ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
      ctx.lineWidth = 2.5;
      drawRoundRect(310, 506, 460, 56, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FDE047';
      ctx.font = '900 26px system-ui, -apple-system, sans-serif';
      ctx.fillText('🏆 PREMIO OFICIAL CLUB VIP', 540, 543);

      // Centerpiece: Real Dish Photo OR VIP Delivery+Chicha Pass OR Luxury Banknote
      if (isDish && heroImg) {
        const dishGlow = ctx.createRadialGradient(540, 815, 60, 540, 815, 290);
        dishGlow.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
        dishGlow.addColorStop(0.7, 'rgba(230, 81, 39, 0.2)');
        dishGlow.addColorStop(1, 'rgba(230, 81, 39, 0)');
        ctx.fillStyle = dishGlow;
        ctx.beginPath();
        ctx.arc(540, 815, 290, 0, Math.PI * 2);
        ctx.fill();

        const px = 270;
        const py = 595;
        const pw = 540;
        const ph = 420;
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 32;
        ctx.shadowOffsetY = 14;
        drawRoundRect(px, py, pw, ph, 44);
        ctx.fillStyle = '#06182B';
        ctx.fill();
        ctx.restore();

        ctx.save();
        drawRoundRect(px, py, pw, ph, 44);
        ctx.clip();
        drawImageCover(ctx, heroImg, px, py, pw, ph);
        const sheen = ctx.createLinearGradient(px, py, px + pw, py + ph);
        sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
        sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
        sheen.addColorStop(1, 'rgba(0,0,0,0.22)');
        ctx.fillStyle = sheen;
        ctx.fillRect(px, py, pw, ph);
        ctx.restore();

        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 8;
        drawRoundRect(px, py, pw, ph, 44);
        ctx.stroke();

        ctx.save();
        ctx.translate(px + pw - 24, py + 24);
        ctx.rotate(0.14);
        const badgeGrad = ctx.createLinearGradient(-135, -34, 135, 34);
        badgeGrad.addColorStop(0, '#E65127');
        badgeGrad.addColorStop(1, '#F59E0B');
        ctx.fillStyle = badgeGrad;
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 14;
        drawRoundRect(-135, -34, 270, 68, 34);
        ctx.fill();
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 30px system-ui, -apple-system, sans-serif';
        ctx.fillText('🔥 ¡GRATIS!', 0, 11);
        ctx.restore();

        drawSparkleStar(ctx, px - 22, py + 65, 22, 7, '#FEF08A');
        drawSparkleStar(ctx, px + pw + 22, py + ph - 55, 24, 8, '#FDE047');
        drawSparkleStar(ctx, px - 14, py + ph - 30, 15, 5, '#4ADE80');
      } else if (isVipPass) {
        const tx = 140;
        const ty = 610;
        const tw = 800;
        const thH = 385;

        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = 35;
        ctx.shadowOffsetY = 16;
        const passGrad = ctx.createLinearGradient(tx, ty, tx + tw, ty + thH);
        passGrad.addColorStop(0, '#14B8A6');
        passGrad.addColorStop(0.55, '#0F766E');
        passGrad.addColorStop(1, '#064E3B');
        ctx.fillStyle = passGrad;
        drawRoundRect(tx, ty, tw, thH, 38);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.5)';
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 8]);
        drawRoundRect(tx + 20, ty + 20, tw - 40, thH - 40, 24);
        ctx.stroke();
        ctx.restore();

        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 6;
        drawRoundRect(tx, ty, tw, thH, 38);
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 25px system-ui, -apple-system, sans-serif';
        ctx.fillText('🛵 PASE VIP · TODO EL MES', tx + 52, ty + 80);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 64px system-ui, -apple-system, sans-serif';
        ctx.fillText('DELIVERY', tx + 52, ty + 165);
        ctx.fillStyle = '#FEF08A';
        ctx.font = '900 66px system-ui, -apple-system, sans-serif';
        ctx.fillText('GRATIS 1 MES', tx + 52, ty + 236);

        ctx.fillStyle = '#CCFBF1';
        ctx.font = '900 26px system-ui, -apple-system, sans-serif';
        ctx.fillText('+ Botella de Chicha en cada pedido', tx + 52, ty + 302);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
        ctx.fillText('Válido en pedidos desde S/ 20 en zona de reparto', tx + 52, ty + 340);

        if (heroImg) {
          const mx = tx + tw - 138;
          const my = ty + thH / 2;
          const mr = 98;
          ctx.save();
          ctx.beginPath();
          ctx.arc(mx, my, mr, 0, Math.PI * 2);
          ctx.clip();
          drawImageCover(ctx, heroImg, mx - mr, my - mr, mr * 2, mr * 2);
          ctx.restore();
          ctx.beginPath();
          ctx.arc(mx, my, mr, 0, Math.PI * 2);
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 7;
          ctx.stroke();
        }
        ctx.textAlign = 'center';
      } else {
        const amount = slice?.amount || (String(result.prize.label || '').match(/\d+/)?.[0]) || '15';
        const th = BILL_THEMES[amount] || BILL_THEMES['15'];
        const tx = 140;
        const ty = 610;
        const tw = 800;
        const thH = 385;

        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = 35;
        ctx.shadowOffsetY = 16;
        const billGrad = ctx.createLinearGradient(tx, ty, tx + tw, ty + thH);
        billGrad.addColorStop(0, th.c1);
        billGrad.addColorStop(0.55, th.c2);
        billGrad.addColorStop(1, th.c3);
        ctx.fillStyle = billGrad;
        drawRoundRect(tx, ty, tw, thH, 38);
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 8]);
        drawRoundRect(tx + 20, ty + 20, tw - 40, thH - 40, 24);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = th.band;
        ctx.fillRect(tx + tw - 250, ty + 14, 34, thH - 28);

        ctx.fillStyle = '#071B33';
        ctx.beginPath();
        ctx.arc(tx, ty + thH / 2, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(tx + tw, ty + thH / 2, 26, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = th.stroke;
        ctx.lineWidth = 6;
        drawRoundRect(tx, ty, tw, thH, 38);
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = th.stroke;
        ctx.font = '900 24px system-ui, -apple-system, sans-serif';
        ctx.fillText('🇵🇪 VALE OFICIAL · CLUB VIP', tx + 54, ty + 78);

        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = amount.length >= 3 ? '900 132px system-ui, -apple-system, sans-serif' : '900 148px system-ui, -apple-system, sans-serif';
        ctx.fillText(`S/ ${amount}`, tx + 48, ty + 236);
        ctx.restore();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.font = '900 28px system-ui, -apple-system, sans-serif';
        ctx.fillText(amount === '15' ? 'DE DESCUENTO DIRECTO' : 'EN CONSUMO MARINO', tx + 54, ty + 305);

        ctx.fillStyle = th.stroke;
        ctx.font = 'bold 21px system-ui, -apple-system, sans-serif';
        ctx.fillText('Válido en Cevichería Bebé Cangrejo', tx + 54, ty + 344);

        if (heroImg) {
          const mx = tx + tw - 148;
          const my = ty + thH / 2;
          const mr = 104;
          ctx.save();
          ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
          ctx.shadowBlur = 20;
          ctx.beginPath();
          ctx.arc(mx, my, mr, 0, Math.PI * 2);
          ctx.fillStyle = '#06182B';
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.beginPath();
          ctx.arc(mx, my, mr, 0, Math.PI * 2);
          ctx.clip();
          drawImageCover(ctx, heroImg, mx - mr, my - mr, mr * 2, mr * 2);
          ctx.restore();

          ctx.beginPath();
          ctx.arc(mx, my, mr, 0, Math.PI * 2);
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 7;
          ctx.stroke();
        }

        drawSparkleStar(ctx, tx - 14, ty + 48, 22, 7, '#FEF08A');
        drawSparkleStar(ctx, tx + tw + 14, ty + thH - 42, 24, 8, '#FDE047');
        ctx.textAlign = 'center';
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 50px system-ui, -apple-system, sans-serif';
      const words = String(result.prize.label || '').split(' ');
      const lines = [];
      let line = '';
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > 820) {
          if (line) lines.push(line);
          line = w;
        } else {
          line = test;
        }
      }
      if (line) lines.push(line);
      const titleBaseY = lines.length > 1 ? 1090 : 1120;
      lines.slice(0, 2).forEach((ln, idx) => {
        ctx.fillText(ln, 540, titleBaseY + idx * 60);
      });

      ctx.fillStyle = '#FCD34D';
      ctx.font = 'bold 27px system-ui, -apple-system, sans-serif';
      ctx.fillText(
        isDish ? '🍋 Preparado al momento · Frescura garantizada' : isVipPass ? '🛵 Úsalo todo el mes en pedidos desde S/ 20' : '🦀 Canjéalo en tu próximo pedido por web o WhatsApp',
        540,
        lines.length > 1 ? 1212 : 1185
      );

      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 2;
      drawRoundRect(136, 1255, 808, 130, 30);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 33px system-ui, -apple-system, sans-serif';
      ctx.fillText(`👤 Ganador(a): ${member.name}`, 540, 1308);
      ctx.fillStyle = '#4ADE80';
      ctx.font = 'bold 29px system-ui, -apple-system, sans-serif';
      ctx.fillText(`🔑 Código VIP: ${member.code}   ·   ✅ Verificado en Caja`, 540, 1358);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.font = 'bold 31px system-ui, -apple-system, sans-serif';
      ctx.fillText('¿Quieres ganar tú también? 👇', 540, 1515);

      ctx.save();
      ctx.shadowColor = 'rgba(230, 81, 39, 0.5)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 10;
      const ctaGrad = ctx.createLinearGradient(130, 1550, 950, 1665);
      ctaGrad.addColorStop(0, '#E65127');
      ctaGrad.addColorStop(1, '#F59E0B');
      ctx.fillStyle = ctaGrad;
      drawRoundRect(126, 1548, 828, 114, 57);
      ctx.fill();
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 35px system-ui, -apple-system, sans-serif';
      ctx.fillText('🦀 Pide y juega en bebecangrejo-web.vercel.app', 540, 1617);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
      ctx.fillText(`📲 WhatsApp ${RESTAURANT.phoneDisplay} · Delivery en Jicamarca`, 540, 1732);

      ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
      ctx.font = 'bold 25px system-ui, -apple-system, sans-serif';
      ctx.fillText('@cevicheria.bebe.cangrejo', 540, 1780);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob && typeof navigator !== 'undefined' && navigator.share && navigator.canShare) {
        const file = new File([blob], 'premio-bebe-cangrejo.png', { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: '¡Gané en la Ruleta VIP de Bebé Cangrejo!',
              text: `🎉 ¡Me gané ${result.prize.label} en Cevichería Bebé Cangrejo! Pide y juega en https://bebecangrejo-web.vercel.app`,
            });
            playTone('pop', soundEnabled);
            setSharingStory(false);
            return;
          } catch (shareErr) {
            if (shareErr?.name === 'AbortError') {
              setSharingStory(false);
              return;
            }
          }
        }
      }

      const url = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'premio-bebe-cangrejo.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (blob) setTimeout(() => URL.revokeObjectURL(url), 4000);
      playTone('pop', soundEnabled);
    } catch {
      // ignore canvas errors
    } finally {
      setSharingStory(false);
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-2.5 sm:p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-[#020A14]/92 backdrop-blur-md" onClick={() => !spinning && onClose()} />
      <div className="relative w-full max-w-[476px] bg-gradient-to-b from-[#06182C] via-[#0B2542] to-[#051426] text-white rounded-[32px] p-4 sm:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.8)] border-2 border-[#F59E0B]/50 max-h-[93vh] overflow-y-auto overflow-x-hidden animate-pop-in">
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
            <Sparkles className="w-3.5 h-3.5" /> Ruleta VIP · 13 Casillas
          </span>
          <h3 className="text-2xl font-black mt-1.5 tracking-tight bg-gradient-to-r from-white via-[#FEF08A] to-white bg-clip-text text-transparent">
            ¡Gira y gana al instante!
          </h3>
          <p className="text-xs text-white/75 mt-0.5">
            Platos gratis, <strong className="text-[#5EEAD4]">Delivery 1 Mes + Chicha</strong>, <strong className="text-[#4ADE80]">S/ 15</strong>, <strong className="text-[#F9A8D4]">S/ 30</strong>, <strong className="text-[#FDBA74]">S/ 50</strong> y hasta <strong className="text-[#FDE047] whitespace-nowrap">S/ 100</strong>
          </p>
        </div>

        {/* Luxury 13-Slice Casino Wheel Stage (viewBox 420x420 with radial right-side-up labels) */}
        <div className="relative w-[340px] h-[340px] sm:w-[392px] sm:h-[392px] mx-auto my-3.5 select-none">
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

          {/* 3D Metallic Gold Bezel with 26 Glowing LED Bulbs */}
          <div className="relative w-full h-full rounded-full p-[14px] bg-gradient-to-b from-[#FEF08A] via-[#D97706] to-[#78350F] shadow-[0_16px_42px_rgba(0,0,0,0.7),inset_0_2px_4px_rgba(255,255,255,0.75)] border border-[#FEF08A]/75">
            {LED_BULBS.map((deg, idx) => {
              const rad = ((deg - 90) * Math.PI) / 180;
              const x = 50 + 47.6 * Math.cos(rad);
              const y = 50 + 47.6 * Math.sin(rad);
              const isEven = idx % 2 === 0;
              return (
                <span
                  key={idx}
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
                <svg viewBox="0 0 420 420" className="w-full h-full">
                  <defs>
                    {SLICES.map((sl, i) => {
                      const mid = i * SLICE_DEG + SLICE_DEG / 2;
                      const imgPos = polarToCartesian(210, 210, 166, mid);
                      return (
                        <React.Fragment key={`defs-${sl.id}`}>
                          <radialGradient id={`sg-${sl.id}`} cx="50%" cy="50%" r="58%">
                            <stop offset="10%" stopColor={sl.gradStart} />
                            <stop offset="100%" stopColor={sl.gradEnd} />
                          </radialGradient>
                          {sl.kind === 'dish' && (
                            <clipPath id={`clip-dish-${sl.id}`}>
                              <circle cx={imgPos.x} cy={imgPos.y} r="20.5" />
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
                    const pinPos = polarToCartesian(210, 210, 200, start);
                    const iconPos = polarToCartesian(210, 210, 166, mid);
                    const labelPos = polarToCartesian(210, 210, 99, mid);
                    const radialAngle = mid > 180 ? mid + 90 : mid - 90;
                    const imgHref = sl.kind === 'dish' ? getSliceImage(sl) : '';

                    return (
                      <g key={sl.id}>
                        <path
                          d={describeSlice(210, 210, 210, start, end)}
                          fill={`url(#sg-${sl.id})`}
                          stroke="#FDE047"
                          strokeWidth="2"
                        />

                        {sl.kind === 'dish' && (
                          <g>
                            <circle cx={iconPos.x} cy={iconPos.y} r="22" fill="#06182B" stroke="#FEF08A" strokeWidth="2.2" />
                            <image
                              href={imgHref}
                              x={iconPos.x - 20.5}
                              y={iconPos.y - 20.5}
                              width="41"
                              height="41"
                              preserveAspectRatio="xMidYMid slice"
                              clipPath={`url(#clip-dish-${sl.id})`}
                            />
                          </g>
                        )}

                        {sl.kind === 'bill' && (() => {
                          const th = BILL_THEMES[sl.amount] || BILL_THEMES['100'];
                          return (
                            <g transform={`translate(${iconPos.x}, ${iconPos.y}) rotate(${mid})`}>
                              <rect x="-23" y="-14" width="46" height="28" rx="5" fill={th.c2} stroke={th.stroke} strokeWidth="1.9" />
                              <rect x="-19.5" y="-10.5" width="39" height="21" rx="2.5" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.9" strokeDasharray="2 1.5" />
                              <rect x="11" y="-13" width="4" height="26" fill={th.band} />
                              <text x="-2" y="2" textAnchor="middle" fill="#FFFFFF" fontSize={sl.amount === '100' ? '10.8' : '11.8'} fontWeight="900">
                                S/{sl.amount}
                              </text>
                              <text x="-2" y="9.5" textAnchor="middle" fill={th.stroke} fontSize="4.4" fontWeight="900">
                                {th.sub}
                              </text>
                            </g>
                          );
                        })()}

                        {sl.kind === 'vip-pass' && (
                          <g transform={`translate(${iconPos.x}, ${iconPos.y}) rotate(${mid})`}>
                            <rect x="-23" y="-15" width="46" height="30" rx="6" fill="#0F766E" stroke="#FEF08A" strokeWidth="2" />
                            <text x="0" y="-1.5" textAnchor="middle" fontSize="12.5">🛵</text>
                            <text x="0" y="9.5" textAnchor="middle" fill="#FEF08A" fontSize="6.4" fontWeight="900">1 MES VIP</text>
                          </g>
                        )}

                        {sl.kind === 'retry' && (
                          <g transform={`translate(${iconPos.x}, ${iconPos.y}) rotate(${mid})`}>
                            <circle cx="0" cy="0" r="20" fill="#0F172A" stroke="#CBD5E1" strokeWidth="2" />
                            <text x="0" y="2" textAnchor="middle" dominantBaseline="middle" fontSize="18">🔄</text>
                          </g>
                        )}

                        {/* Crisp Radial Text (always right-side-up, zero crowding across 13 slices!) */}
                        <text
                          x={labelPos.x}
                          y={labelPos.y}
                          fill={sl.textColor}
                          fontSize="10.2"
                          fontWeight="900"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${radialAngle}, ${labelPos.x}, ${labelPos.y})`}
                        >
                          {sl.radialLabel}
                        </text>

                        <circle cx={pinPos.x} cy={pinPos.y} r="3.6" fill="#FEF08A" stroke="#78350F" strokeWidth="1.2" />
                      </g>
                    );
                  })}

                  <circle cx="210" cy="210" r="209" fill="url(#wheelDome)" pointerEvents="none" />
                </svg>
              </div>

              {/* 3D Embossed Center Hub with Official Bebé Cangrejo Logo */}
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
                ) : s.kind === 'vip-pass' ? (
                  <span className="w-7 h-7 rounded-lg bg-[#0F766E] border border-[#FEF08A] flex items-center justify-center text-sm">🛵</span>
                ) : (
                  <BanknoteBadge amount={s.amount || '15'} className="w-10 h-6" />
                )}
                <span className="text-[11px] font-extrabold text-white/95 whitespace-nowrap">{s.shortLabel}</span>
              </div>
            ))}
          </div>
        </div>

        {err && <p className="text-xs font-bold text-[#FCA5A5] text-center mb-2">{err}</p>}

        {/* Upgraded Hero Result Card with Real Dish Photo, VIP Pass, or Luxury Banknote */}
        {result && (
          <div className={`relative z-20 p-4 rounded-3xl border-2 text-center space-y-3 my-2.5 shadow-2xl ${result.retry ? 'bg-white/10 border-white/25' : 'bg-gradient-to-b from-[#F59E0B]/25 via-[#0B2542]/95 to-[#06182B] border-[#FDE047]'}`}>
            <p className="text-xs font-black uppercase tracking-wider text-[#FDE047] flex items-center justify-center gap-1.5">
              {result.retry ? '😮 ¡Qué suspenso!' : <><Trophy className="w-4 h-4" /> ¡FELICIDADES, GANASTE!</>}
            </p>

            {!result.retry && result.slice && (
              result.slice.kind === 'dish' ? (
                <div className="relative w-full h-44 sm:h-48 rounded-2xl overflow-hidden border-2 border-[#FEF08A] shadow-[0_14px_34px_rgba(245,158,11,0.35)]">
                  <img
                    src={getSliceImage(result.slice)}
                    alt={result.prize.label}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#041222]/85 via-transparent to-black/15" />
                  <span className="absolute top-2.5 left-2.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#E65127] to-[#F59E0B] text-white text-[11px] font-black uppercase tracking-wide shadow-lg border border-[#FEF08A]/70">
                    🔥 ¡100% GRATIS!
                  </span>
                  <img
                    src={IMAGES.mascot}
                    alt="Bebé Cangrejo"
                    className="absolute bottom-2.5 right-2.5 w-11 h-11 rounded-full object-cover border-2 border-[#FEF08A] shadow-lg"
                  />
                  <div className="absolute bottom-2.5 left-3 right-16 text-left">
                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FDE047]">Premio Club VIP</p>
                    <p className="text-lg font-black text-white leading-tight drop-shadow">{result.prize.label}</p>
                  </div>
                </div>
              ) : result.slice.kind === 'vip-pass' ? (
                <div className="relative w-full rounded-2xl p-3.5 text-left overflow-hidden border-2 border-[#FEF08A] bg-gradient-to-br from-[#14B8A6] via-[#0F766E] to-[#064E3B] shadow-[0_14px_34px_rgba(0,0,0,0.5)]">
                  <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-dashed border-[#FEF08A]/45" />
                  <div className="relative flex items-center justify-between gap-2 px-1">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-[#FEF08A]">
                        🛵 Pase VIP · Todo el Mes
                      </p>
                      <p className="text-xl font-black text-white leading-tight mt-0.5 drop-shadow">
                        Delivery GRATIS 1 Mes
                      </p>
                      <p className="text-[11px] font-extrabold text-[#CCFBF1] mt-0.5">
                        + Botella de Chicha en cada pedido (desde S/ 20)
                      </p>
                    </div>
                    <img
                      src={IMAGES.premioSello4}
                      alt="Botella de Chicha Morada Gratis"
                      className="w-16 h-16 rounded-full object-cover border-2 border-[#FEF08A] shadow-xl shrink-0"
                    />
                  </div>
                </div>
              ) : (() => {
                const amt = result.slice.amount || '15';
                const th = BILL_THEMES[amt] || BILL_THEMES['15'];
                return (
                  <div
                    className="relative w-full rounded-2xl p-3.5 text-left overflow-hidden border-2 shadow-[0_14px_34px_rgba(0,0,0,0.5)]"
                    style={{
                      background: `linear-gradient(135deg, ${th.c1}, ${th.c2} 55%, ${th.c3})`,
                      borderColor: th.stroke,
                    }}
                  >
                    <div className="pointer-events-none absolute inset-1.5 rounded-xl border border-dashed border-white/35" />
                    <div className="relative flex items-center justify-between gap-2 px-1">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-wider" style={{ color: th.stroke }}>
                          🇵🇪 Vale Oficial Club VIP
                        </p>
                        <p className="text-4xl font-black text-white leading-none mt-1 drop-shadow">
                          S/ {amt}
                        </p>
                        <p className="text-[11px] font-extrabold text-white/95 mt-1">
                          {amt === '15' ? 'De descuento directo' : 'En consumo marino'}
                        </p>
                      </div>
                      <img
                        src={IMAGES.ronda}
                        alt="Cevichería Bebé Cangrejo"
                        className="w-20 h-20 rounded-full object-cover border-2 border-[#FEF08A] shadow-xl shrink-0"
                      />
                    </div>
                  </div>
                );
              })()
            )}

            <p className="text-xl sm:text-2xl font-black text-white leading-tight">{result.prize.label}</p>

            {result.retry ? (
              <p className="text-xs text-white/85">¡No pierdes tus 7 sellos! Toca el botón dorado para girar otra vez gratis.</p>
            ) : (
              <div className="space-y-2 pt-0.5">
                <p className="text-[11px] text-white/80">Tu premio ya quedó registrado en caja. Reclámalo o súbelo a tu Story:</p>
                <button
                  type="button"
                  onClick={claimWhatsApp}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#16A34A] to-[#15803D] hover:opacity-95 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" /> Reclamar por WhatsApp
                </button>
                <button
                  type="button"
                  disabled={sharingStory}
                  onClick={downloadPrizeCard}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#E65127]/90 to-[#F59E0B]/90 hover:opacity-95 disabled:opacity-60 border border-[#FEF08A]/60 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                >
                  {sharingStory ? (
                    <>Generando tu Story VIP...</>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-[#FEF08A]" />
                      <Download className="w-3.5 h-3.5 text-[#FEF08A]" />
                      📸 Compartir / Descargar para Story
                    </>
                  )}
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
                <Gift className="w-4 h-4" /> Te faltan {Math.max(0, 7 - Number(member?.stamps || 0))} sello(s) para girar
              </p>
              <p className="text-[11px] text-white/75">Junta 7 sellos (+1 sello desde S/ 20, +2 desde S/ 50 o invitando amigos).</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
}
