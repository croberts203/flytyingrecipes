-- Tie-along of the month: everyone ties the same pattern, posts a photo, and hearts their favourites.
-- A round is created automatically the first time anyone opens the tie-along in a new month
-- (a popular beginner/intermediate recipe with a video that hasn't been used before).
-- To choose the fly yourself: update public.tiealong_rounds set fly_id = <id> where month = date_trunc('month', now())::date;

create table if not exists public.tiealong_rounds (
  id bigint generated always as identity primary key,
  month date not null unique,              -- first day of the month
  fly_id bigint not null references public.flies(id) on delete restrict,
  blurb text,
  created_at timestamptz not null default now()
);
alter table public.tiealong_rounds enable row level security;
create policy "tiealong rounds readable" on public.tiealong_rounds for select using (true);
create policy "tiealong rounds admin write" on public.tiealong_rounds for all
  using ((select private.is_admin())) with check ((select private.is_admin()));

create table if not exists public.tiealong_entries (
  id bigint generated always as identity primary key,
  round_id bigint not null references public.tiealong_rounds(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  photo_path text not null,
  caption text check (char_length(caption) <= 280),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  unique (round_id, user_id)
);
create index if not exists tiealong_entries_round on public.tiealong_entries (round_id);
alter table public.tiealong_entries enable row level security;
create policy "tiealong entries readable" on public.tiealong_entries for select
  using (not hidden or user_id = (select auth.uid()) or (select private.is_admin()));
-- Only into this month's round, only your own photo folder.
create policy "tiealong entries insert own" on public.tiealong_entries for insert
  with check (user_id = (select auth.uid())
    and split_part(photo_path, '/', 1) = (select auth.uid())::text
    and round_id = (select r.id from public.tiealong_rounds r where r.month = date_trunc('month', now())::date));
create policy "tiealong entries delete own or admin" on public.tiealong_entries for delete
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "tiealong entries admin hide" on public.tiealong_entries for update
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Hearts. Not readable directly; counts come from tiealong_current().
create table if not exists public.tiealong_votes (
  entry_id bigint not null references public.tiealong_entries(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (entry_id, user_id)
);
alter table public.tiealong_votes enable row level security;
create policy "tiealong votes insert own" on public.tiealong_votes for insert with check (user_id = (select auth.uid()));
create policy "tiealong votes delete own" on public.tiealong_votes for delete using (user_id = (select auth.uid()));

-- This month's round (created on first call) and its entries with heart counts, newest round first.
create or replace function public.tiealong_current()
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  m date := date_trunc('month', now())::date;
  r public.tiealong_rounds;
  me uuid := auth.uid();
  adm boolean := private.is_admin();
begin
  select * into r from public.tiealong_rounds where month = m;
  if not found then
    insert into public.tiealong_rounds (month, fly_id)
    select m, f.id
    from public.flies f
    where f.is_public and f.difficulty in ('beginner', 'intermediate') and f.youtube_url is not null
      and exists (select 1 from public.fly_steps s where s.fly_id = f.id)
      and not exists (select 1 from public.tiealong_rounds t where t.fly_id = f.id)
    order by (select count(*) from public.fly_favorites v where v.fly_id = f.id) desc,
             md5(f.id::text || m::text)
    limit 1
    on conflict (month) do nothing;
    select * into r from public.tiealong_rounds where month = m;
    if not found then return null; end if;
  end if;
  return json_build_object(
    'round', json_build_object('id', r.id, 'month', r.month, 'fly_id', r.fly_id, 'blurb', r.blurb),
    'entries', (
      select coalesce(json_agg(e order by e.votes desc, e.created_at), '[]'::json) from (
        select x.id, x.photo_path, x.caption, x.created_at, x.hidden,
               coalesce(nullif(p.display_name, ''), 'A tyer') as name,
               (x.user_id = me) as mine,
               (select count(*) from public.tiealong_votes v where v.entry_id = x.id) as votes,
               exists (select 1 from public.tiealong_votes v where v.entry_id = x.id and v.user_id = me) as voted
        from public.tiealong_entries x
        left join public.profiles p on p.id = x.user_id
        where x.round_id = r.id and (not x.hidden or x.user_id = me or adm)
          and not exists (select 1 from public.hidden_authors h where h.user_id = me and h.author_id = x.user_id)
      ) e)
  );
end;
$$;

revoke all on function public.tiealong_current() from public;
grant execute on function public.tiealong_current() to anon, authenticated;
