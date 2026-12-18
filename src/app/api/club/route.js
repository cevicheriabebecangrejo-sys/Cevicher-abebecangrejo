import { NextResponse } from 'next/server';
import { ensureClubTable } from '../../../lib/db';

function genCode(phone) {
  const digits = String(phone).replace(/\D/g, '');
  let h = 5381;
  for (let i = 0; i < digits.length; i++) h = ((h << 5) + h) + digits.charCodeAt(i);
  return String(Math.abs(h) % 9000 + 1000);
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = (searchParams.get('phone') || '').replace(/\D/g, '');
    if (phone.length < 9) {
      return NextResponse.json({ error: 'Celular inválido.' }, { status: 400 });
    }
    const sql = await ensureClubTable();
    const rows = await sql`SELECT * FROM club_members WHERE phone = ${phone} LIMIT 1`;
    if (!rows.length) {
      return NextResponse.json({ member: null }, { status: 200 });
    }
    return NextResponse.json({ member: rows[0] }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Error consultando Neon' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body?.name || '').trim().slice(0, 60);
    const phone = String(body?.phone || '').replace(/\D/g, '').slice(0, 15);
    const invitedBy = String(body?.invitedBy || '').replace(/\D/g, '').slice(0, 4) || null;
    const invitedByName = String(body?.invitedByName || '').trim().slice(0, 40) || null;

    if (name.length < 2 || phone.length < 9) {
      return NextResponse.json({ error: 'Ingresa tu nombre y celular (9 dígitos).' }, { status: 400 });
    }

    const sql = await ensureClubTable();
    const existing = await sql`SELECT * FROM club_members WHERE phone = ${phone} LIMIT 1`;
    if (existing.length) {
      return NextResponse.json({ member: existing[0], existing: true }, { status: 200 });
    }

    const code = genCode(phone);
    const inserted = await sql`
      INSERT INTO club_members (phone, name, code, stamps, invited_by, invited_by_name)
      VALUES (${phone}, ${name}, ${code}, 1, ${invitedBy}, ${invitedByName})
      RETURNING *
    `;
    return NextResponse.json({ member: inserted[0], existing: false }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Error guardando en Neon' }, { status: 500 });
  }
}
