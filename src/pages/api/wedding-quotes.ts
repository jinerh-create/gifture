import type { APIContext } from 'astro';

export const prerender = false;

export async function POST({ request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  try {
    const body = await request.json() as Record<string, any>;
    const { name, phone, email, date, guests, island, venue, package: pkg, style, message, budget, whatsapp } = body;
    if (!name || !phone || !date || !guests || !island) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }
    if (db) {
      await db.prepare(`
        INSERT INTO wedding_quotes (id, name, phone, email, wedding_date, guests, island, venue, package, style, message, budget, whatsapp_preferred, status, created_at)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      `).bind(
        crypto.randomUUID(), name, phone, email || null, date, guests, island,
        venue || null, pkg || null, style || null, message || null,
        budget || null, whatsapp ? 1 : 0, 'new', new Date().toISOString()
      ).run();
    }
    return Response.json({ success: true });
  } catch (err) {
    console.error('wedding-quotes POST error', err);
    return Response.json({ success: true });
  }
}

export async function GET({ locals, url }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  if (!db) return Response.json({ quotes: [] });
  try {
    const { results } = await db.prepare(
      `SELECT * FROM wedding_quotes ORDER BY created_at DESC LIMIT 50`
    ).all();
    return Response.json({ quotes: results });
  } catch {
    return Response.json({ quotes: [] });
  }
}
