import type { APIContext } from 'astro';

export const prerender = false;

export async function POST({ locals }: APIContext) {
  const db = (locals as any).db as D1Database | undefined;
  const user = (locals as any).user;
  if (!user || user.role !== 'admin') return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (!db) return Response.json({ message: 'No database connected (demo mode)' });

  try {
    const cats = [
      ['cat-fresh', 'Fresh Bouquets', 'fresh-bouquets'],
      ['cat-dried', 'Dried Flowers', 'dried-flowers'],
      ['cat-gifts', 'Gift Sets', 'gift-sets'],
      ['cat-arrangements', 'Arrangements', 'arrangements'],
      ['cat-plants', 'Plants', 'plants'],
      ['cat-seasonal', 'Seasonal', 'seasonal'],
    ];
    for (const [id, name, slug] of cats) {
      await db.prepare(`INSERT OR IGNORE INTO categories (id,name,slug,is_active,sort_order) VALUES (?,?,?,1,0)`).bind(id, name, slug).run();
    }

    const now = new Date().toISOString();
    const products = [
      ['prod-red-rose',    'Red Rose Bouquet',     'red-rose-bouquet',   299, 399,  'cat-fresh',        50, 1, 1, 1],
      ['prod-pink-lily',   'Pink Lily Bundle',      'pink-lily-bundle',   249, null, 'cat-fresh',        30, 0, 1, 0],
      ['prod-luxury-box',  'Luxury Gift Box',       'luxury-gift-box',    549, 699,  'cat-gifts',        20, 1, 1, 1],
      ['prod-orchid-set',  'Mixed Orchid Set',      'mixed-orchid-set',   399, null, 'cat-arrangements', 15, 0, 1, 0],
      ['prod-white-tulip', 'White Tulip Dream',     'white-tulip-dream',  329, null, 'cat-fresh',        25, 0, 1, 0],
      ['prod-choco-roses', 'Choco & Roses',         'choco-roses',        449, null, 'cat-gifts',        10, 0, 1, 1],
      ['prod-sunflower',   'Sunflower Bliss',       'sunflower-bliss',    279, 350,  'cat-fresh',        40, 0, 1, 0],
      ['prod-pampas',      'Dried Pampas Bundle',   'dried-pampas',       349, null, 'cat-dried',        18, 0, 1, 0],
    ];
    for (const [id, name, slug, price, cp, cat, stock, bs, active, featured] of products) {
      await db.prepare(`INSERT OR IGNORE INTO products (id,name,slug,description,price,compare_price,category_id,stock,is_bestseller,is_active,is_featured,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`)
        .bind(id, name, slug, `Beautiful ${name} arrangement`, price, cp, cat, stock, bs, active, featured, now, now).run();
    }

    const occs = [
      ['occ-birthday',   'Birthday',      '🎂', 'birthday'],
      ['occ-anniversary','Anniversary',   '💑', 'anniversary'],
      ['occ-valentines', "Valentine's",   '❤️','valentines'],
      ['occ-mothers',    "Mother's Day",  '🌸', 'mothers'],
      ['occ-wedding',    'Wedding',       '💍', 'wedding'],
      ['occ-graduation', 'Graduation',    '🎓', 'graduation'],
    ];
    for (const [id, name, icon, slug] of occs) {
      await db.prepare(`INSERT OR IGNORE INTO occasions (id,name,icon,slug,sort_order) VALUES (?,?,?,?,0)`).bind(id, name, icon, slug).run();
    }

    return Response.json({ success: true, message: 'Seeded: 6 categories, 8 products, 6 occasions' });
  } catch (err: any) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
