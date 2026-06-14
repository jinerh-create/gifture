import { defineMiddleware } from 'astro:middleware';
import { getSessionToken, verifyToken } from '../lib/auth';

const PUBLIC_PATHS = ['/', '/shop', '/login', '/register', '/track'];

export const onRequest = defineMiddleware(async (ctx, next) => {
  const runtime = (ctx.locals as any).runtime;
  const env: Env = runtime?.env ?? {};

  (ctx.locals as any).db = env.DB;
  (ctx.locals as any).session = env.SESSION_KV;

  const token = getSessionToken(ctx.request);
  if (token && env.DB && env.SESSION_KV_SECRET) {
    const userId = verifyToken(token, env.SESSION_KV_SECRET);
    if (userId) {
      const user = await env.DB.prepare(`SELECT id, email, phone, name, role, avatar_url, points FROM users WHERE id = ? AND is_active = 1`).bind(userId).first<any>();
      if (user) ctx.locals.user = user;
    }
  }

  const path = new URL(ctx.request.url).pathname;
  const isAdmin = path.startsWith('/admin');
  const isAdminAPI = path.startsWith('/api/admin');

  if ((isAdmin || isAdminAPI) && (!ctx.locals.user || !['admin','staff'].includes(ctx.locals.user.role))) {
    if (path.startsWith('/api/')) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    return ctx.redirect('/login?next=' + encodeURIComponent(path));
  }

  return next();
});
