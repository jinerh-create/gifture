import type { APIContext } from 'astro';

export const prerender = false;

export async function PATCH({ params, request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user || user.role !== 'admin') return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = params;
  try {
    const { status } = await request.json() as { status: string };
    const validStatuses = ['pending','confirmed','preparing','out_for_delivery','delivered','cancelled'];
    if (!validStatuses.includes(status)) {
      return Response.json({ error: 'Invalid status' }, { status: 400 });
    }
    if (db) {
      await db.prepare(`UPDATE orders SET status=? WHERE id=?`).bind(status, id).run();
      await db.prepare(`INSERT INTO order_status_history (id,order_id,status,note,created_at) VALUES (?,?,?,?,?)`)
        .bind(crypto.randomUUID(), id, status, `Updated by admin`, new Date().toISOString()).run();
    }
    return Response.json({ success: true });
  } catch (err) {
    return Response.json({ error: 'Server error' }, { status: 500 });
  }
}
