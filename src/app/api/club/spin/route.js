import { NextResponse } from 'next/server';
import { ensureAllTables } from '../../../../lib/db';

export const dynamic = 'force-dynamic';

// 8-slice weighted VIP Prize Wheel (total weight = 1000 for crisp 0.1% precision)
// Every slice has a real, verifiable non-zero chance; smaller prizes hit most often.
export const WHEEL_SLICES = [
  { id: 'ceviche', label: 'Ceviche de Pescado', shortLabel: 'Ceviche Pescado', color: '#E65127', textColor: '#FFFFFF', weight: 340, retry: false },
  { id: 's10', label: 'S/ 10 de descuento', shortLabel: 'S/ 10 Dscto', color: '#0A2239', textColor: '#FCD34D', weight: 340, retry: false },
  { id: 'retry', label: '¡Casi! Gira otra vez', shortLabel: 'Inténtalo otra vez', color: '#64748B', textColor: '#FFFFFF', weight: 120, retry: true },
  { id: 'duo', label: 'Dúo con Pota + Chicha', shortLabel: 'Dúo + Chicha', color: '#16A34A', textColor: '#FFFFFF', weight: 110, retry: false },
  { id: 'leche', label: 'Leche de Tigre GRATIS', shortLabel: 'Leche de Tigre', color: '#0284C7', textColor: '#FFFFFF', weight: 50, retry: false },
  { id: 'trio', label: 'Trío con Pota + Chicha', shortLabel: 'Trío + Chicha', color: '#9333EA', textColor: '#FFFFFF', weight: 25, retry: false },
  { id: 'ronda', label: 'Ronda Marina Familiar', shortLabel: 'Ronda Marina', color: '#D97706', textColor: '#FFFFFF', weight: 10, retry: false },
  { id: 's100', label: 'S/ 100 en consumo', shortLabel: 'S/ 100 Premio', color: '#F59E0B', textColor: '#06182B', weight: 5, retry: false },
];

function pickWeightedSlice() {
  const total = WHEEL_SLICES.reduce((acc, s) => acc + s.weight, 0);
  let r = Math.random() * total;
  for (let i = 0; i < WHEEL_SLICES.length; i++) {
    r -= WHEEL_SLICES[i].weight;
    if (r <= 0) return { slice: WHEEL_SLICES[i], index: i };
  }
  return { slice: WHEEL_SLICES[0], index: 0 };
}

export async function POST(req) {
  try {
    const body = await req.json();
    const phone = String(body?.phone || '').replace(/\D/g, '');
    if (phone.length < 9) {
      return NextResponse.json({ error: 'Celular inválido.' }, { status: 400 });
    }

    const sql = await ensureAllTables();
    const rows = await sql`SELECT * FROM club_members WHERE phone = ${phone} LIMIT 1`;
    if (!rows.length) {
      return NextResponse.json({ error: 'No encontramos tu tarjeta del Club VIP.' }, { status: 404 });
    }

    const member = rows[0];
    if (Number(member.stamps || 0) < 6) {
      return NextResponse.json({ error: 'Necesitas 6 sellos completos para girar la Ruleta VIP.' }, { status: 400 });
    }

    const { slice, index } = pickWeightedSlice();

    // If "Inténtalo otra vez", keep their 6 stamps so they get the excitement of spinning again!
    if (slice.retry) {
      return NextResponse.json({
        prize: slice,
        sliceIndex: index,
        retry: true,
        member,
      });
    }

    const updated = await sql`
      UPDATE club_members
      SET stamps = GREATEST(0, stamps - 6),
          redeemed_count = redeemed_count + 1,
          last_prize = ${slice.label},
          last_prize_at = NOW(),
          updated_at = NOW()
      WHERE phone = ${phone}
      RETURNING *
    `;

    return NextResponse.json({
      prize: slice,
      sliceIndex: index,
      retry: false,
      member: updated[0],
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'No se pudo girar la ruleta.' }, { status: 500 });
  }
}
