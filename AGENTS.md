# Cadence Ops (`creator-ops-control-plane`) — Agent Operating Rules

## Session Start (Mandatory)
1. Read `HANDOFF-OPTION-1-LIVE.md` first (plus `STACK_DECISIONS.md` and `PROJECT_BRIEF.md` if present).
2. Run `git log -n 5 --stat` to inspect recent commits and working-tree state.

## Scope & Guardrails
- Stay strictly inside the active milestone described in `HANDOFF-OPTION-1-LIVE.md`.
- Do NOT install Phase 2 tools from `STACK_DECISIONS.md` or add unrequested features.
- Never read, print, copy, or commit `.env` files, API keys, service role keys, or webhook secrets.
- Keep the Coolors-verified WCAG AA/AAA `60-30-10` Clean White + Slate + Deep Cobalt (`#1D4ED8`) design system and non-decorative sans `H1 -> H2 -> P` typography across `/`, `/submit`, `/app`, and `/portal`.
- Never send external outreach, emails, or DMs automatically.

## Session End (Mandatory)
1. Run `npm test` and `npm run build` and confirm both pass cleanly.
2. Update `HANDOFF-OPTION-1-LIVE.md` with what changed, current test/build status, and the exact next milestone step.
3. Commit and push cleanly to `main` (unless instructed otherwise).
