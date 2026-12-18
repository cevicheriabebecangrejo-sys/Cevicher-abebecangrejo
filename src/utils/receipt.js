import { RESTAURANT, IMAGES, formatPEN } from '../data/restaurant';

function loadImg(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 3000);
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

function drawRoundRect(ctx, x, y, w, h, r) {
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
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function shareOrDownloadOrderReceipt(order) {
  if (!order || typeof document === 'undefined') return 'error';
  const items = Array.isArray(order.items) ? order.items : [];
  const mascot = await loadImg(IMAGES.mascot);

  const W = 800;
  const itemBlockH = Math.max(1, items.length) * 62 + (order.notes ? 56 : 0) + (order.discount > 0 ? 44 : 0);
  const H = Math.max(960, 620 + itemBlockH);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Warm cream background
  ctx.fillStyle = '#FFFBF5';
  ctx.fillRect(0, 0, W, H);

  // Outer card frame
  drawRoundRect(ctx, 28, 28, W - 56, H - 56, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = 'rgba(10, 34, 57, 0.14)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top Navy Header
  ctx.save();
  drawRoundRect(ctx, 28, 28, W - 56, 210, 36);
  ctx.clip();
  const hGrad = ctx.createLinearGradient(0, 28, W, 238);
  hGrad.addColorStop(0, '#06182B');
  hGrad.addColorStop(1, '#12385E');
  ctx.fillStyle = hGrad;
  ctx.fillRect(28, 28, W - 56, 210);
  ctx.restore();

  // Mascot logo
  if (mascot) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(118, 128, 48, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(mascot, 70, 80, 96, 96);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(118, 128, 49, 0, Math.PI * 2);
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FCD34D';
  ctx.font = '900 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('NOTA DE PEDIDO · CONSTANCIA', 186, 96);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 32px system-ui, -apple-system, sans-serif';
  ctx.fillText(RESTAURANT.name, 186, 138);

  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Jicamarca Anexo 8 · WhatsApp ${RESTAURANT.phoneDisplay}`, 186, 172);

  // Order code pill
  drawRoundRect(ctx, 64, 262, W - 128, 80, 22);
  ctx.fillStyle = '#FFF3E8';
  ctx.fill();
  ctx.strokeStyle = 'rgba(230, 81, 39, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#0284C7';
  ctx.font = '900 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Pedido #${order.orderCode}`, 90, 312);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#475569';
  ctx.font = '700 18px system-ui, -apple-system, sans-serif';
  const dateStr = order.createdAt
    ? new Date(order.createdAt).toLocaleString('es-PE', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : new Date().toLocaleDateString('es-PE');
  ctx.fillText(dateStr, W - 90, 310);

  // Customer info block
  ctx.textAlign = 'left';
  let y = 382;
  const deliveryText =
    order.deliveryType === 'mesa'
      ? `Mesa ${order.tableNumber || ''}`
      : order.deliveryType === 'pickup'
        ? 'Recojo en tienda (Gratis)'
        : `Delivery: ${order.address || 'Jicamarca'}${order.reference ? ` (${order.reference})` : ''}`;

  const infoLines = [
    ['Cliente:', `${order.customerName || 'Cliente'}${order.customerPhone ? ` · ${order.customerPhone}` : ''}`],
    ['Entrega:', deliveryText],
    ['Método de pago:', order.paymentMethod || 'Yape'],
  ];
  if (order.scheduledSlot) infoLines.push(['Reserva:', order.scheduledSlot]);

  for (const [k, v] of infoLines) {
    ctx.fillStyle = '#64748B';
    ctx.font = '800 17px system-ui, -apple-system, sans-serif';
    ctx.fillText(k, 72, y);
    ctx.fillStyle = '#0A2239';
    ctx.font = '700 18px system-ui, -apple-system, sans-serif';
    const wrapped = wrapText(ctx, v, W - 260);
    ctx.fillText(wrapped[0] || '', 215, y);
    y += 34;
  }

  // Dashed divider
  y += 8;
  ctx.save();
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = 'rgba(10, 34, 57, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, y);
  ctx.lineTo(W - 64, y);
  ctx.stroke();
  ctx.restore();

  // Items header
  y += 38;
  ctx.fillStyle = '#64748B';
  ctx.font = '900 15px system-ui, -apple-system, sans-serif';
  ctx.fillText('DETALLE DEL PEDIDO', 72, y);
  ctx.textAlign = 'right';
  ctx.fillText('IMPORTE', W - 72, y);
  y += 28;

  // Items rows
  for (const it of items) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0A2239';
    ctx.font = '800 20px system-ui, -apple-system, sans-serif';
    const title = `${it.qty}× ${it.name}`;
    ctx.fillText(title.slice(0, 42), 72, y + 12);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#0A2239';
    ctx.font = '900 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(formatPEN(Number(it.price || 0) * Number(it.qty || 1)), W - 72, y + 12);

    const sub = [it.variantLabel, it.spiceLabel, it.customNote].filter(Boolean).join(' · ');
    if (sub) {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#64748B';
      ctx.font = '600 15px system-ui, -apple-system, sans-serif';
      ctx.fillText(sub.slice(0, 62), 72, y + 36);
    }
    y += 58;
  }

  if (order.notes) {
    drawRoundRect(ctx, 64, y - 8, W - 128, 44, 14);
    ctx.fillStyle = '#FEF3C7';
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#92400E';
    ctx.font = '800 16px system-ui, -apple-system, sans-serif';
    ctx.fillText(`📝 Nota: ${String(order.notes).slice(0, 62)}`, 82, y + 20);
    y += 52;
  }

  if (Number(order.discount || 0) > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#16A34A';
    ctx.font = '800 19px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Cupón aplicado${order.couponCode ? ` (${order.couponCode})` : ''}`, 72, y + 12);
    ctx.textAlign = 'right';
    ctx.fillText(`- ${formatPEN(order.discount)}`, W - 72, y + 12);
    y += 40;
  }

  // Total box
  y += 12;
  drawRoundRect(ctx, 64, y, W - 128, 82, 22);
  ctx.fillStyle = '#0A2239';
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('TOTAL PLATOS', 92, y + 50);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#FCD34D';
  ctx.font = '900 34px system-ui, -apple-system, sans-serif';
  ctx.fillText(formatPEN(order.total), W - 92, y + 52);

  // Footer disclaimer & brand line
  const fy = H - 94;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0A2239';
  ctx.font = '800 17px system-ui, -apple-system, sans-serif';
  ctx.fillText('¡Gracias por pedir en Cevichería Bebé Cangrejo! 🦀🍋 · 5.0 ★ Google Maps', W / 2, fy);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 14px system-ui, -apple-system, sans-serif';
  ctx.fillText('Nota de pedido interno · Constancia de compra (no es comprobante SUNAT)', W / 2, fy + 26);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return 'error';
  const fileName = `Nota-Pedido-${order.orderCode || 'BC'}.png`;
  const file = new File([blob], fileName, { type: 'image/png' });

  if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        title: `Nota de Pedido #${order.orderCode} — ${RESTAURANT.name}`,
        text: `🦀 Nota de Pedido #${order.orderCode} (${formatPEN(order.total)}) — ${RESTAURANT.name}`,
        files: [file],
      });
      return 'shared';
    } catch {
      // Fall back to direct download if share dismissed or blocked
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return 'downloaded';
}
