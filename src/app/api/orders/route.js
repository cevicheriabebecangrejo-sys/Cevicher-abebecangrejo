import { NextResponse } from 'next/server';
import { ensureAllTables, verifyOwnerPin, verifyMasterPassword, checkPinRateLimit, recordPinFailure, clearPinFailures, cleanText, cleanGpsUrl, genVipCode } from '../../../lib/db';
import { ALL_CATALOG } from '../../../data/restaurant';
import { getAutoTierDiscount } from '../../../lib/tierDiscounts';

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
        SELECT order_code, customer_name, delivery_type, table_number, payment_method, items_json, subtotal, discount, total, coupon_code, status, scheduled_slot, created_at, updated_at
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
          scheduledSlot: r.scheduled_slot || '',
          createdAt: r.created_at,
          updatedAt: r.updated_at,
        },
      });
    }

    // Owner dashboard orders + daily sales summary
    const rl = checkPinRateLimit(req);
    if (!rl.allowed) {
      return NextResponse.json({ error: 'Demasiados intentos fallidos. Espera unos minutos.' }, { status: 429 });
    }
    if (!verifyOwnerPin(pin)) {
      recordPinFailure(req);
      return NextResponse.json({ error: 'PIN incorrecto.' }, { status: 401 });
    }
    clearPinFailures(req);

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
    let pendingSales = 0;
    let pendingCount = 0;
    const byPayment = {};
    const dishCounts = {};
    const confirmedStatuses = new Set(['preparando', 'en_camino', 'entregado']);

    const formatted = orders.map((r) => {
      let items = [];
      try { items = JSON.parse(r.items_json || '[]'); } catch {}
      const createdLima = new Date(new Date(r.created_at).getTime() - 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
      if (createdLima === todayStr && confirmedStatuses.has(r.status)) {
        todaySales += Number(r.total || 0);
        todayCount += 1;
        const pm = r.payment_method || 'Otro';
        byPayment[pm] = (byPayment[pm] || 0) + Number(r.total || 0);
        items.forEach((it) => {
          dishCounts[it.name] = (dishCounts[it.name] || 0) + Number(it.qty || 1);
        });
      } else if (createdLima === todayStr && r.status === 'recibido') {
        pendingSales += Number(r.total || 0);
        pendingCount += 1;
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
        scheduledSlot: r.scheduled_slot || '',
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
        WHERE status IN ('preparando', 'en_camino', 'entregado')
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
        pendingSales,
        pendingCount,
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
    const customerName = cleanText(body?.customerName, 100);
    const rawItems = Array.isArray(body?.items) ? body.items : [];
    if (!customerName || !rawItems.length || rawItems.length > 40) {
      return NextResponse.json({ error: 'Datos del pedido incompletos o inválidos.' }, { status: 400 });
    }

    const sql = await ensureAllTables();

    // Load live store settings (price overrides, sold out items & stock counts) from Neon
    let priceOverrides = {};
    let soldOutIds = [];
    let stockCounts = {};
    let customItems = [];
    try {
      const stRows = await sql`SELECT price_overrides, sold_out_ids, stock_counts, custom_items FROM store_settings WHERE id = 1 LIMIT 1`;
      if (stRows.length) {
        priceOverrides = JSON.parse(stRows[0].price_overrides || '{}') || {};
        soldOutIds = JSON.parse(stRows[0].sold_out_ids || '[]') || [];
        stockCounts = JSON.parse(stRows[0].stock_counts || '{}') || {};
        const parsedCustom = JSON.parse(stRows[0].custom_items || '[]');
        if (Array.isArray(parsedCustom)) customItems = parsedCustom;
      }
    } catch {}
    const fullCatalog = [...ALL_CATALOG, ...customItems];

    // Recompute every item's price & validate positive integer quantities + stock caps on the server
    const verifiedItems = [];
    const requestedByDish = {};
    let subtotal = 0;
    for (const raw of rawItems) {
      const dish = fullCatalog.find((d) => d.id === String(raw?.id || ''));
      if (!dish) {
        return NextResponse.json({ error: 'Uno de los platos del pedido no existe en la carta.' }, { status: 400 });
      }
      if (Array.isArray(soldOutIds) && soldOutIds.includes(dish.id)) {
        return NextResponse.json({ error: `${dish.name} está agotado en este momento.` }, { status: 400 });
      }
      const qty = Number(raw?.qty);
      if (!Number.isInteger(qty) || qty < 1 || qty > 30) {
        return NextResponse.json({ error: 'La cantidad de cada plato debe ser un número entero entre 1 y 30.' }, { status: 400 });
      }
      requestedByDish[dish.id] = (requestedByDish[dish.id] || 0) + qty;
      const maxStock = Number(stockCounts?.[dish.id]);
      if (Number.isFinite(maxStock) && maxStock > 0 && requestedByDish[dish.id] > maxStock) {
        return NextResponse.json({ error: `Solo quedan ${Math.trunc(maxStock)} porción(es) disponibles de ${dish.name} hoy.` }, { status: 400 });
      }

      const liveOv = Number(priceOverrides?.[dish.id]);
      const hasOverride = Number.isFinite(liveOv) && liveOv > 0;
      let unitPrice = dish.price;
      let variantLabel = null;
      let variantId = null;

      if (Array.isArray(dish.variants) && dish.variants.length) {
        const chosen =
          dish.variants.find((v) => v.id === raw?.variantId) ||
          dish.variants.find((v) => (v.cartLabel || v.label) === raw?.variantLabel) ||
          dish.variants[0];
        variantId = chosen.id;
        variantLabel = chosen.cartLabel || chosen.label;
        unitPrice = (hasOverride && Number(chosen.price) === Number(dish.price)) ? liveOv : chosen.price;
      } else {
        unitPrice = hasOverride ? liveOv : dish.price;
      }

      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        return NextResponse.json({ error: 'Error validando el precio del plato.' }, { status: 400 });
      }

      subtotal += unitPrice * qty;
      verifiedItems.push({
        id: dish.id,
        name: dish.name,
        variantId,
        variantLabel,
        spiceLabel: cleanText(raw?.spiceLabel, 40),
        customNote: cleanText(raw?.customNote, 120),
        price: unitPrice,
        qty,
      });
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const orderCode = makeOrderCode();
    const couponCode = cleanText(body.couponCode, 24).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    // Check live Neon stock for the highest eligible single-order AUTO-% tier
    const claimAutoTier = body.claimAutoTier !== false;
    const autoCandidates = claimAutoTier
      ? await sql`
          SELECT id, code, discount_amount
          FROM coupons
          WHERE code LIKE 'AUTO-%'
            AND active = TRUE
            AND used_count < max_uses
            AND ${subtotal} >= min_order
          ORDER BY discount_amount DESC
          LIMIT 1
        `
      : [];
    const bestAuto = autoCandidates.length ? autoCandidates[0] : null;
    const bestAutoDiscount = bestAuto ? Math.min(subtotal, Math.max(0, Number(bestAuto.discount_amount || 0))) : 0;

    let discount = 0;
    let appliedCode = '';

    // Non-cumulative: if a manual coupon beats or matches the auto tier, claim manual coupon; otherwise deduct 1 cupo from bestAuto
    if (couponCode) {
      const claimed = await sql`
        UPDATE coupons
        SET used_count = used_count + 1
        WHERE UPPER(code) = ${couponCode}
          AND active = TRUE
          AND used_count < max_uses
          AND ${subtotal} >= min_order
          AND discount_amount >= ${bestAutoDiscount}
        RETURNING code, discount_amount
      `;
      if (claimed.length) {
        discount = Math.min(subtotal, Math.max(0, Number(claimed[0].discount_amount || 0)));
        appliedCode = claimed[0].code;
      }
    }

    if (!appliedCode && bestAuto) {
      const claimedAuto = await sql`
        UPDATE coupons
        SET used_count = used_count + 1
        WHERE id = ${bestAuto.id}
          AND active = TRUE
          AND used_count < max_uses
        RETURNING code, discount_amount
      `;
      if (claimedAuto.length) {
        discount = Math.min(subtotal, Math.max(0, Number(claimedAuto[0].discount_amount || 0)));
        appliedCode = claimedAuto[0].code;
      }
    }

    const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
    const cleanPhone = String(body.customerPhone || '').replace(/\D/g, '').slice(0, 15);
    const deliveryType = ['delivery', 'pickup', 'mesa'].includes(body.deliveryType) ? body.deliveryType : 'delivery';
    const allowedPayments = ['Yape', 'Plin', 'Efectivo', 'Transferencia', 'Yape / Plin', 'Tarjeta'];
    const rawPay = cleanText(body.paymentMethod, 40);
    const paymentMethod = allowedPayments.includes(rawPay) ? rawPay : 'Yape';

    await sql`
      INSERT INTO orders (
        order_code, customer_name, customer_phone, delivery_type, table_number,
        address, reference, gps_url, payment_method, items_json,
        subtotal, discount, total, coupon_code, notes, scheduled_slot, status
      ) VALUES (
        ${orderCode},
        ${customerName},
        ${cleanPhone},
        ${deliveryType},
        ${cleanText(body.tableNumber, 20)},
        ${cleanText(body.address, 200)},
        ${cleanText(body.reference, 200)},
        ${cleanGpsUrl(body.gpsUrl)},
        ${paymentMethod},
        ${JSON.stringify(verifiedItems)},
        ${subtotal},
        ${discount},
        ${total},
        ${appliedCode},
        ${cleanText(body.notes, 300)},
        ${cleanText(body.scheduledSlot, 60)},
        'recibido'
      )
    `;

    return NextResponse.json({ orderCode, status: 'recibido', subtotal, discount, total });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'No se pudo registrar el pedido.' }, { status: 500 });
  }
}

export async function PATCH(req) {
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
          const code = genVipCode(cleanPhone);
          const stampBonus = Number(ord.total || 0) >= 50 ? 2 : 1;
          const initialStamps = Math.min(7, 1 + stampBonus);
          await sql`
            INSERT INTO club_members (phone, name, code, stamps)
            VALUES (${cleanPhone}, ${ord.customer_name}, ${code}, ${initialStamps})
            ON CONFLICT (phone) DO UPDATE
            SET stamps = LEAST(7, club_members.stamps + ${stampBonus}), updated_at = NOW()
          `;
          // Auto-reward referrer (+2 stamps) once on referred friend's first stamped purchase
          const refClaim = await sql`
            UPDATE club_members
            SET referral_rewarded = TRUE, updated_at = NOW()
            WHERE phone = ${cleanPhone}
              AND invited_by IS NOT NULL
              AND invited_by != ''
              AND referral_rewarded = FALSE
            RETURNING invited_by
          `;
          if (refClaim.length && refClaim[0].invited_by) {
            await sql`
              UPDATE club_members
              SET stamps = LEAST(7, stamps + 2),
                  referrals_count = referrals_count + 1,
                  updated_at = NOW()
              WHERE code = ${refClaim[0].invited_by} AND phone != ${cleanPhone}
            `;
          }
        }
      }
      return NextResponse.json({ ok: true, stamped: true });
    }

    const allowed = ['recibido', 'preparando', 'en_camino', 'entregado', 'cancelado'];
    const nextStatus = allowed.includes(body.status) ? body.status : null;
    if (!nextStatus) {
      return NextResponse.json({ error: 'Estado no válido.' }, { status: 400 });
    }

    const prevRows = await sql`
      SELECT id, status, items_json, stock_deducted, coupon_code
      FROM orders
      WHERE UPPER(order_code) = ${orderCode}
      LIMIT 1
    `;
    const prevOrder = prevRows[0] || null;

    const updatedRows = await sql`
      UPDATE orders
      SET status = ${nextStatus}, updated_at = NOW()
      WHERE UPPER(order_code) = ${orderCode}
      RETURNING id, items_json, stock_deducted, coupon_code
    `;

    let stockUpdated = false;
    if (updatedRows.length && !updatedRows[0].stock_deducted && ['preparando', 'en_camino', 'entregado'].includes(nextStatus)) {
      const claimedStock = await sql`
        UPDATE orders
        SET stock_deducted = TRUE
        WHERE id = ${updatedRows[0].id} AND stock_deducted = FALSE
        RETURNING id
      `;
      if (claimedStock.length) {
        try {
          const stRows = await sql`SELECT stock_counts, sold_out_ids FROM store_settings WHERE id = 1 LIMIT 1`;
          if (stRows.length) {
            const stockCounts = JSON.parse(stRows[0].stock_counts || '{}') || {};
            const soldOutSet = new Set(JSON.parse(stRows[0].sold_out_ids || '[]') || []);
            const ordItems = JSON.parse(updatedRows[0].items_json || '[]') || [];
            let changed = false;
            for (const it of ordItems) {
              const cur = Number(stockCounts[it.id]);
              if (Number.isFinite(cur) && cur > 0) {
                const next = Math.max(0, cur - Math.max(1, Number(it.qty) || 1));
                if (next === 0) {
                  delete stockCounts[it.id];
                  soldOutSet.add(it.id);
                } else {
                  stockCounts[it.id] = next;
                }
                changed = true;
              }
            }
            if (changed) {
              await sql`
                UPDATE store_settings
                SET stock_counts = ${JSON.stringify(stockCounts)},
                    sold_out_ids = ${JSON.stringify(Array.from(soldOutSet))},
                    updated_at = NOW()
                WHERE id = 1
              `;
              stockUpdated = true;
            }
          }
        } catch {}
      }
    }

    // Rollback coupon use & deducted stock when cancelling a non-cancelled order
    if (prevOrder && prevOrder.status !== 'cancelado' && nextStatus === 'cancelado') {
      if (prevOrder.coupon_code) {
        try {
          await sql`
            UPDATE coupons
            SET used_count = GREATEST(0, used_count - 1)
            WHERE UPPER(code) = ${String(prevOrder.coupon_code).toUpperCase()}
          `;
        } catch {}
      }
      if (prevOrder.stock_deducted) {
        const released = await sql`
          UPDATE orders
          SET stock_deducted = FALSE
          WHERE id = ${prevOrder.id} AND stock_deducted = TRUE
          RETURNING id
        `;
        if (released.length) {
          try {
            const stRows = await sql`SELECT stock_counts, sold_out_ids FROM store_settings WHERE id = 1 LIMIT 1`;
            if (stRows.length) {
              const stockCounts = JSON.parse(stRows[0].stock_counts || '{}') || {};
              const soldOutSet = new Set(JSON.parse(stRows[0].sold_out_ids || '[]') || []);
              const ordItems = JSON.parse(prevOrder.items_json || '[]') || [];
              let changed = false;
              for (const it of ordItems) {
                const qty = Math.max(1, Number(it.qty) || 1);
                if (stockCounts[it.id] !== undefined || soldOutSet.has(it.id)) {
                  stockCounts[it.id] = Math.min(99, (Number(stockCounts[it.id]) || 0) + qty);
                  soldOutSet.delete(it.id);
                  changed = true;
                }
              }
              if (changed) {
                await sql`
                  UPDATE store_settings
                  SET stock_counts = ${JSON.stringify(stockCounts)},
                      sold_out_ids = ${JSON.stringify(Array.from(soldOutSet))},
                      updated_at = NOW()
                  WHERE id = 1
                `;
                stockUpdated = true;
              }
            }
          } catch {}
        }
      }
    }

    return NextResponse.json({ ok: true, status: nextStatus, stockUpdated });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Error actualizando pedido.' }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const body = await req.json();
    if (!verifyOwnerPin(body?.pin)) {
      return NextResponse.json({ error: 'PIN incorrecto.' }, { status: 401 });
    }
    if (!verifyMasterPassword(body?.masterPass)) {
      return NextResponse.json({ error: 'Activa el Permiso Maestro arriba para borrar pedidos.' }, { status: 403 });
    }
    const orderCode = String(body?.orderCode || '').trim();
    if (!orderCode) return NextResponse.json({ error: 'Falta código de pedido.' }, { status: 400 });
    const sql = await ensureAllTables();
    await sql`DELETE FROM orders WHERE order_code = ${orderCode}`;
    return NextResponse.json({ ok: true, deleted: orderCode }, { status: 200 });
  } catch (e) {
    return NextResponse.json({ error: e.message || 'Error borrando pedido.' }, { status: 500 });
  }
}
