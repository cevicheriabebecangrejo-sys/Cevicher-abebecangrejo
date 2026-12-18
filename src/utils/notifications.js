'use client';

const MIN_INTERVAL_MS = 50 * 60 * 1000; // 50 minutos entre avisos
const MAX_PER_DAY = 3; // Máximo 3 al día para no ser invasivo

const PROMO_MESSAGES = [
  {
    title: '🍋 ¡Ceviche fresquito recién salido!',
    body: 'Pide tu Dúo o Trío con Chicha Morada GRATIS al instante en Bebé Cangrejo.',
    url: '/promociones/',
  },
  {
    title: '🦀 ¿Antojo marino en Jicamarca?',
    body: 'Preparamos tu Leche de Tigre, Ceviche o Ronda Marina al momento. Delivery S/ 2 a S/ 4.',
    url: '/carta/',
  },
  {
    title: '🎡 Tus sellos VIP te esperan',
    body: 'Junta 7 sellos (1.° gratis) y gira la Ruleta VIP: platos gratis, S/ 15, S/ 30, S/ 50 y hasta S/ 100.',
    url: '/club/',
  },
  {
    title: '🔥 Arma tu Dúo o Trío en 3 toques',
    body: 'Elige Arroz o Chaufa de mariscos + Ceviche y llévate tu Chicha helada gratis.',
    url: '/',
  },
  {
    title: '🌊 Pesca fresca del día lista para salir',
    body: 'Haz tu pedido por la App y sigue en vivo cuándo sale de cocina.',
    url: '/carta/',
  },
];

export function getLimaClock() {
  const now = new Date();
  const limaMs = now.getTime() - 5 * 60 * 60 * 1000;
  const lima = new Date(limaMs);
  const hour = lima.getUTCHours();
  const dayKey = lima.toISOString().slice(0, 10);
  return { hour, dayKey, nowMs: now.getTime() };
}

export function isWithinPromoWindow() {
  const { hour } = getLimaClock();
  // Solo de 9:00 a. m. a 4:00 p. m. (hora Lima) — nunca en la noche ni madrugada
  return hour >= 9 && hour < 16;
}

export function playNotificationChime() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [
      { freq: 659.25, start: 0, dur: 0.16 },   // E5
      { freq: 880.0, start: 0.13, dur: 0.24 }, // A5
    ];
    notes.forEach(({ freq, start, dur }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.075, ctx.currentTime + start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.02);
    });
    setTimeout(() => {
      try { ctx.close(); } catch {}
    }, 650);
  } catch {
    // ignore audio block
  }
}

export async function showLocalPromoNotification({ title, body, url = '/promociones/', withSound = true }) {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  if (withSound) playNotificationChime();

  const options = {
    body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: 'bebe-cangrejo-antojo',
    renotify: true,
    silent: false,
    vibrate: [110, 60, 110],
    data: { url },
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return true;
      }
    }
  } catch {
    // fallback below
  }

  try {
    const n = new Notification(title, options);
    n.onclick = () => {
      window.focus();
      window.location.href = url;
    };
    return true;
  } catch {
    return false;
  }
}

export async function maybeFireScheduledPromoNotification({ soundEnabled = true } = {}) {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  try {
    if (localStorage.getItem('bc_notif_enabled') !== '1') return false;
    if (!isWithinPromoWindow()) return false;

    const { dayKey, nowMs } = getLimaClock();
    const savedDay = localStorage.getItem('bc_notif_day_key') || '';
    const dayCount = savedDay === dayKey ? Number(localStorage.getItem('bc_notif_day_count') || 0) : 0;
    if (dayCount >= MAX_PER_DAY) return false;

    const lastTs = Number(localStorage.getItem('bc_notif_last_ts') || 0);
    if (lastTs > 0 && nowMs - lastTs < MIN_INTERVAL_MS) return false;

    const prevIdx = Number(localStorage.getItem('bc_notif_msg_idx') || -1);
    const nextIdx = (prevIdx + 1) % PROMO_MESSAGES.length;
    const msg = PROMO_MESSAGES[nextIdx];

    const sent = await showLocalPromoNotification({
      title: msg.title,
      body: msg.body,
      url: msg.url,
      withSound: soundEnabled,
    });

    if (sent) {
      localStorage.setItem('bc_notif_last_ts', String(nowMs));
      localStorage.setItem('bc_notif_day_key', dayKey);
      localStorage.setItem('bc_notif_day_count', String(dayCount + 1));
      localStorage.setItem('bc_notif_msg_idx', String(nextIdx));
    }
    return sent;
  } catch {
    return false;
  }
}
