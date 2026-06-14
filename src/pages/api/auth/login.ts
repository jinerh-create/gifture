import type { APIContext } from 'astro';
import { signToken, setSessionCookie } from '../../../lib/auth';
import { generateId } from '../../../lib/db';

export const prerender = false;

export async function POST({ request, locals }: APIContext) {
  const db = (locals as any).db;
  const env = (locals as any).runtime?.env ?? {};
  const secret = env.SESSION_SECRET || 'dev-secret-change-me';

  let body: any;
  try { body = await request.json(); } catch { return json({ error: 'Invalid request' }, 400); }

  const { email, password } = body;
  if (!email || !password) return json({ error: 'Email and password required' }, 400);

  // Demo mode
  if (!db) {
    if (email === 'admin@gifture.mv' && password === '1234') {
      const token = signToken('usr_admin', secret);
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'Set-Cookie': setSessionCookie(token) },
      });
    }
    return json({ error: 'Invalid email or password' }, 401);
  }

  const user = await db.prepare(
    `SELECT id, password_hash FROM users WHERE (email = ? OR phone = ?) AND is_active = 1 LIMIT 1`
  ).bind(email, email).first<any>();

  if (!user) return json({ error: 'Invalid email or password' }, 401);

  // Simple password check — in production use bcrypt
  const isValid = await checkPassword(password, user.password_hash);
  if (!isValid) return json({ error: 'Invalid email or password' }, 401);

  const token = signToken(user.id, secret);
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Set-Cookie': setSessionCookie(token) },
  });
}

async function checkPassword(plain: string, hash: string): Promise<boolean> {
  try {
    if (!hash) return false;
    // If stored as plain (demo), direct compare
    if (!hash.startsWith('$')) return plain === hash;
    // SHA-256 based simple hash
    const enc = new TextEncoder();
    const data = enc.encode(plain);
    const buf = await crypto.subtle.digest('SHA-256', data);
    const hex = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    return hex === hash;
  } catch {
    return plain === hash;
  }
}

function json(data: any, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}
