-- Persist the one-time movement hint across devices without altering quiz or economy data.
alter table public.profiles
  add column if not exists controls_hint_seen boolean not null default false;

create or replace function public.mark_controls_hint_seen()
returns boolean
language plpgsql
security definer
set search_path=public
as $$
begin
  if auth.uid() is null then
    raise exception 'WQ_AUTH_REQUIRED';
  end if;

  update public.profiles
  set controls_hint_seen=true
  where id=auth.uid();

  if not found then
    raise exception 'WQ_PROFILE_REQUIRED';
  end if;

  return true;
end;
$$;

revoke all on function public.mark_controls_hint_seen() from public, anon;
grant execute on function public.mark_controls_hint_seen() to authenticated;
