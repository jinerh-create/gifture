import type { APIContext } from 'astro';

export const prerender = false;

export async function POST({ request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  try {
    const { email } = await request.json() as { email: string };
    if (!email) return Response.json({ error: 'Email required' }, { status: 400 });

    if (db) {
      const user = await db.prepare(`SELECT id FROM users WHERE email=?`).bind(email).first<{id:string}>();
      if (user) {
        const token = crypto.randomUUID();
        const expires = new Date(Date.now() + 3600000).toISOString();
        await db.prepare(`INSERT OR REPLACE INTO password_reset_tokens (token,user_id,expires_at) VALUES (?,?,?)`)
          .bind(token, user.id, expires).run();
        // In production, send email with reset link: /reset-password?token=<token>
        // For now, we just create the token silently
      }
    }
    // Always return success to prevent email enumeration
    return Response.json({ success: true });
  } catch {
    return Response.json({ success: true });
  }
}
