import type { APIContext } from 'astro';

export const prerender = false;

export async function GET({ url, locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const q = url.searchParams;
  const limit = Math.min(Number(q.get('limit') || 20), 100);
  const offset = Number(q.get('offset') || 0);
  const search = q.get('q') || '';
  const category = q.get('category') || '';
  const featured = q.get('featured') === '1';
  const bestseller = q.get('bestseller') === '1';

  if (!db) return Response.json({ products: [], total: 0, note: 'demo mode' });

  try {
    let where = 'WHERE p.is_active=1';
    const binds: any[] = [];
    if (search) { where += ' AND (p.name LIKE ? OR p.description LIKE ?)'; binds.push(`%${search}%`, `%${search}%`); }
    if (category) { where += ' AND c.slug=?'; binds.push(category); }
    if (featured) { where += ' AND p.is_featured=1'; }
    if (bestseller) { where += ' AND p.is_bestseller=1'; }

    const { results } = await db.prepare(
      `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id=c.id ${where} ORDER BY p.is_featured DESC, p.is_bestseller DESC, p.created_at DESC LIMIT ? OFFSET ?`
    ).bind(...binds, limit, offset).all();

    const countRow = await db.prepare(
      `SELECT COUNT(*) as n FROM products p LEFT JOIN categories c ON p.category_id=c.id ${where}`
    ).bind(...binds).first<{n:number}>();

    return Response.json({ products: results, total: countRow?.n || 0, limit, offset });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
