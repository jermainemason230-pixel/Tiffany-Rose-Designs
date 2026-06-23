-- ============================================================
-- Tiffany Rose Designs — Initial Schema
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================================
-- Services
-- ============================================================
create table public.services (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('haircuts','color','styling','waxing','makeup')),
  name text not null,
  description text not null default '',
  duration_min integer not null check (duration_min > 0),
  price_base numeric(10,2) not null check (price_base >= 0),
  price_is_starting boolean not null default false,
  deposit_pct integer not null default 10 check (deposit_pct >= 0 and deposit_pct <= 100),
  is_addon boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Availability
-- ============================================================
create table public.availability_template (
  id uuid primary key default gen_random_uuid(),
  day_of_week integer not null check (day_of_week >= 0 and day_of_week <= 6),
  open_time text not null default '10:00',
  close_time text not null default '17:00',
  active boolean not null default true,
  unique (day_of_week)
);

create table public.availability_overrides (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  is_open boolean not null default false,
  custom_open_time text,
  custom_close_time text,
  note text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Bookings
-- ============================================================
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  service_id uuid references public.services(id) on delete set null,
  client_name text not null,
  client_email text not null,
  client_phone text not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending','approved','declined','completed','cancelled','no_show')),
  stripe_customer_id text,
  stripe_payment_method_id text,
  stripe_payment_intent_id text,
  deposit_amount numeric(10,2) not null default 0,
  deposit_captured boolean not null default false,
  paid_in_full boolean not null default false,
  total_amount numeric(10,2) not null default 0,
  gift_card_code text,
  gift_card_amount numeric(10,2) not null default 0,
  notes text,
  policy_acknowledged boolean not null default true,
  created_at timestamptz not null default now()
);

create index on public.bookings (start_at);
create index on public.bookings (status);
create index on public.bookings (client_email);

create table public.booking_addons (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  addon_service_id uuid not null references public.services(id)
);

-- ============================================================
-- Products
-- ============================================================
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  stock integer not null default 0,
  image_url text,
  kind text not null default 'haircare' check (kind in ('haircare','gift_card')),
  shipping_eligible boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Orders
-- ============================================================
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  email text not null,
  items jsonb not null default '[]',
  subtotal numeric(10,2) not null default 0,
  shipping_method text not null default 'pickup' check (shipping_method in ('ship','pickup')),
  shipping_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  stripe_payment_intent_id text,
  status text not null default 'pending'
    check (status in ('pending','processing','shipped','delivered','cancelled')),
  created_at timestamptz not null default now()
);

-- ============================================================
-- Gift Cards
-- ============================================================
create table public.gift_cards (
  code text primary key,
  initial_balance numeric(10,2) not null check (initial_balance > 0),
  current_balance numeric(10,2) not null check (current_balance >= 0),
  purchaser_email text not null,
  recipient_email text,
  recipient_name text,
  message text,
  active boolean not null default false,
  created_at timestamptz not null default now()
);

-- Function to safely deduct gift card balance
create or replace function public.deduct_gift_card(p_code text, p_amount numeric)
returns void
language plpgsql
security definer
as $$
begin
  update public.gift_cards
  set current_balance = greatest(0, current_balance - p_amount)
  where code = p_code and active = true and current_balance >= p_amount;

  if not found then
    raise exception 'Gift card not found, inactive, or insufficient balance';
  end if;
end;
$$;

-- ============================================================
-- Testimonials
-- ============================================================
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  body text not null,
  source text,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Gallery
-- ============================================================
create table public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  alt text not null default '',
  category text not null check (category in ('hair','color','makeup','glam')),
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Settings (key/value store for business config)
-- ============================================================
create table public.settings (
  key text primary key,
  value text not null,
  description text
);

-- ============================================================
-- Row Level Security
-- ============================================================

-- Enable RLS on all tables
alter table public.services enable row level security;
alter table public.availability_template enable row level security;
alter table public.availability_overrides enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_addons enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.gift_cards enable row level security;
alter table public.testimonials enable row level security;
alter table public.gallery_images enable row level security;
alter table public.settings enable row level security;

-- Public read access: services, products, gallery, testimonials
create policy "Public can read active services"
  on public.services for select using (active = true);

create policy "Public can read active products"
  on public.products for select using (active = true);

create policy "Public can read active gallery"
  on public.gallery_images for select using (active = true);

create policy "Public can read featured testimonials"
  on public.testimonials for select using (true);

create policy "Public can read availability template"
  on public.availability_template for select using (true);

create policy "Public can read availability overrides"
  on public.availability_overrides for select using (true);

create policy "Public can read settings"
  on public.settings for select using (true);

-- Public can create bookings and orders (booking flow)
create policy "Public can create bookings"
  on public.bookings for insert with check (true);

create policy "Public can create orders"
  on public.orders for insert with check (true);

create policy "Public can create booking_addons"
  on public.booking_addons for insert with check (true);

-- Admin (authenticated) full access to everything
create policy "Admin full access to services"
  on public.services for all using (auth.role() = 'authenticated');

create policy "Admin full access to availability_template"
  on public.availability_template for all using (auth.role() = 'authenticated');

create policy "Admin full access to availability_overrides"
  on public.availability_overrides for all using (auth.role() = 'authenticated');

create policy "Admin full access to bookings"
  on public.bookings for all using (auth.role() = 'authenticated');

create policy "Admin full access to booking_addons"
  on public.booking_addons for all using (auth.role() = 'authenticated');

create policy "Admin full access to products"
  on public.products for all using (auth.role() = 'authenticated');

create policy "Admin full access to orders"
  on public.orders for all using (auth.role() = 'authenticated');

create policy "Admin full access to gift_cards"
  on public.gift_cards for all using (auth.role() = 'authenticated');

create policy "Admin full access to testimonials"
  on public.testimonials for all using (auth.role() = 'authenticated');

create policy "Admin full access to gallery_images"
  on public.gallery_images for all using (auth.role() = 'authenticated');

create policy "Admin full access to settings"
  on public.settings for all using (auth.role() = 'authenticated');

-- Service role bypass (for server-side API calls)
create policy "Service role bypass bookings"
  on public.bookings for all using (auth.jwt() ->> 'role' = 'service_role');

create policy "Service role bypass gift_cards"
  on public.gift_cards for all using (auth.jwt() ->> 'role' = 'service_role');

create policy "Service role bypass orders"
  on public.orders for all using (auth.jwt() ->> 'role' = 'service_role');
