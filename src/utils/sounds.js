let audioCtx = null;
let clickIdx = 0;
let popIdx = 0;

// Warm coastal 7-step frequencies for 7/7 VIP stamps (C5, D5, E5, G5, A5, B5, C6)
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5];

export function playTone(type = 'pop', enabled = true, stepIndex = null) {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;

    const note = (freq, startOffset, dur, vol = 0.07, wave = 'sine', slideTo = null) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + startOffset + dur * 0.85);
      gain.gain.setValueAtTime(0.001, now + startOffset);
      gain.gain.linearRampToValueAtTime(vol, now + startOffset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + startOffset + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.02);
    };

    if (type === 'pop') {
      const base = [493.88, 523.25, 587.33, 659.25][popIdx++ % 4];
      note(base, 0, 0.09, 0.075, 'sine', base * 1.45);
      note(base * 1.5, 0.03, 0.07, 0.03, 'triangle');
    } else if (type === 'click') {
      const base = [330, 370, 392, 440][clickIdx++ % 4];
      note(base, 0, 0.045, 0.045, 'triangle', base * 0.72);
    } else if (type === 'remove') {
      note(380, 0, 0.07, 0.05, 'sine', 240);
    } else if (type === 'fav') {
      note(659.25, 0, 0.09, 0.06, 'sine');
      note(987.77, 0.06, 0.14, 0.06, 'sine');
    } else if (type === 'stamp') {
      const idx = Math.max(0, Math.min(PENTA.length - 1, (stepIndex ?? 1) - 1));
      const f = PENTA[idx];
      note(f, 0, 0.14, 0.08, 'sine');
      note(f * 2, 0.01, 0.09, 0.025, 'triangle');
      if (idx === PENTA.length - 1) {
        // Celebratory 7/7 chord!
        note(523.25, 0.08, 0.28, 0.06, 'sine');
        note(659.25, 0.14, 0.28, 0.06, 'sine');
        note(783.99, 0.20, 0.30, 0.06, 'sine');
        note(1046.5, 0.26, 0.35, 0.08, 'sine');
      }
    } else {
      // 'chime': warm 3-note coastal arpeggio
      note(523.25, 0, 0.14, 0.06, 'sine');
      note(659.25, 0.07, 0.16, 0.065, 'sine');
      note(783.99, 0.14, 0.24, 0.07, 'sine');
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
    const isWknd = wd === 'Sat' || wd === 'Sun';
    const isOpen = isWknd && hr >= 9 && hr < 18;
    let label = 'Cerrado · Abrimos Sábado 9:00 a. m.';
    if (isOpen) {
      label = 'Abierto ahora · Hasta 6:00 p. m.';
    } else if (isWknd && hr < 9) {
      label = 'Cerrado ahora · Abrimos hoy 9:00 a. m.';
    } else if (wd === 'Sat' && hr >= 18) {
      label = 'Cerrado ahora · Abrimos Domingo 9:00 a. m.';
    }
    return { isOpen, label };
  } catch {
    return { isOpen: false, label: 'Sáb y Dom · 9:00 a. m. – 6:00 p. m.' };
  }
}
