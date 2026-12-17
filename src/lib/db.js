import { neon } from '@neondatabase/serverless';

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('Falta configurar DATABASE_URL en las variables de entorno.');
  }
  return neon(url);
}

let tableReady = false;

export async function ensureClubTable() {
  const sql = getSql();
  if (!tableReady) {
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
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    tableReady = true;
  }
  return sql;
}
