-- Watchtower: a closed lunch place is not a broken one (23 Dec 2026).
-- Lunch marks places as `closed` (their page says so) or `holiday` (no menu on a red day or in
-- the Christmas stretch). This check ignored both, so Pier 11 showed as down and Uni3 as late.
-- Replaces ops.eval_menus from 20261123130000_ops_status_checker.sql.
-- Applied to the shared Supabase project (gillefeeling) on 23 Dec 2026.
CREATE OR REPLACE FUNCTION ops.eval_menus(body jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO 'ops', 'public', 'extensions', 'pg_temp'
AS $function$
declare p jsonb; sthlm timestamp := now() at time zone 'Europe/Stockholm'; today text := to_char(sthlm, 'YYYY-MM-DD');
  hhmm text := to_char(sthlm, 'HH24:MI'); weekday boolean := extract(isodow from sthlm) <= 5;
  prob text; st text; det text; n_daily int := 0; n_ok int := 0; n_bad int := 0;
begin
  for p in select * from jsonb_array_elements(body->'places') loop
    continue when p->>'kind' is distinct from 'daily';
    n_daily := n_daily + 1;
    prob := p->>'problem';
    -- Closed and holiday are normal states, decided by Lunch (scripts/closures.mjs), not faults.
    -- 1. Their page says they are closed today.
    if p->'closed'->>'note' is not null and p->>'menuDate' = today then
      st := 'up'; det := 'Closed: ' || (p->'closed'->>'note') || coalesce(' (back ' || (p->'closed'->>'until') || ')', '');
    -- 2. No menu on a red day or in the Christmas stretch (ends after Trettondagen, 6 January).
    elsif p->'holiday'->>'date' = today and p->>'menuDate' is distinct from today then
      st := 'up'; det := 'No menu, probably closed for the holidays';
    -- 3. Ordinary days.
    elsif prob like today || ': %' and prob not like '%page read, but no menu for today%' then
      st := 'down'; det := 'Failing: ' || substr(prob, length(today) + 3);
    elsif p->>'menuDate' = today and prob is null then
      st := 'up'; det := 'Today''s menu read ' || to_char((p->>'readAt')::timestamptz at time zone 'Europe/Stockholm', 'HH24:MI');
    elsif weekday and hhmm >= '11:00' then
      st := 'warn'; det := 'Late: no menu for today yet';
    elsif not weekday then st := 'up'; det := 'Weekend';
    else st := 'up'; det := 'Waiting for today''s menu';
    end if;
    if st = 'up' then n_ok := n_ok + 1; else n_bad := n_bad + 1; end if;
    perform ops.put('source|lunch|' || (p->>'name'), st, det, p->>'url');
  end loop;
  perform ops.put('lunch:menus', case when n_bad = 0 then 'up' else 'warn' end,
    case when weekday then n_ok || ' of ' || n_daily || ' daily menus fine' else 'Weekend' end);
end $function$;
