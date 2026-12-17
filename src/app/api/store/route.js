import { NextResponse } from 'next/server';
import { ensureAllTables, verifyOwnerPin } from '../../../lib/db';

export const dynamic = 'force-dynamic';

const DEFAULT_SETTINGS = {
  isClosedManual: false,
  closedMessage: 'Volvemos pronto con pescado fresco del día.',
  soldOutIds: [],
  promoBannerActive: false,
  promoBannerText: '',
};

function serializeRow(row) {
  if (!row) return DEFAULT_SETTINGS;
  let soldOutIds = [];
  try { soldOutIds = JSON.parse(row.sold_out_ids || '[]'); } catch { soldOutIds = []; }
  return {
    isClosedManual: Boolean(row.is_closed_manual),
    closedMessage: row.closed_message || DEFAULT_SETTINGS.closedMessage,
    soldOutIds: Array.isArray(soldOutIds) ? soldOutIds : [],
    promoBannerActive: Boolean(row.promo_banner_active),
    promoBannerText: row.promo_banner_text || '',
  };
}

export async function GET() {
  try {
    const sql = await ensureAllTables();
    const rows = await sql`SELECT * FROM store_settings WHERE id = 1 LIMIT 1`;
    return NextResponse.json({ settings: serializeRow(rows[0]) });
  } catch {
    return NextResponse.json({ settings: DEFAULT_SETTINGS });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    if (!verifyOwnerPin(body?.pin)) {
      return NextResponse.json({ error: 'PIN incorrecto.' }, { status: 401 });
    }
    const sql = await ensureAllTables();
    const isClosedManual = Boolean(body.isClosedManual);
    const closedMessage = String(body.closedMessage || DEFAULT_SETTINGS.closedMessage).slice(0, 200);
    const soldOutIds = Array.isArray(body.soldOutIds) ? body.soldOutIds.map(String) : [];
    const promoBannerActive = Boolean(body.promoBannerActive);
    const promoBannerText = String(body.promoBannerText || '').slice(0, 180);

    const rows = await sql`
      UPDATE store_settings
      SET is_closed_manual = ${isClosedManual},
          closed_message = ${closedMessage},
          sold_out_ids = ${JSON.stringify(soldOutIds)},
          promo_banner_active = ${promoBannerActive},
          promo_banner_text = ${promoBannerText},
          updated_at = NOW()
      WHERE id = 1
      RETURNING *
    `;
    return NextResponse.json({ settings: serializeRow(rows[0]) });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Error guardando configuración.' }, { status: 500 });
  }
}
