let audioCtx = null;
let masterCompressor = null;
let clickIdx = 0;
let popIdx = 0;

// Warm coastal 7-step frequencies for 7/7 VIP stamps (C5, D5, E5, G5, A5, B5, C6)
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5];

function getMasterBus(ctx) {
  if (!masterCompressor || masterCompressor.context !== ctx) {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-12, ctx.currentTime);
    comp.knee.setValueAtTime(18, ctx.currentTime);
    comp.ratio.setValueAtTime(6, ctx.currentTime);
    comp.attack.setValueAtTime(0.004, ctx.currentTime);
    comp.release.setValueAtTime(0.12, ctx.currentTime);
    comp.connect(ctx.destination);
    masterCompressor = comp;
  }
  return masterCompressor;
}

export function playTone(type = 'pop', enabled = true, stepIndex = null) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const bus = getMasterBus(audioCtx);

    const note = (freq, startOffset, dur, vol = 0.24, wave = 'sine', slideTo = null) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + startOffset + dur * 0.85);
      }
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.linearRampToValueAtTime(vol, now + startOffset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + dur);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.025);
    };

    if (type === 'add') {
      // Bright, energetic upward bubble-chime when adding a dish to cart
      note(523.25, 0, 0.11, 0.28, 'sine', 659.25);
      note(783.99, 0.055, 0.16, 0.30, 'triangle', 1046.5);
      note(1046.5, 0.09, 0.14, 0.16, 'sine');
    } else if (type === 'promo') {
      // Sparkling tropical 4-note arpeggio for Promos, Stories & Combo Builder
      note(659.25, 0, 0.11, 0.24, 'triangle');
      note(830.61, 0.055, 0.12, 0.25, 'sine');
      note(987.77, 0.11, 0.15, 0.26, 'triangle');
      note(1318.5, 0.165, 0.24, 0.24, 'sine');
    } else if (type === 'vip') {
      // Magical golden harp glissando for Club VIP & Ruleta
      const harp = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
      harp.forEach((f, i) => note(f, i * 0.042, 0.22, 0.22, i % 2 === 0 ? 'sine' : 'triangle'));
    } else if (type === 'reserve') {
      // Warm inviting calendar bell chord for Reserva Finde
      note(698.46, 0, 0.16, 0.26, 'sine');
      note(880.0, 0.06, 0.18, 0.26, 'triangle');
      note(1046.5, 0.12, 0.26, 0.28, 'sine');
    } else if (type === 'cart') {
      // Crisp airy upward glass chime when opening the Cart
      note(587.33, 0, 0.10, 0.24, 'sine', 783.99);
      note(880.0, 0.05, 0.15, 0.25, 'triangle');
    } else if (type === 'pop') {
      // Playful bright water-drop pop for Chef, Hero Switcher & Quick View
      const base = [523.25, 587.33, 659.25, 783.99][popIdx++ % 4];
      note(base, 0, 0.10, 0.26, 'sine', base * 1.48);
      note(base * 1.5, 0.035, 0.09, 0.15, 'triangle');
    } else if (type === 'click') {
      // Crisp, punchy marimba tap for navigation & category filters
      const base = [440, 493.88, 523.25, 587.33][clickIdx++ % 4];
      note(base, 0, 0.065, 0.22, 'triangle', base * 0.78);
      note(base * 2, 0, 0.035, 0.09, 'sine');
    } else if (type === 'remove') {
      // Soft descending wood tap
      note(440, 0, 0.09, 0.22, 'sine', 246.94);
    } else if (type === 'fav') {
      // Sweet double-bell heart chime
      note(659.25, 0, 0.11, 0.25, 'sine');
      note(987.77, 0.065, 0.18, 0.28, 'triangle');
    } else if (type === 'stamp') {
      const idx = Math.max(0, Math.min(PENTA.length - 1, (stepIndex ?? 1) - 1));
      const f = PENTA[idx];
      note(f, 0, 0.18, 0.28, 'sine');
      note(f * 2, 0.015, 0.12, 0.14, 'triangle');
      if (idx === PENTA.length - 1) {
        note(523.25, 0.08, 0.30, 0.24, 'sine');
        note(659.25, 0.14, 0.30, 0.24, 'sine');
        note(783.99, 0.20, 0.32, 0.26, 'triangle');
        note(1046.5, 0.26, 0.40, 0.30, 'sine');
      }
    } else {
      // 'chime': celebratory coastal major chord
      note(523.25, 0, 0.16, 0.26, 'sine');
      note(659.25, 0.065, 0.18, 0.26, 'triangle');
      note(783.99, 0.13, 0.22, 0.28, 'sine');
      note(1046.5, 0.195, 0.32, 0.26, 'sine');
    }
  } catch {}
}

export function getTomorrowLimaISO() {
  const d = new Date(Date.now() + 86400000);
  return d.toISOString().split('T')[0];
}

export function getOpenStatusLima() {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Lima',
      weekday: 'short',
      hour: 'numeric',
      hour12: false,
    }).formatToParts(new Date());
    const wd = parts.find((p) => p.type === 'weekday')?.value || 'Mon';
    const hr = parseInt(parts.find((p) => p.type === 'hour')?.value || '12', 10);
    const isMon = wd === 'Mon';
    const isWknd = wd === 'Sat' || wd === 'Sun';
    const isWeekdayOpenDay = !isMon && !isWknd; // Tue-Fri
    const closeHour = isWknd ? 18 : 21;
    const isOpen = !isMon && hr >= 9 && hr < closeHour;

    let label = 'Reservas abiertas · Martes 9:00 a. m.';
    if (isOpen) {
      label = isWknd ? 'Abierto ahora · Hasta 6:00 p. m.' : 'Abierto ahora · Hasta 9:00 p. m.';
    } else if (isMon) {
      label = 'Descanso lunes · Reservas Martes 9:00 a. m.';
    } else if (hr < 9) {
      label = '¡Hoy abrimos 9:00 a. m.! · Reserva ya';
    } else if (wd === 'Sun' && hr >= 18) {
      label = 'Reservas abiertas · Martes 9:00 a. m.';
    } else if (wd === 'Sat' && hr >= 18) {
      label = 'Reservas abiertas · Dom 9:00 a. m.';
    } else if (isWeekdayOpenDay && hr >= 21) {
      label = 'Reservas abiertas · Mañana 9:00 a. m.';
    }
    return { isOpen, label };
  } catch {
    return { isOpen: false, label: 'Mar–Vie 9 a. m.–9 p. m. · Sáb–Dom 9 a. m.–6 p. m.' };
  }
}
