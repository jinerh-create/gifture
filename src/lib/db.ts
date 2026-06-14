import type { Product, Category, Order, Occasion, Addon, User, Review, Subscription, EventRequest } from './types';

export async function getProducts(db: D1Database, opts: { category?: string; featured?: boolean; limit?: number; search?: string } = {}): Promise<Product[]> {
  let sql = `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_active = 1`;
  const params: any[] = [];
  if (opts.category) { sql += ` AND c.slug = ?`; params.push(opts.category); }
  if (opts.featured) { sql += ` AND p.is_featured = 1`; }
  if (opts.search) { sql += ` AND (p.name LIKE ? OR p.description LIKE ?)`; params.push(`%${opts.search}%`, `%${opts.search}%`); }
  sql += ` ORDER BY p.is_featured DESC, p.sort_order ASC, p.created_at DESC`;
  if (opts.limit) { sql += ` LIMIT ?`; params.push(opts.limit); }
  const { results } = await db.prepare(sql).bind(...params).all<Product>();
  return results;
}

export async function getProduct(db: D1Database, slug: string): Promise<Product | null> {
  const p = await db.prepare(`SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.slug = ? AND p.is_active = 1`).bind(slug).first<Product>();
  if (!p) return null;
  const { results: images } = await db.prepare(`SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order ASC`).bind(p.id).all();
  p.images = images as any[];
  return p;
}

export async function getCategories(db: D1Database): Promise<Category[]> {
  const { results } = await db.prepare(`SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC`).all<Category>();
  return results;
}

export async function getOccasions(db: D1Database): Promise<Occasion[]> {
  const { results } = await db.prepare(`SELECT * FROM occasions ORDER BY sort_order ASC`).all<Occasion>();
  return results;
}

export async function getAddons(db: D1Database): Promise<Addon[]> {
  const { results } = await db.prepare(`SELECT * FROM addons WHERE is_active = 1`).all<Addon>();
  return results;
}

export async function getOrder(db: D1Database, id: string): Promise<Order | null> {
  const o = await db.prepare(`SELECT * FROM orders WHERE id = ?`).bind(id).first<Order>();
  if (!o) return null;
  const { results: items } = await db.prepare(`SELECT * FROM order_items WHERE order_id = ?`).bind(id).all();
  const { results: history } = await db.prepare(`SELECT * FROM order_status_history WHERE order_id = ? ORDER BY created_at ASC`).bind(id).all();
  o.items = items as any[];
  o.status_history = history as any[];
  return o;
}

export async function getOrderByNumber(db: D1Database, orderNumber: string): Promise<Order | null> {
  const o = await db.prepare(`SELECT * FROM orders WHERE order_number = ?`).bind(orderNumber).first<Order>();
  if (!o) return null;
  return getOrder(db, o.id);
}

export async function getUserOrders(db: D1Database, userId: string, limit = 20): Promise<Order[]> {
  const { results } = await db.prepare(`SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT ?`).bind(userId, limit).all<Order>();
  return results;
}

export async function getReviews(db: D1Database, productId: string): Promise<Review[]> {
  const { results } = await db.prepare(`
    SELECT r.*, u.name as user_name, u.avatar_url as user_avatar
    FROM reviews r JOIN users u ON r.user_id = u.id
    WHERE r.product_id = ? AND r.is_approved = 1
    ORDER BY r.created_at DESC
  `).bind(productId).all<Review>();
  return results;
}

export async function getSubscriptions(db: D1Database, userId: string): Promise<Subscription[]> {
  const { results } = await db.prepare(`
    SELECT s.*, p.name as product_name, (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as product_image
    FROM subscriptions s JOIN products p ON s.product_id = p.id
    WHERE s.user_id = ? ORDER BY s.created_at DESC
  `).bind(userId).all<Subscription>();
  return results;
}

export async function getEventRequests(db: D1Database, status?: string): Promise<EventRequest[]> {
  let sql = `SELECT * FROM event_requests`;
  const params: any[] = [];
  if (status) { sql += ` WHERE status = ?`; params.push(status); }
  sql += ` ORDER BY created_at DESC`;
  const { results } = await db.prepare(sql).bind(...params).all<EventRequest>();
  return results;
}

export async function getSetting(db: D1Database, key: string): Promise<string | null> {
  const row = await db.prepare(`SELECT value FROM settings WHERE key = ?`).bind(key).first<{ value: string }>();
  return row?.value ?? null;
}

export async function getSettings(db: D1Database): Promise<Record<string, string>> {
  const { results } = await db.prepare(`SELECT key, value FROM settings`).all<{ key: string; value: string }>();
  return Object.fromEntries(results.map(r => [r.key, r.value]));
}

export async function getFeaturedProducts(db: D1Database, limit = 8): Promise<Product[]> {
  return getProducts(db, { featured: true, limit });
}

export async function getBestsellers(db: D1Database, limit = 8): Promise<Product[]> {
  const { results } = await db.prepare(`
    SELECT p.*, c.name as category_name FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = 1 AND p.is_bestseller = 1
    ORDER BY p.sort_order ASC LIMIT ?
  `).bind(limit).all<Product>();
  return results;
}

export async function getNewArrivals(db: D1Database, limit = 8): Promise<Product[]> {
  const { results } = await db.prepare(`
    SELECT p.*, c.name as category_name FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = 1 AND p.is_new_arrival = 1
    ORDER BY p.created_at DESC LIMIT ?
  `).bind(limit).all<Product>();
  return results;
}

// Admin
export async function getAllOrders(db: D1Database, opts: { status?: string; limit?: number; offset?: number } = {}): Promise<Order[]> {
  let sql = `SELECT o.*, u.name as customer_name FROM orders o LEFT JOIN users u ON o.user_id = u.id WHERE 1=1`;
  const params: any[] = [];
  if (opts.status) { sql += ` AND o.status = ?`; params.push(opts.status); }
  sql += ` ORDER BY o.created_at DESC`;
  if (opts.limit) { sql += ` LIMIT ?`; params.push(opts.limit); }
  if (opts.offset) { sql += ` OFFSET ?`; params.push(opts.offset); }
  const { results } = await db.prepare(sql).bind(...params).all<Order>();
  return results;
}

export async function getDashboardStats(db: D1Database): Promise<{
  todayOrders: number; todayRevenue: number;
  totalOrders: number; totalRevenue: number;
  totalCustomers: number; pendingOrders: number;
}> {
  const today = new Date().toISOString().split('T')[0];
  const [todayRow, totalRow, customers, pending] = await Promise.all([
    db.prepare(`SELECT COUNT(*) as cnt, SUM(total) as rev FROM orders WHERE date(created_at) = ? AND payment_status = 'paid'`).bind(today).first<any>(),
    db.prepare(`SELECT COUNT(*) as cnt, SUM(total) as rev FROM orders WHERE payment_status = 'paid'`).first<any>(),
    db.prepare(`SELECT COUNT(*) as cnt FROM users WHERE role = 'customer'`).first<any>(),
    db.prepare(`SELECT COUNT(*) as cnt FROM orders WHERE status IN ('pending','confirmed','preparing','ready')`).first<any>(),
  ]);
  return {
    todayOrders: todayRow?.cnt ?? 0, todayRevenue: todayRow?.rev ?? 0,
    totalOrders: totalRow?.cnt ?? 0, totalRevenue: totalRow?.rev ?? 0,
    totalCustomers: customers?.cnt ?? 0, pendingOrders: pending?.cnt ?? 0,
  };
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const yy = now.getFullYear().toString().slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `GFT${yy}${mm}${dd}-${rand}`;
}
