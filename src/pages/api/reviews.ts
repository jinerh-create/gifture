import type { APIContext } from 'astro';

export const prerender = false;

export async function GET({ url, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const productId = url.searchParams.get('product') || '';
  const limit = Number(url.searchParams.get('limit') || 20);
  if (!db || !productId) return Response.json({ reviews: [] });
  try {
    const { results } = await db.prepare(
      `SELECT r.*, u.name as user_name FROM reviews r LEFT JOIN users u ON r.user_id=u.id WHERE r.product_id=? AND r.is_approved=1 ORDER BY r.created_at DESC LIMIT ?`
    ).bind(productId, limit).all();
    return Response.json({ reviews: results });
  } catch {
    return Response.json({ reviews: [] });
  }
}

export async function POST({ request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json() as Record<string, any>;
    const { rating, title, body: text, pros, cons, photo_url, reviewer_name, anonymous, product_id, order_id } = body;
    if (!rating || !text) return Response.json({ error: 'Rating and review text required' }, { status: 400 });
    if (db) {
      await db.prepare(`
        INSERT INTO reviews (id,user_id,product_id,order_id,rating,title,body,pros,cons,photo_url,reviewer_name,anonymous,is_approved,created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,?)
      `).bind(
        crypto.randomUUID(), user.id, product_id || null, order_id || null,
        rating, title || null, text, pros || null, cons || null,
        photo_url || null, reviewer_name || user.name || 'Anonymous',
        anonymous ? 1 : 0, new Date().toISOString()
      ).run();
    }
    return Response.json({ success: true });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
