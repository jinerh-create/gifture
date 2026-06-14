import type { APIContext } from 'astro';

export const prerender = false;

export async function GET({ locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (!db) return Response.json({ addresses: [] });
  try {
    const { results } = await db.prepare(`SELECT * FROM addresses WHERE user_id=? ORDER BY is_default DESC`).bind(user.id).all();
    return Response.json({ addresses: results });
  } catch {
    return Response.json({ addresses: [] });
  }
}

export async function POST({ request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { label, island, address, is_default } = await request.json() as Record<string, any>;
    if (!island || !address) return Response.json({ error: 'Island and address required' }, { status: 400 });
    if (db) {
      if (is_default) {
        await db.prepare(`UPDATE addresses SET is_default=0 WHERE user_id=?`).bind(user.id).run();
      }
      const id = crypto.randomUUID();
      await db.prepare(`INSERT INTO addresses (id,user_id,label,island,address_line,is_default) VALUES (?,?,?,?,?,?)`)
        .bind(id, user.id, label || 'Home', island, address, is_default ? 1 : 0).run();
      return Response.json({ success: true, id });
    }
    return Response.json({ success: true, id: 'demo-' + Date.now() });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE({ request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await request.json() as { id: string };
  if (!db) return Response.json({ success: true });
  await db.prepare(`DELETE FROM addresses WHERE id=? AND user_id=?`).bind(id, user.id).run();
  return Response.json({ success: true });
}
