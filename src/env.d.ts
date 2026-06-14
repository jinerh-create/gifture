/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

type D1Database = import('@cloudflare/workers-types').D1Database;
type KVNamespace = import('@cloudflare/workers-types').KVNamespace;

interface Env {
  DB: D1Database;
  SESSION_KV: KVNamespace;
  SESSION_SECRET: string;
}

declare namespace App {
  interface Locals {
    db: D1Database;
    session: KVNamespace | undefined;
    user: {
      id: string;
      email: string;
      name: string;
      role: 'admin' | 'staff' | 'customer' | 'driver';
      avatar_url: string | null;
    } | null;
  }
}
