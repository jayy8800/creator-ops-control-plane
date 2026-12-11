# Cadence Ops: Stack Decisions & Verified Target Agency Tooling

Saved as canonical architecture and ICP reference. **Do NOT install Phase 2 tools until after the first paying client.** Keep active code strictly scoped to Option 1 right now.

## 1. Chosen Build Stack (Researched)

### Active Now (v1 Demo / Option 1 — Implemented)
- **Core stack:** Next.js 15, TypeScript, Tailwind CSS 4, Vercel, Supabase (Postgres + RLS + `video_submissions` and `webhook_deliveries` tables), Zod, Vitest.
- **v1 integrations:** Direct Discord webhook (`DISCORD_WEBHOOK_URL`) + Airtable Personal Access Token (`AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID`, `AIRTABLE_TABLE_NAME`).
- **Reliability pattern:** Idempotent `video_submissions` intake + `webhook_deliveries` log storing exact HTTP status, latency, timestamp, and replayable `request_payload` for real Retry.

### Phase 2 (Add ONLY After First Paying Client)
- **Intake & large video uploads:** `react-hook-form` + Uppy to Cloudflare R2 (plus RJSF / Docling if needed; Formbricks as fallback).
- **Contracts & W-9 / creator agreements:** Documenso.
- **Multi-client OAuth & integrations:** Nango + official MCPs (Slack, HubSpot, Airtable, Google Workspace); Activepieces as alternative.
- **Background jobs & retries:** Trigger.dev and Supabase Queues/Cron (Vercel Workflow as alternative).
- **Outbound webhooks:** Svix.
- **Testing & monitoring:** Vitest, Playwright, pgTAP, Sentry, PostHog.

### Avoid / License & Security Cautions
- **Do NOT use Composio** (disclosed credential security breach in May 2026).
- **Do NOT treat Cal.com as open-source** (closed source in April 2026).
- **Source-available (not MIT/Apache):** Nango, n8n, Inngest, Typebot, and Outline have source-available licenses that restrict reselling them as hosted services.

## 2. What Target Creator Agencies Actually Use (Verified Scan)
Use these real tools for copy, sample data, and connection labels in Cadence Ops:
- **Public creator intake (biggest manual-ops wedge):**
  - Google Forms: Apollo Commerce (4 separate forms)
  - Tally: Agniverse Media (2 forms)
  - Typeform: For You Advertising, Media Engineered
  - Framer forms: Playkit, Masterhooks
- **Internal ops & comms:** Google Workspace (all 15 agencies), Discord, Airtable, Monday, Google Drive, HubSpot, Klaviyo, Reacher, Cruva.
- **Skip as targets (already built custom in-house portals):**
  - inBeat (`ugc.inbeat.agency/apply` — "Pool")
  - Somerce (`app.somerce.com`)
