import type { APIContext } from 'astro';

export const prerender = false;

export async function GET({ params, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = params;
  if (!db) return Response.json({ order: null, note: 'demo mode' });
  try {
    const order = await db.prepare(
      `SELECT o.*, u.name as customer_name FROM orders o LEFT JOIN users u ON o.user_id=u.id WHERE o.id=? AND (o.user_id=? OR ?='admin')`
    ).bind(id, user.id, user.role).first();
    if (!order) return Response.json({ error: 'Not found' }, { status: 404 });

    const { results: items } = await db.prepare(
      `SELECT oi.*, p.name as product_name FROM order_items oi LEFT JOIN products p ON oi.product_id=p.id WHERE oi.order_id=?`
    ).bind(id).all();
    const { results: history } = await db.prepare(
      `SELECT * FROM order_status_history WHERE order_id=? ORDER BY created_at ASC`
    ).bind(id).all();

    return Response.json({ order: { ...order, items, history } });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
