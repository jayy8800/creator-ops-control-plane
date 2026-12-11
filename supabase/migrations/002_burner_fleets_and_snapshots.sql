-- Cadence Ops (Option A) Production Schema Extension
-- Decouples legal_payees -> social_accounts (burner farms) -> live_posts -> post_metric_snapshots
-- Adds 2026 OBBBA $2,000 Federal / $600 State tax thresholds, W-8BEN expiry, R2 archival, Spark Ads expiry, and webhook_deliveries

create table if not exists public.legal_payees (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  legal_name text not null,
  primary_handle text not null,
  tax_form_type text not null default 'none' check (tax_form_type in ('w9', 'w8ben', 'w8bene', 'none')),
  tax_form_status text not null default 'missing' check (tax_form_status in ('verified', 'pending', 'missing', 'expired')),
  tax_form_expires_at timestamptz,
  tin_verified boolean not null default false,
  payout_rail text not null default 'dots' check (payout_rail in ('dots', 'wise', 'trolley')),
  payout_last4 text not null default '0000',
  ytd_paid_cents integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  legal_payee_id uuid not null references public.legal_payees(id) on delete cascade,
  platform text not null check (platform in ('tiktok', 'instagram', 'youtube')),
  handle text not null,
  account_owner text not null default 'agency_farm' check (account_owner in ('creator', 'agency_farm')),
  health_status text not null default 'active' check (health_status in ('warming', 'active', 'shadowbanned', 'banned')),
  device_tag text,
  rolling_10_eng_rate numeric(6,5) not null default 0.045,
  created_at timestamptz not null default now(),
  unique (org_id, platform, handle)
);

create table if not exists public.live_posts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  campaign_id uuid references public.campaigns(id) on delete set null,
  social_account_id uuid not null references public.social_accounts(id) on delete restrict,
  legal_payee_id uuid not null references public.legal_payees(id) on delete restrict,
  discord_channel_id text,
  discord_message_id text,
  r2_object_key text not null,
  video_sha256 text not null,
  post_url text,
  spark_code text,
  spark_expires_at timestamptz,
  attribution_window_days integer not null default 14,
  status text not null default 'ingested' check (
    status in (
      'ingested',
      'qa_pending',
      'revision_requested',
      'approved_to_post',
      'live_tracking',
      'locked_verified',
      'hold_for_audit',
      'missing_or_privated'
    )
  ),
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.post_metric_snapshots (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  live_post_id uuid not null references public.live_posts(id) on delete cascade,
  source text not null check (source in ('viral_app', 'shortimize', 'manual_audit')),
  views bigint not null default 0,
  views_4h_delta bigint not null default 0,
  likes bigint not null default 0,
  comments bigint not null default 0,
  shares bigint not null default 0,
  is_lock_snapshot boolean not null default false,
  captured_at timestamptz not null default now()
);

create table if not exists public.webhook_deliveries (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  provider text not null check (provider in ('discord', 'airtable', 'viral_app', 'shortimize', 'dots', 'wise')),
  event_type text not null,
  idempotency_key text not null,
  http_status integer not null,
  status text not null check (status in ('delivered', 'failed', 'replayed')),
  latency_ms integer not null default 0,
  payload_summary text not null,
  next_retry_at timestamptz,
  created_at timestamptz not null default now(),
  unique (org_id, provider, idempotency_key)
);

-- Indexes for fast Friday close, duplicate hash checks, and Spark Ads expiry radar
create index if not exists idx_legal_payees_org on public.legal_payees (org_id);
create index if not exists idx_social_accounts_payee on public.social_accounts (org_id, legal_payee_id);
create index if not exists idx_live_posts_hash on public.live_posts (org_id, video_sha256);
create index if not exists idx_live_posts_spark on public.live_posts (org_id, spark_expires_at) where spark_code is not null;
create index if not exists idx_snapshots_post_time on public.post_metric_snapshots (live_post_id, captured_at desc);
create index if not exists idx_webhook_deliveries_org on public.webhook_deliveries (org_id, created_at desc);

-- Strict Row-Level Security (authenticated workspace owners only; anon revoked)
alter table public.legal_payees enable row level security;
alter table public.social_accounts enable row level security;
alter table public.live_posts enable row level security;
alter table public.post_metric_snapshots enable row level security;
alter table public.webhook_deliveries enable row level security;

revoke all on public.legal_payees, public.social_accounts, public.live_posts, public.post_metric_snapshots, public.webhook_deliveries from anon;

create policy "legal_payees_org_owner" on public.legal_payees
  for all to authenticated
  using (exists (select 1 from public.organizations o where o.id = org_id and o.owner_user_id = (select auth.uid())))
  with check (exists (select 1 from public.organizations o where o.id = org_id and o.owner_user_id = (select auth.uid())));

create policy "social_accounts_org_owner" on public.social_accounts
  for all to authenticated
  using (exists (select 1 from public.organizations o where o.id = org_id and o.owner_user_id = (select auth.uid())))
  with check (exists (select 1 from public.organizations o where o.id = org_id and o.owner_user_id = (select auth.uid())));

create policy "live_posts_org_owner" on public.live_posts
  for all to authenticated
  using (exists (select 1 from public.organizations o where o.id = org_id and o.owner_user_id = (select auth.uid())))
  with check (exists (select 1 from public.organizations o where o.id = org_id and o.owner_user_id = (select auth.uid())));

create policy "post_metric_snapshots_org_owner" on public.post_metric_snapshots
  for all to authenticated
  using (exists (select 1 from public.organizations o where o.id = org_id and o.owner_user_id = (select auth.uid())))
  with check (exists (select 1 from public.organizations o where o.id = org_id and o.owner_user_id = (select auth.uid())));

create policy "webhook_deliveries_org_owner" on public.webhook_deliveries
  for all to authenticated
  using (exists (select 1 from public.organizations o where o.id = org_id and o.owner_user_id = (select auth.uid())))
  with check (exists (select 1 from public.organizations o where o.id = org_id and o.owner_user_id = (select auth.uid())));
