import type { APIContext } from 'astro';
import { clearSessionCookie } from '../../../lib/auth';

export const prerender = false;

export async function POST({}: APIContext) {
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Set-Cookie': clearSessionCookie() },
  });
}
