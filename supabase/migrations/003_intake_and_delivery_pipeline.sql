-- Cadence Ops: End-to-End Creator Intake -> Ops QA -> Discord + Airtable Delivery Pipeline
-- Run in Supabase SQL Editor after 001_creator_ops_schema.sql and 002_burner_fleets_and_snapshots.sql.
-- Safe to run multiple times (idempotent).

-- 1. Extend video_submissions so /submit can write standalone intake rows directly via server-side API
alter table public.video_submissions
  alter column org_id drop not null,
  alter column owner_user_id drop not null,
  alter column campaign_id drop not null,
  alter column creator_id drop not null;

alter table public.video_submissions
  drop constraint if exists video_submissions_qa_status_check;

alter table public.video_submissions
  add constraint video_submissions_qa_status_check
  check (qa_status in ('pending_qa', 'approved', 'revision_requested', 'rejected_duplicate'));

alter table public.video_submissions
  add column if not exists creator_handle text,
  add column if not exists social_handle text,
  add column if not exists client_name text,
  add column if not exists brief_ref text,
  add column if not exists transcript_snippet text,
  add column if not exists video_sha256 text,
  add column if not exists airtable_record_id text,
  add column if not exists review_note text,
  add column if not exists reviewed_at timestamptz,
  add column if not exists idempotency_key text;

create unique index if not exists idx_video_submissions_idempotency
  on public.video_submissions (idempotency_key)
  where idempotency_key is not null;

create index if not exists idx_video_submissions_submitted_at
  on public.video_submissions (submitted_at desc);

create index if not exists idx_video_submissions_sha256
  on public.video_submissions (video_sha256)
  where video_sha256 is not null;

-- 2. Extend webhook_deliveries to store real outbound HTTP responses + replayable payloads
alter table public.webhook_deliveries
  alter column org_id drop not null;

alter table public.webhook_deliveries
  add column if not exists submission_id uuid references public.video_submissions(id) on delete set null,
  add column if not exists request_payload jsonb not null default '{}'::jsonb,
  add column if not exists response_body text,
  add column if not exists retried_from_id uuid references public.webhook_deliveries(id) on delete set null;

create index if not exists idx_webhook_deliveries_created_at
  on public.webhook_deliveries (created_at desc);

create index if not exists idx_webhook_deliveries_submission
  on public.webhook_deliveries (submission_id)
  where submission_id is not null;

-- 3. Explicit least-privilege grants for server-side service_role (no DELETE; anon remains revoked)
grant usage on schema public to service_role;
grant select, insert, update on public.video_submissions, public.webhook_deliveries to service_role;
