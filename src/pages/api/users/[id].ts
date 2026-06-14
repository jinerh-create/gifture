import type { APIContext } from 'astro';

export const prerender = false;

export async function PATCH({ params, request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user || user.role !== 'admin') return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = params;
  try {
    const body = await request.json() as Record<string, any>;
    if (!db) return Response.json({ success: true, note: 'demo mode' });
    const allowed = ['role', 'is_active', 'name', 'phone'];
    const fields = Object.keys(body).filter(k => allowed.includes(k));
    if (fields.length === 0) return Response.json({ error: 'No valid fields' }, { status: 400 });
    const sets = fields.map(f => `${f}=?`).join(',');
    await db.prepare(`UPDATE users SET ${sets} WHERE id=?`).bind(...fields.map(f => body[f]), id).run();
    return Response.json({ success: true });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
