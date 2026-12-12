# Orbit — CampusFlow

**CITE 2026 · University Chaos: Smart Registration & Fee Portal**
Tagline: _Academia of your Own_

A university portal with a cinematic dark-futurist interface. Students use it for
fees, course registration, date sheets, online exams and results. Admins use it to
run registration windows, challans, exams and results.

## Status

| Phase | Scope                         | State         |
| ----- | ----------------------------- | ------------- |
| 1     | Dashboard UI and visual shell | In progress   |
| 2+    | Auth, fees, registration, exams, results, admin | Not started |

Only Phase 1 is in progress. The environment is set up and the dashboard build
starts after the reference mockups are added.

## Stack

Frontend: React 19, Vite, TypeScript, Tailwind CSS v4, React Router,
TanStack Query, Recharts, React Hook Form + Zod, Framer Motion, Lucide icons.

Backend (later phases): Node.js, Express, TypeScript, PostgreSQL, Prisma,
Zod, bcrypt, JWT in HTTP-only cookies.

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL 15 or newer (needed from Phase 2)

## Install and run (frontend)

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
backend/            API (added in Phase 2)
frontend/           React application
  src/
    components/     Reusable UI and dashboard components
    lib/            Utilities and API client
    pages/          Route screens
  public/           Static assets
screenshots/        Submission screenshots (final phase)
.env.example        Environment template
```

## Design tokens

All color, type, radius, elevation and motion values live in
`frontend/src/index.css` under `@theme`. Components use those tokens only, so
the visual identity stays consistent.

## Known limitations (current phase)

- The backend, database and authentication are not built yet.
- The dashboard shows placeholder data until Phase 2 endpoints exist.
