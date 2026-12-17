'use client';

import React from 'react';

export function Crab3D({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id="crabBody" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FF8A65" />
          <stop offset="55%" stopColor="#E65127" />
          <stop offset="100%" stopColor="#9A240C" />
        </radialGradient>
        <linearGradient id="crabClaw" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF9E80" />
          <stop offset="100%" stopColor="#BF360C" />
        </linearGradient>
      </defs>
      <path d="M12 26 C6 18 8 10 16 10 C18 14 14 18 18 22 Z" fill="url(#crabClaw)" />
      <path d="M52 26 C58 18 56 10 48 10 C46 14 50 18 46 22 Z" fill="url(#crabClaw)" />
      <path d="M14 42 L6 48 M16 46 L10 54 M50 42 L58 48 M48 46 L54 54" stroke="#B71C1C" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="32" cy="38" rx="20" ry="15" fill="url(#crabBody)" />
      <ellipse cx="26" cy="31" rx="8" ry="4" fill="#FFFFFF" opacity="0.28" transform="rotate(-14 26 31)" />
      <circle cx="24" cy="23" r="4" fill="#FFFFFF" />
      <circle cx="40" cy="23" r="4" fill="#FFFFFF" />
      <circle cx="24.5" cy="23" r="2" fill="#0A2239" />
      <circle cx="40.5" cy="23" r="2" fill="#0A2239" />
      <path d="M26 42 Q32 47 38 42" stroke="#5D1004" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Gift3D({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="giftBox" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="55%" stopColor="#16A34A" />
          <stop offset="100%" stopColor="#14532D" />
        </linearGradient>
        <linearGradient id="giftRibbon" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      <rect x="10" y="26" width="44" height="30" rx="7" fill="url(#giftBox)" />
      <rect x="7" y="18" width="50" height="12" rx="5" fill="#22C55E" />
      <rect x="27" y="18" width="10" height="38" fill="url(#giftRibbon)" />
      <path d="M32 18 C22 6 12 10 18 18 Z" fill="url(#giftRibbon)" />
      <path d="M32 18 C42 6 52 10 46 18 Z" fill="url(#giftRibbon)" />
      <rect x="13" y="21" width="14" height="3" rx="1.5" fill="#FFFFFF" opacity="0.4" />
    </svg>
  );
}

export function Star3D({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id="goldStar" cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
      </defs>
      <path d="M32 6 L39.8 22.2 L57.6 24.6 L44.6 37 L47.8 54.6 L32 46.1 L16.2 54.6 L19.4 37 L6.4 24.6 L24.2 22.2 Z" fill="url(#goldStar)" stroke="#FDE047" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M32 10 L36.5 23 L48 25 L36 32 Z" fill="#FFFFFF" opacity="0.32" />
    </svg>
  );
}

export function Scooter3D({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="motoRed" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF7B54" />
          <stop offset="100%" stopColor="#C23310" />
        </linearGradient>
      </defs>
      <circle cx="17" cy="46" r="9" fill="#0F172A" />
      <circle cx="17" cy="46" r="4" fill="#CBD5E1" />
      <circle cx="48" cy="46" r="9" fill="#0F172A" />
      <circle cx="48" cy="46" r="4" fill="#CBD5E1" />
      <path d="M12 38 C16 26 28 28 36 28 L42 18 L50 18 L46 34 L54 40 L12 40 Z" fill="url(#motoRed)" />
      <rect x="10" y="18" width="16" height="12" rx="3" fill="#FBBF24" />
      <rect x="13" y="21" width="10" height="3" rx="1.5" fill="#FFFFFF" opacity="0.45" />
    </svg>
  );
}

export function Store3D({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="storeWall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFF7ED" />
          <stop offset="100%" stopColor="#FED7AA" />
        </linearGradient>
      </defs>
      <rect x="10" y="26" width="44" height="30" rx="5" fill="url(#storeWall)" stroke="#0A2239" strokeWidth="2" />
      <path d="M6 26 L12 12 L52 12 L58 26 Z" fill="#E65127" />
      <path d="M18 12 L16 26 L26 26 L27 12 Z M37 12 L38 26 L48 26 L46 12 Z" fill="#FFFFFF" opacity="0.85" />
      <rect x="25" y="36" width="14" height="20" rx="3" fill="#0A2239" />
      <circle cx="35" cy="46" r="1.8" fill="#FBBF24" />
    </svg>
  );
}

export function Chili3D({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id="chiliGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FF6B6B" />
          <stop offset="60%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </radialGradient>
      </defs>
      <path d="M42 12 C48 10 52 14 50 18" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M44 18 C52 24 44 48 16 54 C12 55 10 50 15 47 C28 40 32 28 36 18 C38 14 42 15 44 18 Z" fill="url(#chiliGrad)" />
      <path d="M39 23 C36 30 32 37 25 43" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.4" fill="none" />
    </svg>
  );
}

export function Lock3D({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="lockGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>
      <path d="M20 28 V20 C20 13 25 8 32 8 C39 8 44 13 44 20 V28" stroke="#CBD5E1" strokeWidth="6" strokeLinecap="round" fill="none" />
      <rect x="14" y="26" width="36" height="30" rx="8" fill="url(#lockGold)" />
      <circle cx="32" cy="39" r="3.5" fill="#06182B" />
      <rect x="30.5" y="40" width="3" height="8" rx="1.5" fill="#06182B" />
    </svg>
  );
}

export function Clock3D({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id="clkFace" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DBEAFE" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="26" fill="#0A2239" />
      <circle cx="32" cy="32" r="21" fill="url(#clkFace)" />
      <path d="M32 18 V32 L42 38" stroke="#E65127" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="32" cy="32" r="3" fill="#0A2239" />
    </svg>
  );
}

export function Pin3D({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id="pinRed" cx="35%" cy="25%" r="70%">
          <stop offset="0%" stopColor="#FF8A65" />
          <stop offset="60%" stopColor="#E65127" />
          <stop offset="100%" stopColor="#9A240C" />
        </radialGradient>
      </defs>
      <path d="M32 6 C19 6 10 15 10 27 C10 42 32 58 32 58 C32 58 54 42 54 27 C54 15 45 6 32 6 Z" fill="url(#pinRed)" />
      <circle cx="32" cy="26" r="9" fill="#FFFFFF" />
    </svg>
  );
}

export function Card3D({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="payGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <rect x="6" y="14" width="52" height="36" rx="7" fill="url(#payGrad)" />
      <rect x="6" y="23" width="52" height="8" fill="#0F172A" opacity="0.6" />
      <rect x="13" y="36" width="14" height="7" rx="2" fill="#FBBF24" />
    </svg>
  );
}

export function Calendar3D({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <rect x="8" y="12" width="48" height="44" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
      <path d="M8 20 C8 15 12 12 16 12 H48 C52 12 56 15 56 20 V26 H8 Z" fill="#E65127" />
      <rect x="18" y="7" width="6" height="10" rx="3" fill="#0A2239" />
      <rect x="40" y="7" width="6" height="10" rx="3" fill="#0A2239" />
      <rect x="18" y="33" width="10" height="8" rx="2" fill="#FBBF24" />
      <rect x="34" y="33" width="12" height="8" rx="2" fill="#E2E8F0" />
    </svg>
  );
}

export function Family3D({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      <circle cx="22" cy="22" r="8" fill="#FBBF24" />
      <circle cx="42" cy="22" r="8" fill="#38BDF8" />
      <path d="M10 48 C10 38 16 34 22 34 C28 34 34 38 34 48 Z" fill="#E65127" />
      <path d="M30 48 C30 38 36 34 42 34 C48 34 54 38 54 48 Z" fill="#16A34A" />
    </svg>
  );
}

export function TopicIcon3D({ id, className = 'w-4 h-4' }) {
  switch (id) {
    case 'promos': return <Gift3D className={className} />;
    case 'favoritos': return <Star3D className={className} />;
    case 'delivery': return <Scooter3D className={className} />;
    case 'horario': return <Clock3D className={className} />;
    case 'ubicacion': return <Pin3D className={className} />;
    case 'pagos': return <Card3D className={className} />;
    case 'familiar': return <Family3D className={className} />;
    case 'causa': return <Calendar3D className={className} />;
    case 'resena': return <Star3D className={className} />;
    default: return <Crab3D className={className} />;
  }
}
