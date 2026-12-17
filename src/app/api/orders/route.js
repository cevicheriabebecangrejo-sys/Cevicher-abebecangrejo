import { NextResponse } from 'next/server';
import { ensureAllTables, verifyOwnerPin } from '../../../lib/db';

export const dynamic = 'force-dynamic';

function makeOrderCode() {
  const num = Math.floor(100 + Math.random() * 900);
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const suf = letters[Math.floor(Math.random() * letters.length)];
  return `BC-${num}${suf}`;
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const code = (searchParams.get('code') || '').trim().toUpperCase();
    const pin = searchParams.get('pin') || '';
    const sql = await ensureAllTables();

    // Public single-order tracking by code
    if (code) {
      const rows = await sql`
        SELECT order_code, customer_name, delivery_type, table_number, payment_method, items_json, subtotal, discount, total, coupon_code, status, created_at, updated_at
        FROM orders
        WHERE UPPER(order_code) = ${code}
        LIMIT 1
      `;
      if (!rows.length) {
        return NextResponse.json({ error: 'No encontramos un pedido con ese código.' }, { status: 404 });
      }
      const r = rows[0];
      let items = [];
      try { items = JSON.parse(r.items_json || '[]'); } catch {}
      return NextResponse.json({
        order: {
          orderCode: r.order_code,
          customerName: r.customer_name,
          deliveryType: r.delivery_type,
          tableNumber: r.table_number || '',
          paymentMethod: r.payment_method,
          items,
          subtotal: Number(r.subtotal),
          discount: Number(r.discount),
          total: Number(r.total),
          couponCode: r.coupon_code || '',
          status: r.status,
          createdAt: r.created_at,
          updatedAt: r.updated_at,
        },
      });
    }

    // Owner dashboard orders + daily sales summary
    if (!verifyOwnerPin(pin)) {
      return NextResponse.json({ error: 'PIN incorrecto.' }, { status: 401 });
    }

    const orders = await sql`
      SELECT * FROM orders
      ORDER BY created_at DESC
      LIMIT 60
    `;

    // Lima timezone (UTC-5) start of today
    const nowLima = new Date(Date.now() - 5 * 60 * 60 * 1000);
    const todayStr = nowLima.toISOString().slice(0, 10);

    let todaySales = 0;
    let todayCount = 0;
    const byPayment = {};
    const dishCounts = {};

    const formatted = orders.map((r) => {
      let items = [];
      try { items = JSON.parse(r.items_json || '[]'); } catch {}
      const createdLima = new Date(new Date(r.created_at).getTime() - 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
      if (createdLima === todayStr && r.status !== 'cancelado') {
        todaySales += Number(r.total || 0);
        todayCount += 1;
        const pm = r.payment_method || 'Otro';
        byPayment[pm] = (byPayment[pm] || 0) + Number(r.total || 0);
        items.forEach((it) => {
          dishCounts[it.name] = (dishCounts[it.name] || 0) + Number(it.qty || 1);
        });
      }
      return {
        id: r.id,
        orderCode: r.order_code,
        customerName: r.customer_name,
        customerPhone: r.customer_phone || '',
        deliveryType: r.delivery_type,
        tableNumber: r.table_number || '',
        address: r.address || '',
        reference: r.reference || '',
        gpsUrl: r.gps_url || '',
        paymentMethod: r.payment_method,
        items,
        subtotal: Number(r.subtotal),
        discount: Number(r.discount),
        total: Number(r.total),
        couponCode: r.coupon_code || '',
        notes: r.notes || '',
        status: r.status,
        stamped: Boolean(r.stamped),
        createdAt: r.created_at,
      };
    });

    const topDishes = Object.entries(dishCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, qty]) => ({ name, qty }));

    // Aggregate Top 10 Customers across all valid orders in Neon
    let topCustomers = [];
    try {
      const tcRows = await sql`
        SELECT
          MAX(customer_name) AS name,
          customer_phone AS phone,
          COUNT(*)::int AS orders_count,
          COALESCE(SUM(total), 0)::numeric(10,2) AS total_spent
        FROM orders
        WHERE status != 'cancelado'
        GROUP BY COALESCE(NULLIF(customer_phone, ''), LOWER(customer_name)), customer_phone
        ORDER BY total_spent DESC
        LIMIT 10
      `;
      topCustomers = tcRows.map((c) => ({
        name: c.name || 'Cliente',
        phone: c.phone || '',
        ordersCount: Number(c.orders_count || 0),
        totalSpent: Number(c.total_spent || 0),
      }));
    } catch {}

    return NextResponse.json({
      orders: formatted,
      summary: {
        todayStr,
        todaySales,
        todayCount,
        byPayment,
        topDishes,
        topCustomers,
      },
    });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Error consultando pedidos.' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const customerName = String(body?.customerName || '').trim().slice(0, 100);
    const items = Array.isArray(body?.items) ? body.items : [];
    if (!customerName || !items.length) {
      return NextResponse.json({ error: 'Datos del pedido incompletos.' }, { status: 400 });
    }

    const sql = await ensureAllTables();
    const orderCode = makeOrderCode();
    const subtotal = Number(body.subtotal || 0);
    const couponCode = String(body.couponCode || '').trim().toUpperCase();
    let discount = 0;

    if (couponCode) {
      const cpRows = await sql`
        SELECT * FROM coupons
        WHERE UPPER(code) = ${couponCode} AND active = TRUE AND used_count < max_uses
        LIMIT 1
      `;
      if (cpRows.length && subtotal >= Number(cpRows[0].min_order || 0)) {
        discount = Math.min(subtotal, Number(cpRows[0].discount_amount || 0));
        await sql`UPDATE coupons SET used_count = used_count + 1 WHERE id = ${cpRows[0].id}`;
      }
    }

    const total = Math.max(0, subtotal - discount);
    const cleanPhone = String(body.customerPhone || '').replace(/\D/g, '').slice(0, 15);
    const deliveryType = ['delivery', 'pickup', 'mesa'].includes(body.deliveryType) ? body.deliveryType : 'delivery';

    await sql`
      INSERT INTO orders (
        order_code, customer_name, customer_phone, delivery_type, table_number,
        address, reference, gps_url, payment_method, items_json,
        subtotal, discount, total, coupon_code, notes, status
      ) VALUES (
        ${orderCode},
        ${customerName},
        ${cleanPhone},
        ${deliveryType},
        ${String(body.tableNumber || '').slice(0, 20)},
        ${String(body.address || '').slice(0, 200)},
        ${String(body.reference || '').slice(0, 200)},
        ${String(body.gpsUrl || '').slice(0, 250)},
        ${String(body.paymentMethod || 'Yape').slice(0, 40)},
        ${JSON.stringify(items)},
        ${subtotal},
        ${discount},
        ${total},
        ${couponCode},
        ${String(body.notes || '').slice(0, 300)},
        'recibido'
      )
    `;

    return NextResponse.json({ orderCode, status: 'recibido', discount, total });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'No se pudo registrar el pedido.' }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const body = await req.json();
    if (!verifyOwnerPin(body?.pin)) {
      return NextResponse.json({ error: 'PIN incorrecto.' }, { status: 401 });
    }
    const sql = await ensureAllTables();
    const orderCode = String(body.orderCode || '').trim().toUpperCase();
    if (!orderCode) {
      return NextResponse.json({ error: 'Falta el código de pedido.' }, { status: 400 });
    }

    if (body.action === 'stamp') {
      const rows = await sql`SELECT * FROM orders WHERE UPPER(order_code) = ${orderCode} LIMIT 1`;
      if (!rows.length) return NextResponse.json({ error: 'Pedido no encontrado.' }, { status: 404 });
      const ord = rows[0];
      if (!ord.stamped) {
        await sql`UPDATE orders SET stamped = TRUE, updated_at = NOW() WHERE id = ${ord.id}`;
        const cleanPhone = String(body.phone || ord.customer_phone || '').replace(/\D/g, '');
        if (cleanPhone.length >= 9) {
          const code = cleanPhone.slice(-4);
          await sql`
            INSERT INTO club_members (phone, name, code, stamps)
            VALUES (${cleanPhone}, ${ord.customer_name}, ${code}, 1)
            ON CONFLICT (phone) DO UPDATE
            SET stamps = LEAST(6, club_members.stamps + 1), updated_at = NOW()
          `;
        }
      }
      return NextResponse.json({ ok: true, stamped: true });
    }

    const allowed = ['recibido', 'preparando', 'en_camino', 'entregado', 'cancelado'];
    const nextStatus = allowed.includes(body.status) ? body.status : null;
    if (!nextStatus) {
      return NextResponse.json({ error: 'Estado no válido.' }, { status: 400 });
    }

    await sql`
      UPDATE orders
      SET status = ${nextStatus}, updated_at = NOW()
      WHERE UPPER(order_code) = ${orderCode}
    `;
    return NextResponse.json({ ok: true, status: nextStatus });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Error actualizando pedido.' }, { status: 500 });
  }
}
