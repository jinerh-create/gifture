import type { APIContext } from 'astro';

export const prerender = false;

export async function GET({ locals }: APIContext) {
  const user = (locals as any).user;
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  return Response.json({ user });
}

export async function PATCH({ request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json() as Record<string, string>;
    const { name, phone, whatsapp_opt_in } = body;
    if (db) {
      await db.prepare(`UPDATE users SET name=COALESCE(?,name), phone=COALESCE(?,phone), whatsapp_opt_in=COALESCE(?,whatsapp_opt_in) WHERE id=?`)
        .bind(name || null, phone || null, whatsapp_opt_in != null ? (whatsapp_opt_in ? 1 : 0) : null, user.id).run();
    }
    return Response.json({ success: true });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
