import crypto from 'node:crypto';
import { neon } from '@neondatabase/serverless';

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('Falta configurar DATABASE_URL en las variables de entorno.');
  }
  return neon(url);
}

export function verifyOwnerPin(pin) {
  const expected = String(process.env.OWNER_PIN || '7667').trim();
  const given = String(pin || '').trim();
  if (!given || given.length !== expected.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(given, 'utf8'), Buffer.from(expected, 'utf8'));
  } catch {
    return false;
  }
}

export function verifyMasterPassword(pass) {
  const norm = (s) =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\s+/g, '')
      .trim();
  const expected = norm(process.env.MASTER_PASSWORD || 'cevicheria 2002');
  const given = norm(pass);
  if (!given || given.length !== expected.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(given, 'utf8'), Buffer.from(expected, 'utf8'));
  } catch {
    return false;
  }
}

// In-memory brute-force protection per IP for Owner PIN endpoints
const PIN_WINDOW_MS = 15 * 60 * 1000;
const PIN_MAX_FAILS = 8;
const pinAttempts = new Map();

function getClientIp(req) {
  try {
    const fwd = req?.headers?.get?.('x-forwarded-for') || req?.headers?.get?.('x-real-ip') || '';
    return String(fwd).split(',')[0].trim() || 'unknown';
  } catch {
    return 'unknown';
  }
}

export function checkPinRateLimit(req) {
  const ip = getClientIp(req);
  const rec = pinAttempts.get(ip);
  if (!rec) return { allowed: true };
  if (Date.now() - rec.firstAt > PIN_WINDOW_MS) {
    pinAttempts.delete(ip);
    return { allowed: true };
  }
  if (rec.count >= PIN_MAX_FAILS) {
    return { allowed: false, retryAfterSec: Math.ceil((PIN_WINDOW_MS - (Date.now() - rec.firstAt)) / 1000) };
  }
  return { allowed: true };
}

export function recordPinFailure(req) {
  const ip = getClientIp(req);
  const now = Date.now();
  const rec = pinAttempts.get(ip);
  if (!rec || now - rec.firstAt > PIN_WINDOW_MS) {
    pinAttempts.set(ip, { count: 1, firstAt: now });
  } else {
    rec.count += 1;
  }
}

export function clearPinFailures(req) {
  pinAttempts.delete(getClientIp(req));
}

export function cleanText(value, maxLen = 120) {
  return String(value ?? '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function cleanGpsUrl(value) {
  const raw = String(value ?? '').trim().slice(0, 250);
  if (!raw) return '';
  if (/^https:\/\/(www\.)?(maps\.google\.com|google\.com\/maps|maps\.app\.goo\.gl)\//i.test(raw)) {
    return raw;
  }
  return '';
}

let tablesReady = false;

export async function ensureAllTables() {
  const sql = getSql();
  if (!tablesReady) {
    await sql`
      CREATE TABLE IF NOT EXISTS club_members (
        phone TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        code TEXT NOT NULL,
        stamps INTEGER NOT NULL DEFAULT 0,
        redeemed_count INTEGER NOT NULL DEFAULT 0,
        referrals_count INTEGER NOT NULL DEFAULT 0,
        invited_by TEXT,
        invited_by_name TEXT,
        last_prize TEXT NOT NULL DEFAULT '',
        last_prize_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`ALTER TABLE club_members ADD COLUMN IF NOT EXISTS last_prize TEXT NOT NULL DEFAULT ''`;
    await sql`ALTER TABLE club_members ADD COLUMN IF NOT EXISTS last_prize_at TIMESTAMPTZ`;
    await sql`ALTER TABLE club_members ADD COLUMN IF NOT EXISTS referral_rewarded BOOLEAN NOT NULL DEFAULT FALSE`;
    await sql`
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        order_code TEXT UNIQUE NOT NULL,
        customer_name TEXT NOT NULL,
        customer_phone TEXT DEFAULT '',
        delivery_type TEXT NOT NULL DEFAULT 'delivery',
        table_number TEXT DEFAULT '',
        address TEXT DEFAULT '',
        reference TEXT DEFAULT '',
        gps_url TEXT DEFAULT '',
        payment_method TEXT NOT NULL DEFAULT 'Yape',
        items_json TEXT NOT NULL,
        subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,
        discount NUMERIC(10,2) NOT NULL DEFAULT 0,
        total NUMERIC(10,2) NOT NULL DEFAULT 0,
        coupon_code TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'recibido',
        stamped BOOLEAN NOT NULL DEFAULT FALSE,
        stock_deducted BOOLEAN NOT NULL DEFAULT FALSE,
        scheduled_slot TEXT DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS stock_deducted BOOLEAN NOT NULL DEFAULT FALSE`;
    await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS scheduled_slot TEXT DEFAULT ''`;
    await sql`
      CREATE TABLE IF NOT EXISTS store_settings (
        id INTEGER PRIMARY KEY DEFAULT 1,
        is_closed_manual BOOLEAN NOT NULL DEFAULT FALSE,
        closed_message TEXT NOT NULL DEFAULT 'Volvemos pronto con pescado fresco del día.',
        sold_out_ids TEXT NOT NULL DEFAULT '[]',
        promo_banner_active BOOLEAN NOT NULL DEFAULT FALSE,
        promo_banner_text TEXT NOT NULL DEFAULT '',
        promo_ends_at TEXT NOT NULL DEFAULT '',
        price_overrides TEXT NOT NULL DEFAULT '{}',
        image_overrides TEXT NOT NULL DEFAULT '{}',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS price_overrides TEXT NOT NULL DEFAULT '{}'
    `;
    await sql`
      ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS image_overrides TEXT NOT NULL DEFAULT '{}'
    `;
    await sql`
      ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS promo_ends_at TEXT NOT NULL DEFAULT ''
    `;
    await sql`
      ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS stock_counts TEXT NOT NULL DEFAULT '{}'
    `;
    await sql`
      ALTER TABLE store_settings ADD COLUMN IF NOT EXISTS custom_items TEXT NOT NULL DEFAULT '[]'
    `;
    await sql`
      INSERT INTO store_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING
    `;
    await sql`
      CREATE TABLE IF NOT EXISTS coupons (
        id SERIAL PRIMARY KEY,
        code TEXT UNIQUE NOT NULL,
        discount_amount NUMERIC(10,2) NOT NULL DEFAULT 5,
        min_order NUMERIC(10,2) NOT NULL DEFAULT 0,
        max_uses INTEGER NOT NULL DEFAULT 50,
        used_count INTEGER NOT NULL DEFAULT 0,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await sql`
      INSERT INTO coupons (code, discount_amount, min_order, max_uses, active)
      VALUES
        ('AUTO-S50', 4, 50, 100, TRUE),
        ('AUTO-S100', 10, 100, 100, TRUE),
        ('AUTO-S200', 20, 200, 100, TRUE),
        ('AUTO-S500', 50, 500, 100, TRUE)
      ON CONFLICT (code) DO NOTHING
    `;
    tablesReady = true;
  }
  return sql;
}

export async function ensureClubTable() {
  return ensureAllTables();
}

export function genVipCode(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  let h = 5381;
  for (let i = 0; i < digits.length; i++) h = ((h << 5) + h) + digits.charCodeAt(i);
  return String(Math.abs(h) % 9000 + 1000);
}
