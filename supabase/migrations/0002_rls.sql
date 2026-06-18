-- ============================================================
-- Row Level Security
-- Public web app uses the service-role key on the server only for
-- writes (orders/tickets). The anon key is used for reading published
-- events. Admin/scanner apps act as authenticated staff users.
-- ============================================================

alter table profiles enable row level security;
alter table events enable row level security;
alter table ticket_types enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table tickets enable row level security;
alter table scan_logs enable row level security;

-- Profiles ----------------------------------------------------
drop policy if exists "profiles self read" on profiles;
create policy "profiles self read" on profiles
  for select using (auth.uid() = id or is_admin());

drop policy if exists "profiles admin manage" on profiles;
create policy "profiles admin manage" on profiles
  for all using (is_admin()) with check (is_admin());

-- Events ------------------------------------------------------
drop policy if exists "events public read" on events;
create policy "events public read" on events
  for select using (status = 'published' or is_staff());

drop policy if exists "events admin manage" on events;
create policy "events admin manage" on events
  for all using (is_admin()) with check (is_admin());

-- Ticket types ------------------------------------------------
drop policy if exists "ticket_types public read" on ticket_types;
create policy "ticket_types public read" on ticket_types
  for select using (
    is_staff() or exists (
      select 1 from events e
      where e.id = ticket_types.event_id and e.status = 'published'
    )
  );

drop policy if exists "ticket_types admin manage" on ticket_types;
create policy "ticket_types admin manage" on ticket_types
  for all using (is_admin()) with check (is_admin());

-- Orders / items: staff read only (public writes go via service role)
drop policy if exists "orders staff read" on orders;
create policy "orders staff read" on orders
  for select using (is_staff());

drop policy if exists "order_items staff read" on order_items;
create policy "order_items staff read" on order_items
  for select using (is_staff());

-- Tickets -----------------------------------------------------
drop policy if exists "tickets staff read" on tickets;
create policy "tickets staff read" on tickets
  for select using (is_staff());

drop policy if exists "tickets staff update" on tickets;
create policy "tickets staff update" on tickets
  for update using (is_staff()) with check (is_staff());

-- Scan logs ---------------------------------------------------
drop policy if exists "scan_logs staff read" on scan_logs;
create policy "scan_logs staff read" on scan_logs
  for select using (is_staff());

drop policy if exists "scan_logs staff insert" on scan_logs;
create policy "scan_logs staff insert" on scan_logs
  for insert with check (is_staff());
