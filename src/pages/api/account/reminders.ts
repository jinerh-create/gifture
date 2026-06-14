import type { APIContext } from 'astro';

export const prerender = false;

export async function GET({ locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (!db) return Response.json({ reminders: [] });
  try {
    const { results } = await db.prepare(`SELECT * FROM reminders WHERE user_id=? AND is_active=1 ORDER BY occasion_date ASC`).bind(user.id).all();
    return Response.json({ reminders: results });
  } catch {
    return Response.json({ reminders: [] });
  }
}

export async function POST({ request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { label, remind_date, note } = await request.json() as Record<string, string>;
    if (!label || !remind_date) return Response.json({ error: 'Label and date required' }, { status: 400 });
    if (db) {
      const id = crypto.randomUUID();
      await db.prepare(`INSERT INTO reminders (id,user_id,occasion,occasion_date,recurring,remind_days_before,is_active,created_at) VALUES (?,?,?,?,1,3,1,?)`)
        .bind(id, user.id, label, remind_date, new Date().toISOString()).run();
      return Response.json({ success: true, id });
    }
    return Response.json({ success: true });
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
  await db.prepare(`UPDATE reminders SET is_active=0 WHERE id=? AND user_id=?`).bind(id, user.id).run();
  return Response.json({ success: true });
}
