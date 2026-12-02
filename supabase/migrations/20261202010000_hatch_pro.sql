-- Hatch Match Pro: subscription entitlements from RevenueCat (web via Stripe, Google Play, App Store).
-- Written only by the revenuecat-webhook edge function (service role). Users can read their own rows.

create table if not exists public.entitlements (
  user_id uuid not null references auth.users(id) on delete cascade,
  entitlement text not null,              -- 'hatch_pro'
  active boolean not null default false,
  expires_at timestamptz,                 -- null = no expiry (lifetime / promo)
  period_type text,                       -- TRIAL | INTRO | NORMAL
  store text,                             -- APP_STORE | PLAY_STORE | RC_BILLING | STRIPE | PROMOTIONAL
  product_id text,
  will_renew boolean,
  updated_at timestamptz not null default now(),
  primary key (user_id, entitlement)
);
alter table public.entitlements enable row level security;
create policy "entitlements own select" on public.entitlements for select using ((select auth.uid()) = user_id);

-- Raw webhook log, also used to skip retried events (RevenueCat resends with the same id).
create table if not exists public.revenuecat_events (
  id text primary key,
  type text,
  app_user_id text,
  payload jsonb,
  received_at timestamptz not null default now()
);
alter table public.revenuecat_events enable row level security;
comment on table public.revenuecat_events is 'RevenueCat webhook log. Written only by the revenuecat-webhook edge function.';

-- True when the signed-in user has an active Hatch Match Pro entitlement right now.
create or replace function public.has_hatch_pro()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.entitlements e
    where e.user_id = (select auth.uid()) and e.entitlement = 'hatch_pro' and e.active
      and (e.expires_at is null or e.expires_at > now())
  );
$$;
revoke execute on function public.has_hatch_pro() from public, anon;
grant execute on function public.has_hatch_pro() to authenticated;

-- The sample log is a Pro feature: new rows need an active entitlement. Old rows stay readable.
drop policy if exists "hatch_samples own insert" on public.hatch_samples;
create policy "hatch_samples own insert (pro)" on public.hatch_samples for insert
  with check ((select auth.uid()) = user_id and public.has_hatch_pro());
