import type { APIContext } from 'astro';

export const prerender = false;

export async function GET({ params, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  if (!db) return Response.json({ product: null });
  try {
    const product = await db.prepare(
      `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id=c.id WHERE p.id=?`
    ).bind(params.id).first();
    if (!product) return Response.json({ error: 'Not found' }, { status: 404 });
    return Response.json({ product });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH({ params, request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user || user.role !== 'admin') return Response.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json() as Record<string, any>;
    if (!db) return Response.json({ success: true, note: 'demo mode' });
    const allowed = ['name','slug','description','price','compare_price','stock','is_active','is_featured','is_bestseller','category_id'];
    const fields = Object.keys(body).filter(k => allowed.includes(k));
    if (fields.length === 0) return Response.json({ error: 'No valid fields' }, { status: 400 });
    const now = new Date().toISOString();
    const sets = [...fields.map(f => `${f}=?`), 'updated_at=?'].join(',');
    await db.prepare(`UPDATE products SET ${sets} WHERE id=?`).bind(...fields.map(f => body[f]), now, params.id).run();
    return Response.json({ success: true });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE({ params, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user || user.role !== 'admin') return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (!db) return Response.json({ success: true });
  await db.prepare(`UPDATE products SET is_active=0 WHERE id=?`).bind(params.id).run();
  return Response.json({ success: true });
}
