# JARVIS-1 // Command Center

A dark, tactical, JARVIS-inspired business operations cockpit for running three
businesses — **Xtechs**, **Techtrix**, and **Average Joe's MBA** — from one screen.

Not a movie prop: a real daily operating system for prioritization, follow-up
management, pipeline movement, meeting prep, cross-business review, and fast
note capture, wrapped in a Matrix-adjacent HUD aesthetic.

## Subsystems

| Module | Purpose |
| --- | --- |
| **Command Overview** | Metrics row, live operations network graph, priority queue, today's meetings, follow-up signals, opportunity radar |
| **Today** | Directive (task) queue with P0–P3 command signals and per-business tags |
| **Follow-Up Control** | Overdue / due-today / scheduled contact signals with one-tap "touch +3d / +7d" logging |
| **Engagement Schedule** | Meetings with briefing checklists and prep-readiness bars |
| **Revenue Pipeline** | Four-stage board (Lead → Qualified → Proposal → Negotiation) with win/lose actions and weighted forecast |
| **Content & Events** | Broadcast queue and field events; click status to advance idea → draft → scheduled → live |
| **Weekly Review** | Per-business subsystem report cards plus the Friday review protocol checklist |
| **Quick Capture** | Press `C` anywhere to dump a thought; triage from the inbox later |

## Design language

- Near-black green-tinted surfaces, neon matrix-green accents, amber/red status signals
- Thin borders, corner brackets, terminal microcopy, monospaced metadata labels
- Ambient grid + particle canvas background; animated business network graph centerpiece
- Business identity inside one unified theme: Xtechs (teal), Techtrix (yellow), Average Joe's MBA (warm coral), Shared (gray)
- Readability first: body content in Inter, micro text reserved for labels only, `prefers-reduced-motion` respected

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (design tokens in `src/index.css`)
- State: React context + reducer, persisted to `localStorage` (seeded with sample operator data on first run)
- No backend required

## Run it

```sh
npm install
npm run dev      # dev server
npm run build    # type-check + production build
npm run preview  # serve the production build
```

## Keyboard

- `C` — open Quick Capture from anywhere
- `Enter` — commit a capture; `Esc` — abort
