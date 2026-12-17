import { neon } from '@neondatabase/serverless';

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('Falta configurar DATABASE_URL en las variables de entorno.');
  }
  return neon(url);
}

export function verifyOwnerPin(pin) {
  const expected = process.env.OWNER_PIN || '7667';
  return String(pin || '').trim() === String(expected).trim();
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
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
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
    tablesReady = true;
  }
  return sql;
}

export async function ensureClubTable() {
  return ensureAllTables();
}
