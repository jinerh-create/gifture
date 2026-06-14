export interface User {
  id: string;
  email: string;
  phone: string | null;
  name: string;
  role: 'admin' | 'staff' | 'customer' | 'driver';
  avatar_url: string | null;
  points: number;
  total_spent: number;
  referral_code: string | null;
  is_vip: number;
  language: string;
  whatsapp_optin: number;
  created_at: string;
  is_active: number;
}

export interface Category {
  id: string;
  name: string;
  name_dv: string | null;
  slug: string;
  description: string | null;
  image_url: string | null;
  parent_id: string | null;
  sort_order: number;
  is_active: number;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  name_dv: string | null;
  slug: string;
  description: string | null;
  price: number;
  compare_price: number | null;
  cost_price: number | null;
  sku: string | null;
  type: string;
  stock: number;
  low_stock_alert: number;
  track_stock: number;
  is_customizable: number;
  care_guide: string | null;
  flower_meaning: string | null;
  lifespan_days: number | null;
  is_seasonal: number;
  is_featured: number;
  is_bestseller: number;
  is_new_arrival: number;
  is_active: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
  // Joined
  images?: ProductImage[];
  category_name?: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  url: string;
  alt: string | null;
  sort_order: number;
  is_primary: number;
}

export interface Addon {
  id: string;
  name: string;
  name_dv: string | null;
  category: string;
  price: number;
  image_url: string | null;
  stock: number;
  is_active: number;
}

export interface Occasion {
  id: string;
  name: string;
  name_dv: string | null;
  icon: string | null;
  color: string | null;
  sort_order: number;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  status: string;
  delivery_type: string;
  delivery_date: string | null;
  delivery_time_slot: string | null;
  delivery_island: string;
  delivery_address: string;
  delivery_notes: string | null;
  recipient_name: string;
  recipient_phone: string;
  is_anonymous: number;
  surprise_mode: number;
  greeting_message: string | null;
  subtotal: number;
  delivery_fee: number;
  discount: number;
  total: number;
  payment_method: string | null;
  payment_status: string;
  driver_id: string | null;
  driver_location_lat: number | null;
  driver_location_lng: number | null;
  created_at: string;
  delivered_at: string | null;
  points_earned: number;
  delivery_photo_url: string | null;
  // Joined
  items?: OrderItem[];
  status_history?: StatusHistory[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  name: string;
  price: number;
  quantity: number;
  customization: string | null;
  addons: string | null;
}

export interface StatusHistory {
  id: string;
  order_id: string;
  status: string;
  note: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  order_id: string;
  user_id: string;
  product_id: string | null;
  rating: number;
  title: string | null;
  body: string | null;
  photo_urls: string | null;
  driver_rating: number | null;
  is_approved: number;
  is_featured: number;
  created_at: string;
  // Joined
  user_name?: string;
  user_avatar?: string | null;
}

export interface Address {
  id: string;
  user_id: string;
  label: string | null;
  island: string;
  atoll: string | null;
  address_line: string;
  apartment: string | null;
  landmark: string | null;
  is_default: number;
}

export interface Reminder {
  id: string;
  user_id: string;
  recipient_id: string | null;
  occasion: string;
  occasion_date: string;
  recurring: number;
  remind_days_before: number;
  is_active: number;
}

export interface Subscription {
  id: string;
  user_id: string;
  product_id: string;
  plan: string;
  delivery_day: number | null;
  address_id: string | null;
  recipient_name: string | null;
  price: number;
  next_delivery: string;
  status: string;
  created_at: string;
  // Joined
  product_name?: string;
  product_image?: string | null;
}

export interface Coupon {
  id: string;
  code: string;
  type: string;
  value: number;
  min_order: number;
  max_discount: number | null;
  uses_limit: number | null;
  uses_count: number;
  valid_from: string;
  valid_until: string | null;
  is_active: number;
}

export interface EventRequest {
  id: string;
  user_id: string | null;
  contact_name: string;
  contact_phone: string;
  contact_email: string | null;
  event_type: string;
  event_date: string;
  venue: string | null;
  island: string;
  budget_range: string | null;
  description: string;
  inspiration_photos: string | null;
  status: string;
  quoted_amount: number | null;
  created_at: string;
}

export interface Driver {
  id: string;
  user_id: string;
  vehicle_type: string | null;
  rating: number;
  total_deliveries: number;
  is_available: number;
  current_lat: number | null;
  current_lng: number | null;
  current_island: string | null;
  // Joined
  name?: string;
  phone?: string | null;
  avatar_url?: string | null;
}

export interface Setting {
  key: string;
  value: string;
}

export interface CartItem {
  product: Product;
  variant_id: string | null;
  quantity: number;
  addons: { addon: Addon; quantity: number }[];
  customization: Record<string, any>;
}
