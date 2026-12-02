-- Hatch Match (freshwater bug sampling) for Fly Bench.

create table if not exists public.hatch_samples (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  taken_at timestamptz not null default now(),
  taxon_id text not null,
  stage text,
  color text,
  length_mm numeric,
  hook_size text,
  water_type text,
  region text,
  id_source text,          -- ai | key | picked
  confidence text,
  fly_ids bigint[] default '{}',
  conditions jsonb,        -- sky, light, clarity, flow, airF, waterF, rain48
  lat numeric,
  lng numeric,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists hatch_samples_user_taken on public.hatch_samples (user_id, taken_at desc);
alter table public.hatch_samples enable row level security;
create policy "hatch_samples own select" on public.hatch_samples for select using ((select auth.uid()) = user_id);
create policy "hatch_samples own insert" on public.hatch_samples for insert with check ((select auth.uid()) = user_id);
create policy "hatch_samples own update" on public.hatch_samples for update using ((select auth.uid()) = user_id);
create policy "hatch_samples own delete" on public.hatch_samples for delete using ((select auth.uid()) = user_id);

-- Daily photo-ID counter, written only by the bug-id edge function (service role). No client policies.
create table if not exists public.hatch_ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  count integer not null default 0,
  primary key (user_id, day)
);
alter table public.hatch_ai_usage enable row level security;
comment on table public.hatch_ai_usage is 'Hatch Match photo-ID count per user per day. Written only by the bug-id edge function.';
