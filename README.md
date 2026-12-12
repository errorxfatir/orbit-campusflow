# Orbit — CampusFlow

**CITE 2026 · University Chaos: Smart Registration & Fee Portal**
Tagline: _Academia of your Own_

A university portal with a cinematic dark-futurist interface. Students use it for
fees, course registration, date sheets, online exams and results. Admins use it to
run registration windows, challans, exams and results.

The official brief is in [`CITE_2026_Web_Competition.pdf`](CITE_2026_Web_Competition.pdf).
Every rubric line is mapped to a phase and a test in
[`docs/CITE-2026-rubric.md`](docs/CITE-2026-rubric.md).

## Status

| Phase | Scope                                                          | State            |
| ----- | -------------------------------------------------------------- | ---------------- |
| 1     | Dashboard UI, visual identity, responsive shell                | Complete         |
| 2     | Database, seed, auth, roles, fees, Verify Challan, admin challans | Complete      |
| 3     | Course registration, atomic seats, waitlist, drop, load test   | Core complete    |
| 4     | Exams, date sheet, clash detection, online MCQ exam            | Not started      |
| 5     | Results, CGPA, admin overview, CSV, screenshots, ZIP           | Not started      |

Admin window control, admin registration reports and CSV exist in the API. Their
screens, plus exams and results, are the next work.

## Stack

Frontend: React 19, Vite, TypeScript, Tailwind CSS v4, React Router, TanStack
Query, Recharts, React Hook Form + Zod, Framer Motion, Lucide icons.

Backend: Node.js, Express 5, TypeScript, PostgreSQL, Prisma 6, Zod, bcrypt, JWT
in an HTTP-only cookie, express-rate-limit.

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL is not installed system-wide: the project runs a real PostgreSQL
  server from npm (`embedded-postgres`), so no root access is needed.

## Setup and run

Use three terminals.

```bash
# 1. Database (real PostgreSQL, data kept in backend/.pgdata)
cd backend
npm install
npm run db:start

# 2. API
cd backend
npm run db:push
npm run db:seed
npm run dev            # http://localhost:5000

# 3. Frontend
cd frontend
npm install
npm run dev            # http://localhost:3000
```

The frontend proxies `/api` to the API, so cookies stay first-party.

Any PostgreSQL works too: copy `.env.example` to `backend/.env`, set
`DATABASE_URL`, and skip `db:start`.

### Build and checks

```bash
cd frontend && npm run build        # typecheck + production build
cd backend && npm run typecheck
cd backend && npm test              # 14 API tests
```

## Demo accounts

| Role    | Login                              | Password       | Notes                    |
| ------- | ---------------------------------- | -------------- | ------------------------ |
| Student | `fatir.imtiaz@orbit.edu`           | `Orbit@123`    | Fee paid, can register   |
| Student | `hamza.tariq@orbit.edu`            | `Orbit@123`    | Fee unpaid               |
| Student | `bilal.ahmad@orbit.edu`            | `Orbit@123`    | Fee unpaid, defaulter    |
| Admin   | `admin@orbit.edu`                  | `Orbit@Admin1` | Challan management       |

Roll-number login also works, e.g. `CIIT/SP24/BSCS-0142`.

Paid challan for the public Verify page: `ORB-S5-2026-0001` with code
`ORB-0001-PAID`. Unknown numbers show the invalid result.

## Load test

```bash
cd backend && npm run load-test
```

It creates 50 students with paid challans, opens registration, then fires 50
simultaneous requests at a course with exactly 5 seats. It prints the outcome and
exits non-zero if the result is wrong. Measured result:

```
Registered successfully: 5
Waitlisted:             45
Failed:                 0
Course capacity:        5
Final enrolled count:   5
Overbooked:             0
PASS: exactly 5 seats were given out, no overbooking.
```

Rate limiting is keyed per student, so it cannot hide an overbooking bug.

## Load-handling techniques

1. **Indexes** on `rollNumber`, `email`, `challanNumber`, course `code`,
   `studentId`, `courseId`, `examId` and status columns.
2. **Pagination and filtering** on challans, courses and admin registration lists.
3. **Short-lived caching** of the course list (5 seconds), cleared on any seat
   change.
4. **Rate limiting** on login, payment, verification and registration endpoints.
5. **Lightweight responses** built with Prisma `select`, only fields the page uses.
6. **Conditional seat updates** (`UPDATE … WHERE enrolledCount < totalSeats`) in a
   transaction, which is what prevents overbooking.
7. **Loading, retry and error states** on every data screen, with toasts and
   disabled buttons during requests.

## Grading scale (planned, shown on Results page in Phase 5)

A+ 4.00 (90+), A 3.75 (85–89), A- 3.50 (80–84), B+ 3.25 (75–79), B 3.00 (70–74),
B- 2.75 (65–69), C+ 2.50 (60–64), C 2.25 (55–59), D 2.00 (50–54), F 0.00 (below 50).

## Project layout

```
backend/
  prisma/schema.prisma   All eight tables, indexes and constraints
  prisma/seed.ts         10 students, 2 unpaid, 1 defaulter, admin, 8 courses,
                         6 exams with one clash, 1 quiz with 12 questions
  scripts/db-start.ts    Local PostgreSQL without root
  scripts/load-test.ts   The 50-student concurrency proof
  src/routes/            auth, fees, courses, registrations, admin
  test/api.test.ts       14 API tests
frontend/src/
  components/            UI primitives, dashboard cards, layout, admin, music
  pages/                 Login, Verify Challan, Dashboard, Registration,
                         My Courses, Fees, admin pages
docs/CITE-2026-rubric.md Rubric, API and edge-case checklist
```

## Known limitations

- Exams, date sheet, results and CGPA screens are not built yet (Phases 4–5).
- Admin window and registration-report screens are not built; the API exists.
- Music playback is visual only; no audio is streamed.
- The frontend bundle includes Recharts up front, so first load is heavier than
  needed. Code splitting is planned.
- The database process must be running before the API; `npm run db:start` is step 1.
