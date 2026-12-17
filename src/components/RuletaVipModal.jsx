'use client';

import React, { useState } from 'react';
import { X, Sparkles, Gift, MessageCircle, RotateCw, Download } from 'lucide-react';
import { RESTAURANT } from '../data/restaurant';
import { playTone } from '../utils/sounds';

const SLICES = [
  { id: 'ceviche', label: 'Ceviche de Pescado', shortLabel: 'Ceviche Pescado', color: '#E65127', textColor: '#FFFFFF' },
  { id: 's10', label: 'S/ 10 de descuento', shortLabel: 'S/ 10 Dscto', color: '#0A2239', textColor: '#FCD34D' },
  { id: 'retry', label: '¡Casi! Gira otra vez', shortLabel: 'Otra vez', color: '#64748B', textColor: '#FFFFFF' },
  { id: 'duo', label: 'Dúo con Pota + Chicha', shortLabel: 'Dúo + Chicha', color: '#16A34A', textColor: '#FFFFFF' },
  { id: 'leche', label: 'Leche de Tigre GRATIS', shortLabel: 'Leche Tigre', color: '#0284C7', textColor: '#FFFFFF' },
  { id: 'trio', label: 'Trío con Pota + Chicha', shortLabel: 'Trío + Chicha', color: '#9333EA', textColor: '#FFFFFF' },
  { id: 'ronda', label: 'Ronda Marina Familiar', shortLabel: 'Ronda Marina', color: '#D97706', textColor: '#FFFFFF' },
  { id: 's100', label: 'S/ 100 en consumo', shortLabel: 'S/ 100', color: '#F59E0B', textColor: '#06182B' },
];

const SLICE_DEG = 360 / SLICES.length; // 45 deg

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

const CONFETTI_PIECES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 4.1 + 2) % 96}%`,
  delay: `${(i % 6) * 0.14}s`,
  duration: `${1.8 + (i % 4) * 0.35}s`,
  color: ['#FCD34D', '#F59E0B', '#E65127', '#4ADE80', '#38BDF8', '#FFFFFF'][i % 6],
  size: i % 3 === 0 ? 10 : 7,
}));

export default function RuletaVipModal({ member, onClose, onMemberUpdated, soundEnabled = true }) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [err, setErr] = useState('');

  const canSpin = Number(member?.stamps || 0) >= 6;

  const handleSpin = async () => {
    if (spinning || !canSpin) return;
    setSpinning(true);
    setResult(null);
    setErr('');
    playTone('click', soundEnabled);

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
      // Pointer sits at 0 deg (top). Center of slice idx is at idx * 45 + 22.5 deg.
      // Rotating wheel clockwise by (360 - center) aligns slice idx to top pointer.
      const sliceCenter = idx * SLICE_DEG + SLICE_DEG / 2;
      const targetMod = (360 - sliceCenter + 360) % 360;
      const currentMod = ((rotation % 360) + 360) % 360;
      const delta = (targetMod - currentMod + 360) % 360;
      const extraSpins = 6 * 360; // 6 full dramatic turns
      const nextRotation = rotation + extraSpins + delta;
      setRotation(nextRotation);

      // Reveal after 4.6s CSS transition finishes
      setTimeout(() => {
        setSpinning(false);
        setResult({ prize: data.prize, retry: Boolean(data.retry) });
        playTone(data.retry ? 'pop' : 'chime', soundEnabled);
        if (data.member && onMemberUpdated) {
          onMemberUpdated(data.member);
        }
      }, 4700);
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

      // Deep ocean gradient background
      const bg = ctx.createLinearGradient(0, 0, 0, 1920);
      bg.addColorStop(0, '#041222');
      bg.addColorStop(0.5, '#0B2847');
      bg.addColorStop(1, '#041222');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1080, 1920);

      // Golden radial glow behind card
      const glow = ctx.createRadialGradient(540, 920, 60, 540, 920, 560);
      glow.addColorStop(0, 'rgba(245, 158, 11, 0.38)');
      glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 1080, 1920);

      // Decorative confetti dots
      const colors = ['#FCD34D', '#E65127', '#4ADE80', '#38BDF8', '#FFFFFF'];
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = colors[i % colors.length];
        ctx.globalAlpha = 0.7;
        const cx = ((i * 197 + 80) % 980) + 50;
        const cy = ((i * 263 + 110) % 1700) + 100;
        ctx.beginPath();
        ctx.arc(cx, cy, (i % 3) * 5 + 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Top Brand Pill
      ctx.fillStyle = 'rgba(245, 158, 11, 0.18)';
      ctx.strokeStyle = '#FCD34D';
      ctx.lineWidth = 3;
      drawRoundRect(170, 170, 740, 78, 39);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FCD34D';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🦀 CEVICHERÍA BEBÉ CANGREJO · JICAMARCA', 540, 220);

      // Headline
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 72px sans-serif';
      ctx.fillText('¡GANÉ EN LA', 540, 390);
      ctx.fillStyle = '#FCD34D';
      ctx.font = '900 84px sans-serif';
      ctx.fillText('RULETA VIP! 🎉', 540, 490);

      // Center Golden Prize Card
      ctx.fillStyle = 'rgba(6, 24, 43, 0.9)';
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 6;
      drawRoundRect(100, 590, 880, 680, 52);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FCD34D';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('MI PREMIO GANADO:', 540, 695);

      // Wrap prize label if long
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 70px sans-serif';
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
      const startY = lines.length > 1 ? 810 : 860;
      lines.slice(0, 3).forEach((ln, idx) => {
        ctx.fillText(ln, 540, startY + idx * 88);
      });

      // Winner info pill
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      drawRoundRect(170, 1050, 740, 140, 28);
      ctx.fill();

      ctx.fillStyle = '#CBD5E1';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(`Ganador: ${member.name}`, 540, 1108);
      ctx.fillStyle = '#4ADE80';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(`Código VIP: ${member.code}  ·  5.0 ⭐ Google Maps`, 540, 1160);

      // Bottom CTA
      ctx.fillStyle = '#E65127';
      drawRoundRect(160, 1420, 760, 110, 55);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 36px sans-serif';
      ctx.fillText('Pide y juega en bebecangrejo-web.vercel.app', 540, 1488);

      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(`WhatsApp ${RESTAURANT.phoneDisplay} · Sábados y Domingos`, 540, 1610);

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="absolute inset-0 bg-[#06182B]/80 backdrop-blur-sm" onClick={() => !spinning && onClose()} />
      <div className="relative w-full max-w-md bg-gradient-to-b from-[#071B30] to-[#0E2A47] text-white rounded-[32px] p-5 sm:p-6 shadow-2xl border border-[#F59E0B]/40 max-h-[92vh] overflow-y-auto overflow-x-hidden animate-pop-in">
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
          className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer disabled:opacity-40"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#FCD34D] text-[11px] font-black uppercase">
            <Sparkles className="w-3.5 h-3.5" /> Ruleta VIP · Bebé Cangrejo
          </span>
          <h3 className="text-2xl font-black mt-2">¡Gira y gana al instante!</h3>
          <p className="text-xs text-white/75 mt-0.5">
            Platos gratis, S/ 10 de descuento y hasta <strong className="text-[#FCD34D]">S/ 100 en consumo</strong>
          </p>
        </div>

        {/* Wheel Container */}
        <div className="relative w-[280px] h-[280px] sm:w-[300px] sm:h-[300px] mx-auto my-3">
          {/* Top Golden Pointer */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 drop-shadow-[0_4px_8px_rgba(0,0,0,0.6)]">
            <div className="w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[26px] border-t-[#FCD34D]" />
          </div>

          {/* Outer Gold Rim */}
          <div className="w-full h-full rounded-full p-2 bg-gradient-to-tr from-[#B45309] via-[#FCD34D] to-[#F59E0B] shadow-[0_0_40px_rgba(245,158,11,0.35)]">
            <div
              className="w-full h-full rounded-full overflow-hidden"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? 'transform 4.6s cubic-bezier(0.12, 0.85, 0.15, 1)' : 'none',
              }}
            >
              <svg viewBox="0 0 300 300" className="w-full h-full">
                {SLICES.map((sl, i) => {
                  const start = i * SLICE_DEG;
                  const end = start + SLICE_DEG;
                  const mid = start + SLICE_DEG / 2;
                  const textPos = polarToCartesian(150, 150, 96, mid);
                  return (
                    <g key={sl.id}>
                      <path d={describeSlice(150, 150, 150, start, end)} fill={sl.color} stroke="#FFFFFF" strokeWidth="2" />
                      <text
                        x={textPos.x}
                        y={textPos.y}
                        fill={sl.textColor}
                        fontSize="10.5"
                        fontWeight="900"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${mid}, ${textPos.x}, ${textPos.y})`}
                      >
                        {sl.shortLabel}
                      </text>
                    </g>
                  );
                })}
                <circle cx="150" cy="150" r="28" fill="#06182B" stroke="#FCD34D" strokeWidth="4" />
                <text x="150" y="152" textAnchor="middle" dominantBaseline="middle" fontSize="18">🦀</text>
              </svg>
            </div>
          </div>
        </div>

        {err && <p className="text-xs font-bold text-[#FCA5A5] text-center mb-2">{err}</p>}

        {/* Result Box */}
        {result && (
          <div className={`p-4 rounded-2xl border text-center space-y-2.5 my-3 ${result.retry ? 'bg-white/10 border-white/20' : 'bg-[#F59E0B]/20 border-[#FCD34D]'}`}>
            <p className="text-xs font-black uppercase text-[#FCD34D]">
              {result.retry ? '¡Qué suspenso!' : '🎉 ¡FELICIDADES, GANASTE!'}
            </p>
            <p className="text-xl font-black text-white">{result.prize.label}</p>
            {result.retry ? (
              <p className="text-xs text-white/80">¡No pierdes tus 6 sellos! Toca el botón de abajo para girar otra vez gratis.</p>
            ) : (
              <>
                <p className="text-[11px] text-white/80">Tu premio ya quedó guardado en caja. Toca abajo para reclamarlo ahora:</p>
                <button
                  type="button"
                  onClick={claimWhatsApp}
                  className="w-full py-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" /> Reclamar por WhatsApp
                </button>
                <button
                  type="button"
                  onClick={downloadPrizeCard}
                  className="w-full py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#FCD34D]" /> 📸 Descargar premio para Story
                </button>
              </>
            )}
          </div>
        )}

        {/* Action Button */}
        <div className="mt-3">
          {canSpin ? (
            <button
              type="button"
              onClick={handleSpin}
              disabled={spinning}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#F59E0B] via-[#FBBF24] to-[#E65127] hover:opacity-95 disabled:opacity-60 text-[#06182B] font-black text-base shadow-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCw className={`w-5 h-5 ${spinning ? 'animate-spin' : ''}`} />
              {spinning ? 'Girando la suerte...' : result?.retry ? '¡Girar otra vez GRATIS!' : '¡GIRAR RULETA VIP!'}
            </button>
          ) : (
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15 text-center space-y-1">
              <p className="text-xs font-black text-[#FCD34D] flex items-center justify-center gap-1.5">
                <Gift className="w-4 h-4" /> Te faltan {Math.max(0, 6 - Number(member?.stamps || 0))} sello(s) para girar
              </p>
              <p className="text-[11px] text-white/75">Junta 6 sellos con tus compras o invitando amigos (+2 sellos).</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
