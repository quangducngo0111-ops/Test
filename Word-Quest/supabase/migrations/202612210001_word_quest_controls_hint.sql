-- Persist one-time movement controls guidance per student across devices.
alter table public.profiles
  add column if not exists controls_hint_seen boolean not null default false;

grant select (controls_hint_seen) on public.profiles to authenticated;

create or replace function public.mark_controls_hint_seen()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare v_updated boolean;
begin
  if auth.uid() is null then
    raise exception 'WQ_AUTH_REQUIRED';
  end if;

  update public.profiles
     set controls_hint_seen = true
   where id = auth.uid()
   returning controls_hint_seen into v_updated;

  if not found then
    raise exception 'WQ_PROFILE_REQUIRED';
  end if;

  return coalesce(v_updated, true);
end;
$$;

revoke all on function public.mark_controls_hint_seen() from public, anon;
grant execute on function public.mark_controls_hint_seen() to authenticated;
