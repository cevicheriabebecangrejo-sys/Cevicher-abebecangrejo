'use client';

import { playTone } from './sounds';

function pickSpanishVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;
  const preferred = ['es-PE', 'es-419', 'es-MX', 'es-CO', 'es-ES', 'es-US'];
  for (const lang of preferred) {
    const found = voices.find((v) => v.lang && v.lang.toLowerCase() === lang.toLowerCase());
    if (found) return found;
  }
  return voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('es')) || null;
}

export function isVoiceSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakText(text, { rate = 1.0, pitch = 1.04 } = {}) {
  if (!isVoiceSupported() || !text) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'es-PE';
    utter.rate = rate;
    utter.pitch = pitch;
    utter.volume = 1;
    const voice = pickSpanishVoice();
    if (voice) utter.voice = voice;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export function stopVoice() {
  if (!isVoiceSupported()) return;
  try { window.speechSynthesis.cancel(); } catch {}
}

function summarizeItemsForSpeech(items = []) {
  if (!Array.isArray(items) || !items.length) return 'un pedido';
  return items
    .slice(0, 4)
    .map((it) => `${it.qty || 1} ${it.name}`)
    .join(', ');
}

export function announceNewOrder(ord) {
  if (!ord) return;
  playTone('chime', true);
  const itemsDesc = summarizeItemsForSpeech(ord.items);
  const firstName = String(ord.customerName || '').trim().split(/\s+/)[0] || 'cliente';
  let text = '';
  if (ord.deliveryType === 'mesa' && ord.tableNumber) {
    text = `Pedido para Mesa ${ord.tableNumber}: ${itemsDesc}. ¡Atender!`;
  } else if (ord.deliveryType === 'pickup') {
    text = `Recojo de ${firstName}: ${itemsDesc}. ¡Atender!`;
  } else {
    text = `Delivery de ${firstName}: ${itemsDesc}. ¡Atender!`;
  }
  setTimeout(() => speakText(text, { rate: 1.03, pitch: 1.02 }), 260);
}

export function announceOrderReady(ord) {
  if (!ord) return;
  playTone('chime', true);
  const firstName = String(ord.customerName || '').trim().split(/\s+/)[0] || 'cliente';
  let text = '';
  if (ord.deliveryType === 'mesa' && ord.tableNumber) {
    text = `Pedido listo para la Mesa ${ord.tableNumber}. ¡Buen provecho en Cevichería Bebé Cangrejo!`;
  } else if (ord.deliveryType === 'pickup') {
    text = `Pedido listo para recoger. ${firstName}, ya puedes pasar por caja.`;
  } else {
    text = `Pedido delivery de ${firstName} listo para salir a reparto.`;
  }
  setTimeout(() => speakText(text, { rate: 0.98, pitch: 1.05 }), 250);
}

export function announceCustomerStatus(order) {
  if (!order) return;
  playTone('chime', true);
  const firstName = String(order.customerName || '').trim().split(/\s+/)[0] || 'amigo';
  const map = {
    recibido: `Hola ${firstName}. Ya recibimos tu pedido en Cevichería Bebé Cangrejo. En un momento entra a cocina.`,
    preparando: `¡Hola ${firstName}! Tu pedido ya está en cocina, preparándose fresquito al instante por nuestro chef.`,
    en_camino:
      order.deliveryType === 'mesa' && order.tableNumber
        ? `¡Atento ${firstName}! Tu pedido ya está saliendo hacia la Mesa ${order.tableNumber}.`
        : `¡Atento ${firstName}! Tu pedido ya salió en camino hacia tu dirección. ¡Prepárate para disfrutar!`,
    entregado: `¡Buen provecho ${firstName}! Gracias por pedir en Cevichería Bebé Cangrejo. Recuerda sumar tus sellos en el Club VIP.`,
    cancelado: `Hola ${firstName}. Tu pedido figura como cancelado. Si tienes alguna duda, escríbenos por WhatsApp.`,
  };
  const text = map[order.status] || map.recibido;
  setTimeout(() => speakText(text, { rate: 1.0, pitch: 1.05 }), 240);
}

let voicePrimed = false;
export function primeVoiceEngine() {
  if (voicePrimed || !isVoiceSupported()) return;
  voicePrimed = true;
  try {
    window.speechSynthesis.getVoices();
    const silentUtter = new SpeechSynthesisUtterance('');
    silentUtter.volume = 0;
    window.speechSynthesis.speak(silentUtter);
  } catch {
    // ignore
  }
}
