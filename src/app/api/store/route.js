import { NextResponse } from 'next/server';
import { ensureAllTables, verifyOwnerPin, checkPinRateLimit, recordPinFailure, clearPinFailures } from '../../../lib/db';

export const dynamic = 'force-dynamic';

const DEFAULT_SETTINGS = {
  isClosedManual: false,
  closedMessage: 'Volvemos pronto con pescado fresco del día.',
  soldOutIds: [],
  promoBannerActive: false,
  promoBannerText: '',
  promoEndsAt: '',
  priceOverrides: {},
  imageOverrides: {},
  stockCounts: {},
  customItems: [],
};

function serializeRow(row) {
  if (!row) return DEFAULT_SETTINGS;
  let soldOutIds = [];
  let priceOverrides = {};
  let imageOverrides = {};
  let stockCounts = {};
  let customItems = [];
  try { soldOutIds = JSON.parse(row.sold_out_ids || '[]'); } catch { soldOutIds = []; }
  try { priceOverrides = JSON.parse(row.price_overrides || '{}'); } catch { priceOverrides = {}; }
  try { imageOverrides = JSON.parse(row.image_overrides || '{}'); } catch { imageOverrides = {}; }
  try { stockCounts = JSON.parse(row.stock_counts || '{}'); } catch { stockCounts = {}; }
  try { customItems = JSON.parse(row.custom_items || '[]'); } catch { customItems = []; }
  return {
    isClosedManual: Boolean(row.is_closed_manual),
    closedMessage: row.closed_message || DEFAULT_SETTINGS.closedMessage,
    soldOutIds: Array.isArray(soldOutIds) ? soldOutIds : [],
    promoBannerActive: Boolean(row.promo_banner_active),
    promoBannerText: row.promo_banner_text || '',
    promoEndsAt: row.promo_ends_at || '',
    priceOverrides: priceOverrides && typeof priceOverrides === 'object' ? priceOverrides : {},
    imageOverrides: imageOverrides && typeof imageOverrides === 'object' ? imageOverrides : {},
    stockCounts: stockCounts && typeof stockCounts === 'object' ? stockCounts : {},
    customItems: Array.isArray(customItems) ? customItems : [],
  };
}

export async function GET() {
  try {
    const sql = await ensureAllTables();
    const rows = await sql`SELECT * FROM store_settings WHERE id = 1 LIMIT 1`;
    let topDishIds = [];
    try {
      const recent = await sql`
        SELECT items_json, created_at
        FROM orders
        WHERE status != 'cancelado'
          AND created_at >= NOW() - INTERVAL '36 hours'
        ORDER BY created_at DESC
        LIMIT 80
      `;
      const nowLima = new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
      const counts = {};
      for (const r of recent) {
        const dLima = new Date(new Date(r.created_at).getTime() - 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
        if (dLima !== nowLima) continue;
        let items = [];
        try { items = JSON.parse(r.items_json || '[]'); } catch {}
        for (const it of items) {
          if (it?.id) counts[it.id] = (counts[it.id] || 0) + Number(it.qty || 1);
        }
      }
      topDishIds = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([id]) => id);
    } catch {}
    return NextResponse.json({ settings: serializeRow(rows[0]), topDishIds });
  } catch {
    return NextResponse.json({ settings: DEFAULT_SETTINGS, topDishIds: [] });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const rl = checkPinRateLimit(req);
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Demasiados intentos fallidos. Espera unos minutos.' }, { status: 429 });
    }
    if (!verifyOwnerPin(body?.pin)) {
      recordPinFailure(req);
      return NextResponse.json({ error: 'PIN incorrecto.' }, { status: 401 });
    }
    clearPinFailures(req);
    const sql = await ensureAllTables();
    const isClosedManual = Boolean(body.isClosedManual);
    const closedMessage = String(body.closedMessage || DEFAULT_SETTINGS.closedMessage).slice(0, 200);
    const soldOutIds = Array.isArray(body.soldOutIds) ? body.soldOutIds.map(String) : [];
    const promoBannerActive = Boolean(body.promoBannerActive);
    const promoBannerText = String(body.promoBannerText || '').slice(0, 180);
    const promoEndsAt = String(body.promoEndsAt || '').slice(0, 40);

    const rawPrices = body.priceOverrides && typeof body.priceOverrides === 'object' ? body.priceOverrides : {};
    const cleanPrices = {};
    for (const [k, v] of Object.entries(rawPrices)) {
      const n = Number(v);
      if (Number.isFinite(n) && n > 0 && n < 1000) {
        cleanPrices[String(k)] = Math.round(n * 100) / 100;
      }
    }

    const rawImages = body.imageOverrides && typeof body.imageOverrides === 'object' ? body.imageOverrides : {};
    const cleanImages = {};
    for (const [k, v] of Object.entries(rawImages)) {
      const s = String(v || '').trim();
      if ((s.startsWith('data:image/') || s.startsWith('https://')) && s.length < 350000) {
        cleanImages[String(k)] = s;
      }
    }

    const rawStock = body.stockCounts && typeof body.stockCounts === 'object' ? body.stockCounts : {};
    const cleanStock = {};
    for (const [k, v] of Object.entries(rawStock)) {
      if (v === '' || v === null || v === undefined) continue;
      const n = Math.trunc(Number(v));
      if (Number.isFinite(n) && n >= 1 && n <= 99) {
        cleanStock[String(k)] = n;
      }
    }

    const rawCustom = Array.isArray(body.customItems) ? body.customItems.slice(0, 50) : [];
    const cleanCustom = [];
    const seenCustomIds = new Set();
    for (const it of rawCustom) {
      const id = String(it?.id || '').replace(/[^a-z0-9-]/gi, '').slice(0, 48);
      const name = String(it?.name || '').replace(/[<>]/g, '').trim().slice(0, 60);
      const category = String(it?.category || 'Extras').replace(/[<>]/g, '').trim().slice(0, 30) || 'Extras';
      const price = Number(it?.price);
      if (!id || !id.startsWith('custom-') || seenCustomIds.has(id) || !name || !Number.isFinite(price) || price <= 0 || price >= 1000) continue;
      seenCustomIds.add(id);
      const imgRaw = String(it?.image || '').trim();
      const safeImage = (imgRaw.startsWith('/images/') || imgRaw.startsWith('https://')) ? imgRaw.slice(0, 200) : (category.toLowerCase() === 'bebidas' ? '/images/chicha-morada.jpg' : '/images/hero-ceviche.jpg');
      cleanCustom.push({
        id,
        name,
        category,
        price: Math.round(price * 100) / 100,
        badge: String(it?.badge || '').replace(/[<>]/g, '').trim().slice(0, 28),
        serves: String(it?.serves || '').replace(/[<>]/g, '').trim().slice(0, 40),
        description: String(it?.description || '').replace(/[<>]/g, '').trim().slice(0, 180),
        image: safeImage,
        customizableSpice: Boolean(it?.customizableSpice),
        isCustom: true,
      });
    }

    const rows = await sql`
      UPDATE store_settings
      SET is_closed_manual = ${isClosedManual},
          closed_message = ${closedMessage},
          sold_out_ids = ${JSON.stringify(soldOutIds)},
          promo_banner_active = ${promoBannerActive},
          promo_banner_text = ${promoBannerText},
          promo_ends_at = ${promoEndsAt},
          price_overrides = ${JSON.stringify(cleanPrices)},
          image_overrides = ${JSON.stringify(cleanImages)},
          stock_counts = ${JSON.stringify(cleanStock)},
          custom_items = ${JSON.stringify(cleanCustom)},
          updated_at = NOW()
      WHERE id = 1
      RETURNING *
    `;
    return NextResponse.json({ settings: serializeRow(rows[0]) });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Error guardando configuración.' }, { status: 500 });
  }
}
