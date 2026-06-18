-- ============================================================
-- Atomic sold-counter increment used during order fulfilment.
-- Called with the service-role key from the web server.
-- ============================================================

create or replace function increment_sold(
  p_ticket_type_id uuid,
  p_qty integer
)
returns void
language sql
as $$
  update ticket_types
    set sold = sold + p_qty
    where id = p_ticket_type_id;
$$;
