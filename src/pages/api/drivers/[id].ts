import type { APIContext } from 'astro';

export const prerender = false;

export async function PATCH({ params, request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user || user.role !== 'admin') return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = params;
  try {
    const body = await request.json() as Record<string, any>;
    if (!db) return Response.json({ success: true });
    const allowed = ['name','phone','status','vehicle_type','notes'];
    const fields = Object.keys(body).filter(k => allowed.includes(k));
    if (fields.length === 0) return Response.json({ error: 'No valid fields' }, { status: 400 });
    const sets = fields.map(f => `${f}=?`).join(',');
    await db.prepare(`UPDATE delivery_staff SET ${sets} WHERE id=?`).bind(...fields.map(f => body[f]), id).run();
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
  await db.prepare(`DELETE FROM delivery_staff WHERE id=?`).bind(params.id).run();
  return Response.json({ success: true });
}
