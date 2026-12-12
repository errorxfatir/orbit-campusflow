# Orbit — CampusFlow

**CITE 2026 · University Chaos: Smart Registration & Fee Portal**
Tagline: _Academia of your Own_

A university portal with a cinematic dark-futurist interface. Students use it for
fees, course registration, date sheets, online exams and results. Admins use it to
run registration windows, challans, exams and results.

The official brief is in [`CITE_2026_Web_Competition.pdf`](CITE_2026_Web_Competition.pdf).
Every rubric line is mapped to a phase and a test in
[`docs/CITE-2026-rubric.md`](docs/CITE-2026-rubric.md). That file is the working
checklist and the demo script.

## Status

| Phase | Scope                                                                 | State       |
| ----- | --------------------------------------------------------------------- | ----------- |
| 1     | Dashboard UI, visual identity, responsive shell                       | Complete    |
| 2     | Authentication, roles, fee and challan module, Verify Challan         | Not started |
| 3     | Course registration, waitlist, concurrency, load test                 | Not started |
| 4     | Exams, date sheet, clash detection, online MCQ exam                   | Not started |
| 5     | Results, CGPA, admin dashboard, CSV, polish, screenshots, ZIP         | Not started |

Only Phase 1 is built. No backend exists yet.

## Stack

Frontend: React 19, Vite, TypeScript, Tailwind CSS v4, React Router, TanStack
Query, Recharts, React Hook Form + Zod, Framer Motion, Lucide icons.

Backend (later phases): Node.js, Express, TypeScript, PostgreSQL, Prisma, Zod,
bcrypt, JWT in HTTP-only cookies.

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL 15 or newer (needed from Phase 2)

## Install and run

```bash
cd frontend
npm install
npm run dev
```

The app runs on http://localhost:3000.

Build and type check:

```bash
cd frontend && npm run build
```

## Project layout

```
backend/                 API and load test (added in Phase 2)
frontend/                React application
  src/
    assets/images/       Optimised hero, quote and album artwork (WebP)
    components/
      brand/             Orbit logo mark and robot mascot (SVG)
      dashboard/         Dashboard cards
      layout/            Sidebar, topbar, mobile header, bottom nav, shell
      music/             Player state and both player layouts
      ui/                Card, Button, Badge primitives
    config/              Navigation definitions
    data/                Mock data for Phase 1
    hooks/               Small shared hooks
    lib/                 Utilities
    pages/               Route screens
docs/                    Rubric map and demo checklist
mockups/                 Reference designs supplied for Phase 1
screenshots/             Submission screenshots (final phase)
.env.example             Environment template
```

## What Phase 1 includes

- Desktop sidebar with the active gradient state, notification counts and the
  Orbit AI entry, plus a bespoke SVG robot mascot.
- Top bar with a search field that answers to Ctrl/Cmd + K, a notification
  dropdown with a real unread count, and a profile menu.
- Cinematic campus hero with a live greeting, parallax artwork and three
  statistic cards.
- Today's schedule timeline, academic overview (CGPA ring plus a semester GPA
  chart with axis labels, a legend and a plain-language caption), quick actions.
- Personal to-do list with add, complete and delete, priority markers, a progress
  bar and persistence in `localStorage`.
- Announcements, upcoming exams with a live countdown, and the motivational card.
- Persistent music player: a glass bar on desktop and a compact card on phones.
  Playback is simulated; every control changes real state and the timer runs.
- Mobile layout with its own content order, fixed bottom navigation and a glowing
  central Orbit button. Checked at 360, 375, 390, 414, 834 and 1440 px.
- Reduced-motion support through the OS setting.

## Data

All dashboard numbers and names are fictional placeholder data in
`frontend/src/data/dashboard.ts`. Phase 2 replaces these exports with API hooks.
Routes for modules that are not built yet show an honest status page instead of
invented data.

## Design tokens

Color, type, radius, elevation and motion values live in `frontend/src/index.css`
under `@theme`. Components use these tokens only, so the interface stays
consistent.

## Planned grading scale

A+ 4.00 (90+), A 3.75 (85–89), A- 3.50 (80–84), B+ 3.25 (75–79), B 3.00 (70–74),
B- 2.75 (65–69), C+ 2.50 (60–64), C 2.25 (55–59), D 2.00 (50–54), F 0.00 (below
50). It will also appear on the results page.

## Known limitations

- No backend, database, login or real fee data yet.
- Music playback is visual only; no audio is streamed.
- The bundle includes Recharts up front, so the first load is larger than it
  needs to be. Code splitting is planned with the results phase.
- Sign out and other auth actions are disabled until Phase 2.
