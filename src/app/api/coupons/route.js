import { NextResponse } from 'next/server';
import { ensureAllTables, verifyOwnerPin, checkPinRateLimit, recordPinFailure, clearPinFailures } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const code = (searchParams.get('code') || '').trim().toUpperCase();
    const autoFlag = searchParams.get('auto') || '';
    const subtotal = Number(searchParams.get('subtotal') || 0);
    const pin = searchParams.get('pin') || '';
    const sql = await ensureAllTables();

    if (autoFlag === '1' || autoFlag === 'true') {
      const autoRows = await sql`
        SELECT code, discount_amount, min_order, max_uses, used_count, active
        FROM coupons
        WHERE code LIKE 'AUTO-%'
        ORDER BY min_order ASC
      `;
      return NextResponse.json({
        tiers: autoRows.map((c) => {
          const maxUses = Number(c.max_uses || 0);
          const usedCount = Number(c.used_count || 0);
          return {
            code: c.code,
            discount: Number(c.discount_amount || 0),
            min: Number(c.min_order || 0),
            label: `Pedido S/ ${Math.round(Number(c.min_order || 0))}+`,
            maxUses,
            usedCount,
            remaining: Math.max(0, maxUses - usedCount),
            active: Boolean(c.active),
          };
        }),
      });
    }

    if (code) {
      const rows = await sql`
        SELECT * FROM coupons WHERE UPPER(code) = ${code} LIMIT 1
      `;
      if (!rows.length || !rows[0].active) {
        return NextResponse.json({ valid: false, message: 'Cupón no válido o vencido.' });
      }
      const c = rows[0];
      if (Number(c.used_count) >= Number(c.max_uses)) {
        return NextResponse.json({ valid: false, message: 'Este cupón ya alcanzó su límite de usos.' });
      }
      if (subtotal < Number(c.min_order || 0)) {
        return NextResponse.json({
          valid: false,
          message: `Requiere un pedido mínimo de S/ ${Number(c.min_order).toFixed(2)}.`,
        });
      }
      return NextResponse.json({
        valid: true,
        code: c.code,
        discountAmount: Number(c.discount_amount),
        minOrder: Number(c.min_order),
        message: `¡Cupón ${c.code} aplicado! -S/ ${Number(c.discount_amount).toFixed(2)}`,
      });
    }

    const rl = checkPinRateLimit(req);
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Demasiados intentos fallidos. Espera unos minutos.' }, { status: 429 });
    }
    if (!verifyOwnerPin(pin)) {
      recordPinFailure(req);
      return NextResponse.json({ error: 'PIN incorrecto.' }, { status: 401 });
    }
    clearPinFailures(req);
    const coupons = await sql`SELECT * FROM coupons ORDER BY created_at DESC`;
    return NextResponse.json({
      coupons: coupons.map((c) => ({
        id: c.id,
        code: c.code,
        discountAmount: Number(c.discount_amount),
        minOrder: Number(c.min_order),
        maxUses: Number(c.max_uses),
        usedCount: Number(c.used_count),
        active: Boolean(c.active),
      })),
    });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Error consultando cupones.' }, { status: 500 });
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
    const action = body.action || 'create';

    if (action === 'toggle') {
      await sql`UPDATE coupons SET active = NOT active WHERE id = ${Number(body.id)}`;
    } else if (action === 'add_uses') {
      const addCount = Math.max(1, Math.min(1000, Number(body.addUses || 100)));
      await sql`UPDATE coupons SET max_uses = max_uses + ${addCount}, active = TRUE WHERE id = ${Number(body.id)}`;
    } else if (action === 'delete') {
      await sql`DELETE FROM coupons WHERE id = ${Number(body.id)}`;
    } else {
      const code = String(body.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24);
      const discountAmount = Math.max(1, Number(body.discountAmount || 5));
      const minOrder = Math.max(0, Number(body.minOrder || 0));
      const maxUses = Math.max(1, Number(body.maxUses || 30));
      if (code.length < 3) {
        return NextResponse.json({ error: 'El código debe tener al menos 3 letras o números.' }, { status: 400 });
      }
      await sql`
        INSERT INTO coupons (code, discount_amount, min_order, max_uses, active)
        VALUES (${code}, ${discountAmount}, ${minOrder}, ${maxUses}, TRUE)
        ON CONFLICT (code) DO UPDATE
        SET discount_amount = ${discountAmount}, min_order = ${minOrder}, max_uses = ${maxUses}, active = TRUE
      `;
    }

    const coupons = await sql`SELECT * FROM coupons ORDER BY created_at DESC`;
    return NextResponse.json({
      coupons: coupons.map((c) => ({
        id: c.id,
        code: c.code,
        discountAmount: Number(c.discount_amount),
        minOrder: Number(c.min_order),
        maxUses: Number(c.max_uses),
        usedCount: Number(c.used_count),
        active: Boolean(c.active),
      })),
    });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Error gestionando cupón.' }, { status: 500 });
  }
}
