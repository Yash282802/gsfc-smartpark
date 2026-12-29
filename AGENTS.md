# SmartPark Agent Coordination

## Goal
Working GSFC SmartPark demo (Next.js, `smart-park/`). P0 first.

## Stack (decided)
- Next.js App Router + TypeScript (`smart-park/`)
- CSS Modules/global tokens in `src/app/globals.css` (no Tailwind in app code; design refs are Tailwind-only)
- Local JSON-backed store in `src/lib/store.ts` (`smart-park/data/db.json`, gitignored)

## Shared rules
- Keep PRD terms: **Reserved Parking** vs **Quick Parking**. Use **slot** (not spot).
- Status colors only for availability/verification.
- Run `npm run lint` in `smart-park/` before handoff.

## Status board
| Area | Owner | Status | Notes |
|---|---|---|---|
| Coordination/docs | opencode | done | AGENTS.md + CLAUDE.md |
| Design tokens + base UI | opencode | done | globals, landing, login |
| Data model + seed store | opencode | done | 5 locations, R/Q slots, JSON store |
| Auth (demo role-based) | opencode | done | cookie session, role redirects, demo accounts |
| Booking APIs | opencode | done | reserve/quick + overlap/pool checks + cancel/detail |
| Dashboard shell/layout | opencode | done | AppShell + logout |
| Student/staff dashboard | opencode | done | stats, availability, actions, recent bookings |
| Interactive campus map + slot selection | opencode | done | location markers + slot grid + legend |
| Reserve/Quick UI flows | opencode | done | wired to APIs |
| QR pass + security scan/verify | opencode | done | QR pass page + security verify/check-in/out/reject |
| Admin management | opencode | done | overview + slot block/unblock |
| Vehicles/notifications | opencode | done | vehicle registration + notifications |

## Handoff log
- opencode: scaffolded base (tokens/store/auth/APIs/landing/login).
- opencode: completed remaining P0/P1 (dashboard, map, reserve/quick flows, bookings/vehicles/notifications, QR pass, security, admin). `npm run lint` + `npx tsc --noEmit` pass.
