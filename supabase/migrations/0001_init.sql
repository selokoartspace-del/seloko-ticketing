-- ============================================================
-- Seloko Artspace - Initial schema
-- ============================================================

create extension if not exists "pgcrypto";

-- Enums -------------------------------------------------------
do $$ begin
  create type event_status as enum ('draft', 'published', 'ended');
exception when duplicate_object then null; end $$;

do $$ begin
  create type order_status as enum ('pending', 'paid', 'expired', 'cancelled', 'failed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type ticket_status as enum ('valid', 'used', 'void');
exception when duplicate_object then null; end $$;

do $$ begin
  create type user_role as enum ('admin', 'scanner');
exception when duplicate_object then null; end $$;

do $$ begin
  create type scan_result as enum ('valid', 'already_used', 'invalid', 'wrong_event');
exception when duplicate_object then null; end $$;

-- Profiles (staff: admin + scanner) ---------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role user_role not null default 'scanner',
  created_at timestamptz not null default now()
);

-- Events ------------------------------------------------------
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  category text,
  venue text,
  address text,
  city text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  banner_url text,
  gallery jsonb default '[]'::jsonb,
  organizer text,
  status event_status not null default 'draft',
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_events_status on events(status);
create index if not exists idx_events_starts_at on events(starts_at);

-- Ticket types ------------------------------------------------
create table if not exists ticket_types (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  name text not null,
  description text,
  price integer not null default 0 check (price >= 0),
  quota integer not null default 0 check (quota >= 0),
  sold integer not null default 0 check (sold >= 0),
  max_per_order integer not null default 10,
  sales_start timestamptz,
  sales_end timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_ticket_types_event on ticket_types(event_id);

-- Orders ------------------------------------------------------
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  event_id uuid not null references events(id),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  status order_status not null default 'pending',
  subtotal integer not null default 0,
  fees integer not null default 0,
  total integer not null default 0,
  snap_token text,
  snap_redirect_url text,
  payment_type text,
  paid_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_orders_status on orders(status);
create index if not exists idx_orders_event on orders(event_id);

-- Order items -------------------------------------------------
create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  ticket_type_id uuid not null references ticket_types(id),
  quantity integer not null check (quantity > 0),
  unit_price integer not null,
  subtotal integer not null
);
create index if not exists idx_order_items_order on order_items(order_id);

-- Tickets -----------------------------------------------------
create table if not exists tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_code text not null unique,
  order_id uuid not null references orders(id) on delete cascade,
  ticket_type_id uuid not null references ticket_types(id),
  event_id uuid not null references events(id),
  attendee_name text,
  status ticket_status not null default 'valid',
  checked_in_at timestamptz,
  checked_in_by uuid references profiles(id),
  created_at timestamptz not null default now()
);
create index if not exists idx_tickets_code on tickets(ticket_code);
create index if not exists idx_tickets_event on tickets(event_id);
create index if not exists idx_tickets_order on tickets(order_id);

-- Scan logs ---------------------------------------------------
create table if not exists scan_logs (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid references tickets(id) on delete set null,
  ticket_code text not null,
  event_id uuid references events(id),
  scanned_by uuid references profiles(id),
  result scan_result not null,
  device_id text,
  scanned_at timestamptz not null default now()
);
create index if not exists idx_scan_logs_event on scan_logs(event_id);

-- updated_at trigger -----------------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_events_updated on events;
create trigger trg_events_updated before update on events
  for each row execute function set_updated_at();

drop trigger if exists trg_orders_updated on orders;
create trigger trg_orders_updated before update on orders
  for each row execute function set_updated_at();

-- Helper: current user role ----------------------------------
create or replace function current_role_name()
returns user_role as $$
  select role from profiles where id = auth.uid();
$$ language sql security definer stable;

create or replace function is_admin()
returns boolean as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$ language sql security definer stable;

create or replace function is_staff()
returns boolean as $$
  select exists (select 1 from profiles where id = auth.uid());
$$ language sql security definer stable;
