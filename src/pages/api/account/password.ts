import type { APIContext } from 'astro';

export const prerender = false;

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
}

export async function POST({ request, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { current_password, new_password } = await request.json() as { current_password: string; new_password: string };
    if (!current_password || !new_password) {
      return Response.json({ error: 'Both current and new password required' }, { status: 400 });
    }
    if (new_password.length < 8) {
      return Response.json({ error: 'New password must be at least 8 characters' }, { status: 400 });
    }
    if (!db) {
      return Response.json({ success: true, note: 'demo mode' });
    }
    const row = await db.prepare(`SELECT password_hash FROM users WHERE id=?`).bind(user.id).first<{password_hash:string}>();
    if (!row) return Response.json({ error: 'User not found' }, { status: 404 });

    const currentHash = await sha256(current_password);
    if (row.password_hash !== currentHash && row.password_hash !== current_password) {
      return Response.json({ error: 'Current password is incorrect' }, { status: 400 });
    }
    const newHash = await sha256(new_password);
    await db.prepare(`UPDATE users SET password_hash=? WHERE id=?`).bind(newHash, user.id).run();
    return Response.json({ success: true });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
