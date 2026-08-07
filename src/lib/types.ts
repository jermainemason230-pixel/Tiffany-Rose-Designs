// Database types

// Mirrors the `services.category` check constraint — the admin service form
// and the API validator both read from this list.
export const SERVICE_CATEGORIES = [
  "haircuts",
  "color",
  "styling",
  "waxing",
  "makeup",
] as const;

export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

export interface Service {
  id: string;
  category: ServiceCategory;
  name: string;
  description: string;
  duration_min: number;
  price_base: number;
  price_is_starting: boolean;
  deposit_pct: number;
  is_addon: boolean;
  active: boolean;
}

export interface AvailabilityTemplate {
  id: string;
  day_of_week: number; // 0=Sun, 1=Mon, ..., 6=Sat
  open_time: string;   // "10:00"
  close_time: string;  // "17:00"
  active: boolean;
}

export interface AvailabilityOverride {
  id: string;
  date: string; // YYYY-MM-DD
  is_open: boolean;
  custom_open_time: string | null;
  custom_close_time: string | null;
  note: string | null;
}

export type BookingStatus =
  | "pending"
  | "approved"
  | "declined"
  | "completed"
  | "cancelled"
  | "no_show";

export interface Booking {
  id: string;
  service_id: string;
  service?: Service;
  client_name: string;
  client_email: string;
  client_phone: string;
  start_at: string;
  end_at: string;
  status: BookingStatus;
  stripe_customer_id: string | null;
  stripe_payment_method_id: string | null;
  stripe_payment_intent_id: string | null;
  deposit_amount: number;
  deposit_captured: boolean;
  paid_in_full: boolean;
  total_amount: number;
  gift_card_code: string | null;
  gift_card_amount: number;
  notes: string | null;
  policy_acknowledged: boolean;
  created_at: string;
  addons?: BookingAddon[];
}

export interface BookingAddon {
  id: string;
  booking_id: string;
  addon_service_id: string;
  addon?: Service;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image_url: string | null;
  kind: "haircare" | "gift_card";
  shipping_eligible: boolean;
  active: boolean;
}

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";
export type ShippingMethod = "ship" | "pickup";

export interface Order {
  id: string;
  customer_name: string;
  email: string;
  items: OrderItem[];
  subtotal: number;
  shipping_method: ShippingMethod;
  shipping_fee: number;
  total: number;
  stripe_payment_intent_id: string | null;
  status: OrderStatus;
  created_at: string;
}

export interface OrderItem {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface GiftCard {
  code: string;
  initial_balance: number;
  current_balance: number;
  purchaser_email: string;
  recipient_email: string | null;
  recipient_name: string | null;
  message: string | null;
  active: boolean;
  created_at: string;
}

export interface Testimonial {
  id: string;
  author: string;
  body: string;
  source: string | null;
  featured: boolean;
  created_at: string;
}

export interface GalleryImage {
  id: string;
  url: string;
  alt: string;
  category: "hair" | "color" | "makeup" | "glam" | "photography";
  sort_order: number;
  active: boolean;
  created_at: string;
}

export interface Setting {
  key: string;
  value: string;
}

// Booking flow state
export interface BookingState {
  serviceId: string | null;
  service: Service | null;
  addonIds: string[];
  addons: Service[];
  date: string | null;
  timeSlot: string | null;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  notes: string;
  payInFull: boolean;
  giftCardCode: string;
  giftCardAmount: number;
  policyAcknowledged: boolean;
}

// Cart
export interface CartItem {
  product: Product;
  quantity: number;
}

// Time slot for booking
export interface TimeSlot {
  start: string; // ISO datetime
  end: string;
  label: string; // "10:00 AM"
}
