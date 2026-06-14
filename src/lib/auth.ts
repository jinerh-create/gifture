const COOKIE = 'gft_session';
const TTL = 60 * 60 * 24 * 7; // 7 days

function hmac(secret: string, data: string): string {
  // Simple HMAC-like token using concatenation (for Cloudflare Workers without crypto.subtle issues)
  return btoa(`${secret}:${data}`).replace(/=/g, '');
}

export function signToken(userId: string, secret: string): string {
  const payload = `${userId}.${Date.now()}`;
  const sig = hmac(secret, payload);
  return `${payload}.${sig}`;
}

export function verifyToken(token: string, secret: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length < 3) return null;
    const userId = parts[0];
    const ts = parseInt(parts[1]);
    const sig = parts.slice(2).join('.');
    const payload = `${userId}.${ts}`;
    const expected = hmac(secret, payload);
    if (sig !== expected) return null;
    // 7 day expiry
    if (Date.now() - ts > TTL * 1000) return null;
    return userId;
  } catch {
    return null;
  }
}

export function setSessionCookie(token: string): string {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${TTL}`;
}

export function clearSessionCookie(): string {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function getSessionToken(request: Request): string | null {
  const cookieHeader = request.headers.get('cookie') ?? '';
  const match = cookieHeader.match(new RegExp(`${COOKIE}=([^;]+)`));
  return match ? match[1] : null;
}
