import type { APIContext } from 'astro';
import { generateId, generateOrderNumber } from '../../../lib/db';

export const prerender = false;

export async function GET({ locals }: APIContext) {
  const db = (locals as any).db;
  const user = (locals as any).user;
  if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  if (!db) return new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } });
  const { results } = await db.prepare(
    `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 50`
  ).bind(user.id).all();
  return new Response(JSON.stringify(results), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

export async function POST({ request, locals }: APIContext) {
  const db = (locals as any).db;
  const user = (locals as any).user;

  let body: any;
  try { body = await request.json(); } catch { return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400 }); }

  const {
    items = [], recipient_name, recipient_phone, delivery_island, delivery_address,
    delivery_date, delivery_slot, delivery_notes, greeting_message,
    is_anonymous = false, surprise_mode = false, payment_method,
    subtotal = 0, discount = 0, delivery_fee = 30, total = 0,
  } = body;

  if (!recipient_name || !recipient_phone || !delivery_island || !delivery_address || !items.length) {
    return new Response(JSON.stringify({ error: 'Missing required fields' }), { status: 400 });
  }

  const orderId = generateId('ord');
  const orderNumber = generateOrderNumber();
  const now = new Date().toISOString();

  if (!db) {
    // Demo mode — return fake success
    return new Response(JSON.stringify({ id: orderId, order_number: orderNumber }), {
      status: 201, headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    await db.prepare(`
      INSERT INTO orders (id, order_number, user_id, status, delivery_type, delivery_date,
        delivery_time_slot, delivery_island, delivery_address, delivery_notes,
        recipient_name, recipient_phone, is_anonymous, surprise_mode, greeting_message,
        subtotal, delivery_fee, discount, total, payment_method, payment_status, points_earned, created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).bind(
      orderId, orderNumber, user?.id || null, 'pending', 'standard',
      delivery_date || null, delivery_slot || null, delivery_island, delivery_address,
      delivery_notes || null, recipient_name, recipient_phone,
      is_anonymous ? 1 : 0, surprise_mode ? 1 : 0, greeting_message || null,
      subtotal, delivery_fee, discount, total,
      payment_method || null, 'pending',
      Math.floor(total), now,
    ).run();

    for (const item of items) {
      const itemId = generateId('oi');
      await db.prepare(`
        INSERT INTO order_items (id, order_id, product_id, name, price, quantity, customization, addons)
        VALUES (?,?,?,?,?,?,?,?)
      `).bind(
        itemId, orderId, item.id || null, item.name, item.price, item.qty,
        JSON.stringify(item.customization || {}),
        JSON.stringify(item.addons || []),
      ).run();
    }

    // Log initial status
    await db.prepare(`
      INSERT INTO order_status_history (id, order_id, status, note, created_at)
      VALUES (?,?,?,?,?)
    `).bind(generateId('osh'), orderId, 'pending', 'Order placed', now).run();

    // Award points
    if (user) {
      await db.prepare(`UPDATE users SET points = points + ? WHERE id = ?`).bind(Math.floor(total), user.id).run();
    }

    return new Response(JSON.stringify({ id: orderId, order_number: orderNumber }), {
      status: 201, headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}
