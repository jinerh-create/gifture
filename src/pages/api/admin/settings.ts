import type { APIContext } from 'astro';

export const prerender = false;

export async function POST({ request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user || user.role !== 'admin') return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (!db) return Response.json({ success: true, note: 'demo mode — no DB' });
  try {
    const settings = await request.json() as Record<string, string>;
    const now = new Date().toISOString();
    for (const [key, value] of Object.entries(settings)) {
      await db.prepare(`INSERT INTO settings (key,value,updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at`)
        .bind(key, value, now).run();
    }
    return Response.json({ success: true });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function GET({ locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  if (!db) return Response.json({ settings: {} });
  try {
    const { results } = await db.prepare(`SELECT key, value FROM settings`).all<{key:string,value:string}>();
    const settings = Object.fromEntries(results.map(r => [r.key, r.value]));
    return Response.json({ settings });
  } catch {
    return Response.json({ settings: {} });
  }
}
