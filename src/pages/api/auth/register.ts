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

  const { name, email, phone, password, referral_code, whatsapp_optin = true } = body;
  if (!name || !email || !phone || !password) return json({ error: 'All fields required' }, 400);
  if (password.length < 8) return json({ error: 'Password must be at least 8 characters' }, 400);

  if (!db) {
    // Demo mode — just sign in as demo user
    const token = signToken('usr_demo', secret);
    return new Response(JSON.stringify({ ok: true }), {
      status: 201,
      headers: { 'Content-Type': 'application/json', 'Set-Cookie': setSessionCookie(token) },
    });
  }

  const existing = await db.prepare(
    `SELECT id FROM users WHERE email = ? OR phone = ? LIMIT 1`
  ).bind(email, phone).first<any>();
  if (existing) return json({ error: 'An account with this email or phone already exists' }, 409);

  const hash = await hashPassword(password);
  const userId = generateId('usr');
  const referralCode = Math.random().toString(36).slice(2, 8).toUpperCase();
  const now = new Date().toISOString();

  let bonusPoints = 0;
  if (referral_code) {
    const referrer = await db.prepare(`SELECT id FROM users WHERE referral_code = ? LIMIT 1`).bind(referral_code).first<any>();
    if (referrer) {
      bonusPoints = 100;
      await db.prepare(`UPDATE users SET points = points + 150 WHERE id = ?`).bind(referrer.id).run();
    }
  }

  await db.prepare(`
    INSERT INTO users (id, email, phone, name, password_hash, role, points, referral_code, whatsapp_optin, language, created_at, is_active)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
  `).bind(userId, email, phone, name, hash, 'customer', bonusPoints, referralCode, whatsapp_optin ? 1 : 0, 'en', now, 1).run();

  const token = signToken(userId, secret);
  return new Response(JSON.stringify({ ok: true, bonus_points: bonusPoints }), {
    status: 201,
    headers: { 'Content-Type': 'application/json', 'Set-Cookie': setSessionCookie(token) },
  });
}

async function hashPassword(plain: string): Promise<string> {
  try {
    const enc = new TextEncoder();
    const buf = await crypto.subtle.digest('SHA-256', enc.encode(plain));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return plain;
  }
}

function json(data: any, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });
}
