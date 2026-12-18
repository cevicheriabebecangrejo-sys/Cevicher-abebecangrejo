import { NextResponse } from 'next/server';
import { ensureAllTables } from '../../../../lib/db';

export const dynamic = 'force-dynamic';

// 13-slice weighted VIP Prize Wheel (total weight = 1000 for 0.1% precision)
// High-margin favorites & retention prizes = 84%, 2x "Gira otra vez" suspense = 10%, grand/special prizes = 6%.
export const WHEEL_SLICES = [
  { id: 'ceviche-pota', label: 'Ceviche de Pota GRATIS', shortLabel: 'Cev. Pota', color: '#E65127', textColor: '#FFFFFF', weight: 180, retry: false },
  { id: 's15', label: 'S/ 15 de descuento', shortLabel: 'S/ 15 Dscto', color: '#059669', textColor: '#D1FAE5', weight: 160, retry: false },
  { id: 'chicha-1l', label: 'Jarra 1L Chicha + Cancha GRATIS', shortLabel: 'Chicha 1L', color: '#9333EA', textColor: '#F3E8FF', weight: 180, retry: false },
  { id: 'leche', label: 'Leche de Tigre GRATIS', shortLabel: 'Leche Tigre', color: '#0284C7', textColor: '#FFFFFF', weight: 140, retry: false },
  { id: 's30', label: 'Cupón S/ 30 en consumo', shortLabel: 'Cupón S/ 30', color: '#DB2777', textColor: '#FCE7F3', weight: 12, retry: false },
  { id: 'retry-1', label: '¡Casi! Gira otra vez', shortLabel: 'Otra vez', color: '#475569', textColor: '#FFFFFF', weight: 50, retry: true },
  { id: 'ceviche-pescado', label: 'Ceviche de Pescado GRATIS', shortLabel: 'Cev. Pescado', color: '#DC2626', textColor: '#FFFFFF', weight: 80, retry: false },
  { id: 'combo-delivery-chicha', label: 'Delivery GRATIS 1 Mes + Chicha en cada pedido', shortLabel: 'Delivery 1 Mes', color: '#0D9488', textColor: '#CCFBF1', weight: 20, retry: false },
  { id: 'chicharron-pota', label: 'Chicharrón de Pota GRATIS', shortLabel: 'Chicharrón', color: '#D97706', textColor: '#FEF3C7', weight: 100, retry: false },
  { id: 's50', label: 'S/ 50 en consumo', shortLabel: 'S/ 50', color: '#C2410C', textColor: '#FEF3C7', weight: 6, retry: false },
  { id: 'duo', label: 'Dúo con Pota + Chicha', shortLabel: 'Dúo + Chicha', color: '#16A34A', textColor: '#FFFFFF', weight: 20, retry: false },
  { id: 'retry-2', label: '¡Casi! Gira otra vez', shortLabel: 'Otra vez', color: '#475569', textColor: '#FFFFFF', weight: 50, retry: true },
  { id: 's100', label: 'S/ 100 en consumo', shortLabel: 'S/ 100', color: '#1D4ED8', textColor: '#FEF08A', weight: 2, retry: false },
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
    const code = String(body?.code || '').replace(/\D/g, '').slice(0, 6);
    if (phone.length < 9) {
      return NextResponse.json({ error: 'Celular inválido.' }, { status: 400 });
    }

    const sql = await ensureAllTables();
    const rows = await sql`SELECT * FROM club_members WHERE phone = ${phone} LIMIT 1`;
    if (!rows.length) {
      return NextResponse.json({ error: 'No encontramos tu tarjeta del Club VIP.' }, { status: 404 });
    }

    const member = rows[0];
    if (!code || String(member.code || '').trim() !== code) {
      return NextResponse.json({ error: 'Código VIP inválido para girar esta tarjeta.' }, { status: 403 });
    }
    if (Number(member.stamps || 0) < 7) {
      return NextResponse.json({ error: 'Necesitas 7 sellos completos para girar la Ruleta VIP (¡el 1.° va gratis al activar!).' }, { status: 400 });
    }

    const { slice, index } = pickWeightedSlice();

    if (slice.retry) {
      return NextResponse.json({
        prize: slice,
        sliceIndex: index,
        retry: true,
        member,
      });
    }

    // Atomic deduction prevents concurrent double-spin exploits
    const updated = await sql`
      UPDATE club_members
      SET stamps = stamps - 7,
          redeemed_count = redeemed_count + 1,
          last_prize = ${slice.label},
          last_prize_at = NOW(),
          updated_at = NOW()
      WHERE phone = ${phone} AND code = ${code} AND stamps >= 7
      RETURNING *
    `;
    if (!updated.length) {
      return NextResponse.json({ error: 'Tus sellos ya fueron canjeados en otro giro.' }, { status: 409 });
    }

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
