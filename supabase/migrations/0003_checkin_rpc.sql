-- ============================================================
-- Atomic check-in RPC used by the scanner app.
-- Returns the scan result and the ticket/event context so the
-- scanner can render a useful message even when batching offline
-- scans on reconnect.
-- ============================================================

create or replace function check_in_ticket(
  p_ticket_code text,
  p_event_id uuid default null,
  p_device_id text default null,
  p_scanned_at timestamptz default now()
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_ticket tickets%rowtype;
  v_result scan_result;
  v_event_title text;
  v_type_name text;
begin
  if not is_staff() then
    raise exception 'not authorized';
  end if;

  select * into v_ticket from tickets where ticket_code = p_ticket_code for update;

  if not found then
    v_result := 'invalid';
    insert into scan_logs(ticket_id, ticket_code, event_id, scanned_by, result, device_id, scanned_at)
    values (null, p_ticket_code, p_event_id, auth.uid(), v_result, p_device_id, p_scanned_at);
    return jsonb_build_object('result', v_result, 'ticket_code', p_ticket_code);
  end if;

  if p_event_id is not null and v_ticket.event_id <> p_event_id then
    v_result := 'wrong_event';
  elsif v_ticket.status = 'used' then
    v_result := 'already_used';
  elsif v_ticket.status = 'void' then
    v_result := 'invalid';
  else
    v_result := 'valid';
    update tickets
      set status = 'used',
          checked_in_at = p_scanned_at,
          checked_in_by = auth.uid()
      where id = v_ticket.id;
  end if;

  insert into scan_logs(ticket_id, ticket_code, event_id, scanned_by, result, device_id, scanned_at)
  values (v_ticket.id, p_ticket_code, v_ticket.event_id, auth.uid(), v_result, p_device_id, p_scanned_at);

  select title into v_event_title from events where id = v_ticket.event_id;
  select name into v_type_name from ticket_types where id = v_ticket.ticket_type_id;

  return jsonb_build_object(
    'result', v_result,
    'ticket_code', v_ticket.ticket_code,
    'attendee_name', v_ticket.attendee_name,
    'event_title', v_event_title,
    'ticket_type', v_type_name,
    'checked_in_at', v_ticket.checked_in_at
  );
end;
$$;
