import { NextResponse } from 'next/server';
import { ensureClubTable, ensureAllTables, verifyOwnerPin, verifyMasterPassword, checkPinRateLimit, recordPinFailure, clearPinFailures, cleanText } from '../../../lib/db';

const MAX_STAMPS = 7;

function genCode(phone) {
  const digits = String(phone).replace(/\D/g, '');
  let h = 5381;
  for (let i = 0; i < digits.length; i++) h = ((h << 5) + h) + digits.charCodeAt(i);
  return String(Math.abs(h) % 9000 + 1000);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const rl = checkPinRateLimit(request);
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Demasiados intentos fallidos. Espera unos minutos.' }, { status: 429 });
    }
    if (!verifyOwnerPin(body?.pin)) {
      recordPinFailure(request);
      return NextResponse.json({ error: 'Clave incorrecta.' }, { status: 401 });
    }
    clearPinFailures(request);

    const sql = await ensureClubTable();
    const action = body?.action || 'list';

    if (action === 'stamp') {
      const phone = String(body?.phone || '').replace(/\D/g, '');
      const rawDelta = Math.trunc(Number(body?.delta || 1));
      const delta = Math.max(-MAX_STAMPS, Math.min(MAX_STAMPS, Number.isFinite(rawDelta) ? rawDelta : 1));
      const isReferral = Boolean(body?.isReferral);
      if (phone.length < 9) return NextResponse.json({ error: 'Celular inválido.' }, { status: 400 });

      await sql`
        UPDATE club_members
        SET stamps = GREATEST(0, LEAST(${MAX_STAMPS}, stamps + ${delta})),
            referrals_count = referrals_count + ${isReferral ? 1 : 0},
            updated_at = NOW()
        WHERE phone = ${phone}
      `;
    } else if (action === 'redeem') {
      const phone = String(body?.phone || '').replace(/\D/g, '');
      if (phone.length < 9) return NextResponse.json({ error: 'Celular inválido.' }, { status: 400 });

      await sql`
        UPDATE club_members
        SET stamps = 0,
            redeemed_count = redeemed_count + 1,
            updated_at = NOW()
        WHERE phone = ${phone} AND stamps >= ${MAX_STAMPS}
      `;
    } else if (action === 'create') {
      const name = cleanText(body?.name, 60);
      const phone = String(body?.phone || '').replace(/\D/g, '').slice(0, 15);
      const initialStamps = Math.max(0, Math.min(MAX_STAMPS, Number(body?.stamps || 1)));
      if (name.length < 2 || phone.length < 9) {
        return NextResponse.json({ error: 'Nombre y celular (9 dígitos) requeridos.' }, { status: 400 });
      }
      const code = genCode(phone);
      await sql`
        INSERT INTO club_members (phone, name, code, stamps)
        VALUES (${phone}, ${name}, ${code}, ${initialStamps})
        ON CONFLICT (phone) DO UPDATE SET
          name = EXCLUDED.name,
          stamps = GREATEST(0, LEAST(${MAX_STAMPS}, club_members.stamps + ${initialStamps})),
          updated_at = NOW()
      `;
    } else if (action === 'verify_master') {
      if (!verifyMasterPassword(body?.masterPass)) {
        return NextResponse.json({ error: 'Contraseña maestra incorrecta.' }, { status: 403 });
      }
      return NextResponse.json({ ok: true, masterUnlocked: true }, { status: 200 });
    } else if (action === 'delete') {
      if (!verifyMasterPassword(body?.masterPass)) {
        return NextResponse.json({ error: 'Necesitas activar el Permiso Maestro arriba para borrar.' }, { status: 403 });
      }
      const phone = String(body?.phone || '').replace(/\D/g, '');
      if (phone.length < 9) return NextResponse.json({ error: 'Celular inválido.' }, { status: 400 });
      await sql`DELETE FROM club_members WHERE phone = ${phone}`;
    } else if (action === 'reset_tests') {
      if (!verifyMasterPassword(body?.masterPass)) {
        return NextResponse.json({ error: 'Necesitas activar el Permiso Maestro arriba para limpiar pruebas.' }, { status: 403 });
      }
      const fullSql = await ensureAllTables();
      const scope = String(body?.scope || 'both');
      if (scope === 'orders' || scope === 'both') {
        await fullSql`DELETE FROM orders`;
      }
      if (scope === 'club' || scope === 'both') {
        await fullSql`DELETE FROM club_members`;
      }
    }

    const members = await sql`SELECT * FROM club_members ORDER BY updated_at DESC LIMIT 200`;
    return NextResponse.json({ ok: true, members }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Error en servidor Neon' }, { status: 500 });
  }
}
