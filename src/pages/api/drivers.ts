import type { APIContext } from 'astro';

export const prerender = false;

export async function GET({ locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user || user.role !== 'admin') return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (!db) return Response.json({ drivers: [] });
  try {
    const { results } = await db.prepare(`SELECT * FROM delivery_staff ORDER BY name ASC`).all();
    return Response.json({ drivers: results });
  } catch {
    return Response.json({ drivers: [] });
  }
}

export async function POST({ request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user || user.role !== 'admin') return Response.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { name, phone, status, vehicle_type } = await request.json() as Record<string, string>;
    if (!name || !phone) return Response.json({ error: 'Name and phone required' }, { status: 400 });
    if (db) {
      const id = crypto.randomUUID();
      await db.prepare(`INSERT INTO delivery_staff (id,name,phone,status,vehicle_type,created_at) VALUES (?,?,?,?,?,?)`)
        .bind(id, name, phone, status || 'available', vehicle_type || null, new Date().toISOString()).run();
      return Response.json({ success: true, id });
    }
    return Response.json({ success: true });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
