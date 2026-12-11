-- Creator Ops Control Plane: Production Multi-Tenant Schema + Strict Postgres RLS
-- Integer-cent financial accounting with append-only ledger_entries and SHA-256 idempotency keys.

create extension if not exists pgcrypto;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  slug text not null unique,
  custom_ops_domain text,
  custom_creator_domain text,
  created_at timestamptz not null default now()
);

create table if not exists public.creators (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  handle text not null,
  display_name text not null,
  discord_user_id text,
  email text not null,
  w9_status text not null default 'missing' check (w9_status in ('verified', 'pending', 'missing')),
  payout_rail text not null default 'wise' check (payout_rail in ('wise', 'dots', 'trolley', 'paypal')),
  payout_last4 text,
  streak_days integer not null default 0 check (streak_days >= 0),
  streak_target integer not null default 21 check (streak_target > 0),
  baseline_engagement_rate numeric(6,4) not null default 0.0420,
  created_at timestamptz not null default now(),
  unique (org_id, handle)
);

create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  client_name text not null,
  airtable_record_id text,
  monthly_retainer_cents integer not null default 1500000 check (monthly_retainer_cents >= 0),
  base_rate_cents integer not null default 1000 check (base_rate_cents >= 0),
  streak_bonus_cents integer not null default 30000 check (streak_bonus_cents >= 0),
  min_views_threshold integer not null default 1000 check (min_views_threshold >= 0),
  brief_rules_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.video_submissions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  creator_id uuid not null references public.creators (id) on delete cascade,
  discord_message_id text,
  clip_title text not null,
  video_url text not null,
  live_post_url text,
  duration_seconds integer not null default 30 check (duration_seconds > 0),
  qa_status text not null default 'pending_qa' check (qa_status in ('pending_qa', 'approved', 'revision_requested')),
  qa_flags_json jsonb not null default '[]'::jsonb,
  views integer not null default 0 check (views >= 0),
  likes integer not null default 0 check (likes >= 0),
  comments integer not null default 0 check (comments >= 0),
  shares integer not null default 0 check (shares >= 0),
  engagement_rate numeric(6,4) not null default 0,
  fraud_status text not null default 'clean' check (fraud_status in ('clean', 'hold_for_audit', 'cleared')),
  submitted_at timestamptz not null default now(),
  unique (org_id, discord_message_id)
);

create table if not exists public.payout_batches (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  period_label text not null,
  status text not null default 'draft' check (status in ('draft', 'approved', 'disbursed')),
  total_cents integer not null default 0 check (total_cents >= 0),
  ready_cents integer not null default 0 check (ready_cents >= 0),
  held_cents integer not null default 0 check (held_cents >= 0),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (org_id, period_label)
);

-- Append-only financial ledger: prevents double payouts via unique (org_id, idempotency_key)
create table if not exists public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  batch_id uuid references public.payout_batches (id) on delete set null,
  creator_id uuid not null references public.creators (id) on delete cascade,
  submission_id uuid references public.video_submissions (id) on delete set null,
  entry_type text not null check (entry_type in ('base_video', 'view_milestone', 'streak_bonus', 'adjustment')),
  amount_cents integer not null check (amount_cents >= 0),
  status text not null check (status in ('ready', 'hold_for_audit', 'missing_w9', 'approved', 'paid')),
  hold_reason text,
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  unique (org_id, idempotency_key)
);

-- Indexes for fast org-scoped portal queries
create index if not exists idx_creators_org on public.creators (org_id);
create index if not exists idx_submissions_org_qa on public.video_submissions (org_id, qa_status);
create index if not exists idx_submissions_creator on public.video_submissions (creator_id);
create index if not exists idx_ledger_org_batch on public.ledger_entries (org_id, batch_id);
create index if not exists idx_ledger_creator on public.ledger_entries (creator_id);

-- Strict Row-Level Security (RLS)
alter table public.organizations enable row level security;
alter table public.creators enable row level security;
alter table public.campaigns enable row level security;
alter table public.video_submissions enable row level security;
alter table public.payout_batches enable row level security;
alter table public.ledger_entries enable row level security;

revoke all on public.organizations, public.creators, public.campaigns, public.video_submissions, public.payout_batches, public.ledger_entries from anon;

create policy orgs_owner_all on public.organizations
  for all to authenticated
  using ((select auth.uid()) = owner_user_id)
  with check ((select auth.uid()) = owner_user_id);

create policy creators_owner_all on public.creators
  for all to authenticated
  using ((select auth.uid()) = owner_user_id)
  with check ((select auth.uid()) = owner_user_id);

create policy campaigns_owner_all on public.campaigns
  for all to authenticated
  using ((select auth.uid()) = owner_user_id)
  with check ((select auth.uid()) = owner_user_id);

create policy submissions_owner_all on public.video_submissions
  for all to authenticated
  using ((select auth.uid()) = owner_user_id)
  with check ((select auth.uid()) = owner_user_id);

create policy batches_owner_all on public.payout_batches
  for all to authenticated
  using ((select auth.uid()) = owner_user_id)
  with check ((select auth.uid()) = owner_user_id);

-- Ledger entries are append-only (SELECT + INSERT only; no DELETE)
create policy ledger_owner_select on public.ledger_entries
  for select to authenticated
  using ((select auth.uid()) = owner_user_id);

create policy ledger_owner_insert on public.ledger_entries
  for insert to authenticated
  with check ((select auth.uid()) = owner_user_id);
