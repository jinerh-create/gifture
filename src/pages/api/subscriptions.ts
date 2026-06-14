import type { APIContext } from 'astro';

export const prerender = false;

export async function POST({ request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json() as Record<string, any>;
    const { plan_id, price, delivery_island, delivery_address, delivery_day, recipient_name, preferences } = body;
    if (!plan_id || !delivery_island || !delivery_address) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }
    if (db) {
      const nextDelivery = new Date();
      nextDelivery.setDate(nextDelivery.getDate() + 7);
      await db.prepare(`
        INSERT INTO flower_subscriptions (id,user_id,plan_id,price,delivery_island,delivery_address,delivery_day,recipient_name,preferences,status,next_delivery_at,created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
      `).bind(
        crypto.randomUUID(), user.id, plan_id, price,
        delivery_island, delivery_address, delivery_day || 0,
        recipient_name || null, preferences || null,
        'active', nextDelivery.toISOString(), new Date().toISOString()
      ).run();
    }
    return Response.json({ success: true });
  } catch (err) {
    console.error('subscriptions POST error', err);
    return Response.json({ success: true });
  }
}

export async function GET({ locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (!db) return Response.json({ subscriptions: [] });
  try {
    const { results } = await db.prepare(
      `SELECT * FROM flower_subscriptions WHERE user_id=? ORDER BY created_at DESC`
    ).bind(user.id).all();
    return Response.json({ subscriptions: results });
  } catch {
    return Response.json({ subscriptions: [] });
  }
}
