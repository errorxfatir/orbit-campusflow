# Orbit — CampusFlow

**CITE 2026 · University Chaos: Smart Registration & Fee Portal**
Tagline: _Academia of your Own_

A university portal with an editorial paper interface and a midnight dark mode.
Students use it for fees, course registration, date sheets, online exams and
results. Admins use it to run registration windows, challans, exams and results.

The official brief is in [`CITE_2026_Web_Competition.pdf`](CITE_2026_Web_Competition.pdf).
Every rubric line is mapped to a phase and a test in
[`docs/CITE-2026-rubric.md`](docs/CITE-2026-rubric.md).

## Status

| Phase | Scope                                                          | State            |
| ----- | -------------------------------------------------------------- | ---------------- |
| 1     | Dashboard UI, visual identity, responsive shell                | Complete         |
| 2     | Database, seed, auth, roles, fees, Verify Challan, admin challans | Complete      |
| 3     | Course registration, atomic seats, waitlist, drop, load test   | Complete         |
| 4     | Exams, date sheet, clash detection, online MCQ exam            | Complete         |
| 5     | Results, CGPA, admin overview, CSV, screenshots, ZIP           | Complete         |

All screens in the brief are built. The API test suite has 22 tests; `npm test`
in `backend/` runs them against a real PostgreSQL database.

## Stack

Frontend: React 19, Vite, TypeScript, Tailwind CSS v4, React Router, TanStack
Query, Recharts, React Hook Form + Zod, Framer Motion, Lucide icons.

Backend: Node.js, Express 5, TypeScript, PostgreSQL, Prisma 6, Zod, bcrypt, JWT
in an HTTP-only cookie, express-rate-limit.

## Navigation: side menu and orbit

Two navigations show the same pages. Use one or both.

**The side menu** is a column on the left of a desktop screen. It lists the eight
campus pages and the four account pages, each with its key. The button in its top
corner folds it to a rail of icons, and the choice is saved on the device.
**Settings → Navigation → Side menu** does the same from the settings page.

**The orbit** is a full-screen navigator in the header.

- Every header (student, admin, landing) has an **Orbit** button. It opens a
  full-screen navigator over the page. **Settings → Navigation → Orbit navigator**
  hides the button and the ring of pages when you use the side menu instead. On a
  phone the button always stays, because the side menu is hidden there.
- The sphere in the centre is the home page. The other pages sit on rings around
  it and turn slowly; drag the sphere to turn the rings by hand.
- Pages are eight, so they split into two rings of four. The open page is marked
  in rust. The close button, `Esc`, or a backdrop press closes the navigator, and
  picking a page closes it too.
- On phones the inner ring has no room, so the navigator adds a plain two-column
  list of every page under the sphere. Nothing is out of reach with one thumb.
- Keyboard: focus moves into the navigator on open, Tab and Shift+Tab stay inside
  it, and the close button shows a rust ring. Esc, the close button or the browser
  Back button closes it, and focus returns to the **Orbit** button.
- The labels are numbered, and those numbers are keyboard shortcuts. They work
  on any page, with a note for each key. The four account pages have letter keys.
  See **Page keys and key sounds**.
- The student dashboard also keeps a small inline orbit card, so the main pages
  are one tap away without opening the navigator.
- The landing page shows the same orbit with features only: the pages cannot be
  opened before sign-in, so its sphere opens the form instead.

Admin uses the same navigator with eight pages: Students, Courses, Challans,
Reports, Window, Exams, Results and Notices, with Overview at the centre.

The student orbit holds Registration, Courses, Fees, Date sheet, Exams, Results,
Resources and Notices. The side menu adds Transcript, Help and contact, My
profile and Settings under them.

## Page keys and key sounds

Every page carries a key. `0` is the centre page, `1` to `8` are the orbit pages,
and the four account pages take `T` (transcript), `H` (help), `P` (profile) and
`S` (settings).

- Open the orbit and pick a label, or press its number on any page. `0` opens the
  centre page.
- The **1–8 T H P S to open a page** button beside Orbit lists every key and page,
  so the keys can be learned at a glance. Click outside it or press Esc to close.
  The side menu shows the same key next to each page.
- Each key plays one short note. The notes belong to one pentatonic scale, so any
  run of keys makes a melody and no two notes clash. Key `0` is the lowest note,
  key `8` the highest. `T H P S` sit one octave above the numbers. Key `9` has no
  page, but it still plays its note.
- Holding a key down does not repeat the note.
- **Settings → Music → Key sounds** turns the notes off, and saves the choice on
  the device.
- The keys stay quiet while a text field has focus, while the search or the orbit
  is open, and when Ctrl, Alt or Cmd is held.

Code: `frontend/src/components/nav/ShortcutKeys.tsx` (keys on a page),
`OrbitNav.tsx` (keys inside the orbit), `ShortcutSheet.tsx` (the number list) and
`frontend/src/lib/keySound.ts` (the notes).

## Notices

One inbox connects the office and the students.

- **Student, Notices page (08)**: every message for that student, newest first.
  Filters for All and Unread, a New mark on unread ones, and **Mark read** on one
  notice or on all of them. Read state is per student and saved in the database.
- **The bell** in the header shows the live unread count. It lists the five
  newest notices and links to the full page. The bell and the page share one
  query, so the count never differs between them.
- **Admin, Notices page (08)**: write a title and a message, pick **Every
  student**, one **semester** or one **department**, and send. The page shows the
  recipients, the audience and how long ago each notice went out.
- Sending one notice makes one copy per student, so each student keeps their own
  read state. Removing an announcement removes every copy of it, read or not.
- The API creates notices by itself too: a waitlist place, a revised exam date
  and a published result each add one.

![Student notices page with the unread badge in the header](screenshots/41-notices.png)

_Student Notices: the bell in the header carries the unread count._

![Admin notices page with the composer and sent list](screenshots/42-admin-notices.png)

_Admin Notices: one message for a group, with the number of students who got it._

## Timetable, attendance and transcript

- **My courses** now shows a **weekly timetable** built from the classes of the
  courses the student is registered in: Monday to Friday, each class with the
  code, time and room. A course with no class yet is named under the grid.
- The same page shows **attendance** per course: present, late and absent counts,
  a percentage bar, and a **short** mark when a course is under 75%. Late counts
  as present, as most campuses do.
- **Results → Printable transcript** opens a one-page record: student details,
  CGPA, credits, attendance and every published course with marks and grade. The
  print button uses the browser print dialog, so it also saves as a PDF.
- **Admin, Courses** has a **Timetable and attendance** panel under the table.
  The admin picks a course, adds or removes its weekly classes, then picks a date
  and marks each student present, late or absent. Saving the same day again
  replaces the marks for that day.
- The server stops a class that puts two courses in one room at the same time
  (409), and a class whose end time is before its start time (400).

![My courses with the timetable and attendance](screenshots/46-my-courses.png)

_My courses: the weekly timetable and the attendance bar for each course._

![Admin timetable and attendance panel](screenshots/49-admin-timetable.png)

_Admin, Courses: classes on the left, the class list for one day on the right._

![Printable academic transcript](screenshots/47-transcript.png)

_The transcript page prints as it looks on screen._

## Help desk

- **Help and contact** (profile menu → Help and contact) sends a question to the
  campus office. The student sees every question and the answer on the same page.
- The office answers from **Admin, Overview → Help messages**: the message, the
  student and their semester sit together, with a reply box. Each reply also
  creates a notice, so the bell tells the student.
- A student can send 8 questions in 10 minutes; more is refused with a clear
  message.

![Help page with a question and the office reply](screenshots/48-help.png)

_Help and contact: the question and the reply in one thread._

## Accounts

- **Student, My profile**: change your name and department, and change your
  own password (current password, new password of 8 or more characters).
  The roll number and semester stay fixed by the registrar.
- **Admin, Students**: search the directory, flag or clear a fee defaulter, and
  add a new student (name, roll number, email, department, semester). A new
  account starts on the password `Orbit@123`, and the student can change it.

The API rejects a second account with the same email or roll number (409), and a
wrong current password (400).

## Dashboard

- **Today's schedule** is the student's own timetable, not a demo list. It shows
  the classes of the courses the student is registered in for today, with the
  start time, end time, room and the hour the day ends. On a day with no class
  the card shows the next day that has one, so it is never empty.
- Every card opens a real page. **Quick actions** goes to results, the attendance
  card on My courses, the transcript, and the resources library.
- **Today's schedule → View all** opens the weekly timetable. **Academic
  overview → Details** opens the results page.
- **Announcements** shows the three newest real notices, with an unread dot.
  **View all** opens the Notices page.

![Today's schedule from the student's own timetable](screenshots/55-dashboard-timetable.png)

_Today's schedule: three Monday classes from the weekly timetable, with the day
end and the contact hours._

![Today's schedule on a day with no class](screenshots/57-dashboard-next-class-day.png)

_On a free day the card names the next day that has a class and lists it._

![Dashboard with the side menu open](screenshots/51-dashboard-sidebar.png)

_The side menu with its keys, next to the same pages in the orbit._

![Dashboard with the side menu folded to a rail](screenshots/52-sidebar-rail.png)

_Folded: only the icons stay, and the choice is kept after a reload._

## Themes

Two themes share one design system:

- **Paper** — warm off-white surfaces, ink text, one rust accent.
- **Midnight** — the same layout on warm near-black surfaces.

Change it in **Settings → Appearance**, with the **sun / moon button in the
header**, or leave it on **System** to follow the operating system. Every toggle
stays in step with the others. The choice is saved in `localStorage` and applied by a small
script in `index.html` before the first paint, so the wrong theme never flashes.
A switch fades surfaces, borders and text over about 360 ms; the change is skipped
when reduced motion is on.
Both themes cover the landing page, the student pages and the admin console.
Design tokens live in `frontend/src/index.css`; `:root[data-theme='dark']`
overrides the same variables, so no page keeps a hard-coded colour.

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
cd backend && npm test              # 22 API tests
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

## Exams and date sheet

- The date sheet is personalized: only registered courses, sorted by date, with a
  **Print** button and print styles that drop the app chrome.
- Online papers do not appear as room entries. They are listed on **Exams** with
  their window and a **Take exam** action.
- Entry is blocked with *Exam entry blocked: fee unpaid* when the challan is not
  paid, and with *not registered* when the course is not on the student's list.
- The server owns the clock. An attempt stores `startedAt`; the deadline is
  `min(startedAt + duration, closesAt)`. A refresh restores answers and the timer.
- Answers autosave with a debounced PATCH. The answer key never leaves the server
  before submission. At zero the client submits, and a late manual submit gets
  `409 DEADLINE_PASSED` after the server stores the last saved answers.
- Grading happens on submit. Results reach the student only after an admin
  publishes the exam.
- Admins publish the date sheet from **Admin → Exams & date sheet**. Publishing
  runs the clash check and refuses while a room or student-group clash exists;
  editing a published exam marks it revised and notifies students.

## Results and CGPA

Results are computed from published exams only, and only for the signed-in
student. Multiple exams for one course are summed into one course percentage, so
the credit hours count once. Semester GPA is credit-weighted; CGPA runs across
semesters in order. The page shows the grading scale so the numbers are checkable.

## Screenshots

### Paper (light theme)

![Landing page with the orbit of pages](screenshots/22-landing-orbit.png)

_Landing page: the portal pages orbit a sphere you can drag._

![Student dashboard, paper theme](screenshots/24-dashboard-paper.png)

_Student dashboard: fees, schedule, GPA trend and quick actions._

![Admin overview, paper theme](screenshots/26-admin-overview-paper.png)

_Admin overview: live counts from the database, no side menu._

![Orbit navigator over a student page](screenshots/34-orbit-nav-desktop.png)

_The orbit navigator: the sphere is Home, the pages turn around it, and the open
page is marked in rust._

![Orbit navigator on a phone](screenshots/35-orbit-nav-mobile.png)

_On a phone the same navigator adds a full list of pages under the sphere._

![Page shortcut list opened from the header](screenshots/38-page-shortcuts.png)

_The **1–8 to open a page** button lists every number with its page. The open
page is in rust._

![Key sounds switch in Settings](screenshots/40-key-sounds.png)

_**Settings → Music → Key sounds**: one note for each page number, on or off._

### Midnight (dark theme)

![Landing page, midnight theme](screenshots/29-landing-dark.png)

![Student dashboard, midnight theme](screenshots/30-dashboard-dark.png)

![Admin overview, midnight theme](screenshots/32-admin-overview-dark.png)

![Settings with the theme switch](screenshots/33-settings-dark.png)

_Settings → Appearance: Paper, Midnight or System._

![Today's schedule, midnight theme](screenshots/56-dashboard-timetable-dark.png)

_Today's schedule in midnight: the same classes, in the same order._

![Orbit navigator, midnight theme](screenshots/37-orbit-nav-midnight.png)

_The navigator in midnight: the same rings, the same rust marker._

### Other captures

| File | Screen |
| ---- | ------ |
| `01-dashboard.png` | Student dashboard |
| `02-login.png` | Login |
| `03-registration.png` | Course registration |
| `04-my-courses.png` | My courses |
| `05-fees.png` | Fee and challan |
| `06-date-sheet.png` | Printable date sheet |
| `07-exams.png` | Online exams |
| `08-results.png` | Results and CGPA |
| `09-exam-taking.png` | Exam in progress with server timer |
| `10-admin-overview.png` | Admin overview |
| `11-admin-challans.png` | Challan management |
| `12-admin-registrations.png` | Registration reports |
| `13-admin-window.png` | Registration window |
| `14-admin-exams.png` | Exams and date sheet |
| `15-admin-results.png` | Results management |
| `16-verify-challan.png` | Public Verify Challan |
| `21-search-palette.png` | Command palette search |
| `23-landing-mobile.png` | Landing page on a phone (paper) |
| `25-dashboard-paper-mobile.png` | Dashboard on a phone (paper) |
| `27-admin-courses-paper.png` | Course management (paper) |
| `28-fees-paper.png` | Fee and challan (paper) |
| `31-dashboard-dark-mobile.png` | Dashboard on a phone (midnight) |
| `36-admin-no-sidebar.png` | Admin console with the orbit header only |
| `38-page-shortcuts.png` | Page shortcut list in the header (student) |
| `39-page-shortcuts-admin.png` | Page shortcut list in the header (admin) |
| `40-key-sounds.png` | Key sounds switch in Settings → Music |
| `41-notices.png` | Student Notices page (paper) |
| `42-admin-notices.png` | Admin Notices composer (paper) |
| `43-admin-orbit.png` | Admin orbit with all eight pages |
| `46-my-courses.png` | My courses with timetable and attendance |
| `47-transcript.png` | Printable academic transcript |
| `48-help.png` | Help and contact page |
| `49-admin-timetable.png` | Admin timetable and attendance panel |
| `50-admin-overview.png` | Admin overview with help messages |
| `51-dashboard-sidebar.png` | Dashboard with the side menu open |
| `52-sidebar-rail.png` | Side menu folded to a rail |
| `53-no-orbit-menu.png` | Dashboard with the orbit navigator turned off |
| `54-admin-sidebar.png` | Admin console with the side menu |
| `55-dashboard-timetable.png` | Today's schedule card from the real timetable |
| `56-dashboard-timetable-dark.png` | Today's schedule card, midnight theme |
| `57-dashboard-next-class-day.png` | Today's schedule on a free day |

## Grading scale (shown on the Results page)

A+ 4.00 (90+), A 3.75 (85–89), A- 3.50 (80–84), B+ 3.25 (75–79), B 3.00 (70–74),
B- 2.75 (65–69), C+ 2.50 (60–64), C 2.25 (55–59), D 2.00 (50–54), F 0.00 (below 50).

## Project layout

```
backend/
  prisma/schema.prisma   Every table, index and constraint
  prisma/seed.ts         10 students, 2 unpaid, 1 defaulter, admin, 8 courses,
                         a published date sheet with 6 exams, 1 online quiz
                         with 12 questions, demo registrations and one result
  scripts/db-start.ts    Local PostgreSQL without root
  scripts/load-test.ts   The 50-student concurrency proof
  src/lib/academics.ts   Time, clash detection, grading, GPA/CGPA
  src/routes/            auth, fees, courses, registrations, exams, results,
                         notices, help, academics, admin, admin-academic,
                         admin-notices
  test/api.test.ts       14 API tests (auth, fees, roles, challans)
  test/academics.test.ts 8 tests (date sheet, exam entry, grading, GPA, clash)
frontend/src/
  components/            UI primitives, dashboard cards, layout, admin, music
  pages/                 Login, Verify Challan, Dashboard, Registration,
                         My Courses, Fees, Date Sheet, Exams, Take Exam,
                         Results, Notices, Profile, Settings, admin pages
docs/CITE-2026-rubric.md Rubric, API and edge-case checklist
screenshots/             captures used in this README
```

## Known limitations and improvements

- Payments are simulated by design; no gateway is called.
- The online quiz is graded on the server at submit. There is no question bank
  editor in the UI: admins create exams through the API (`POST /api/admin/exams`),
  and the seed ships one 12-question paper.
- Exam dates are date-only values shown in UTC so a browser time zone cannot
  shift them; times are entered as 24-hour strings.
- Music playback is visual only; no audio is streamed.
- The timetable repeats every week. There is no holiday, exam-week or one-off
  cancellation, and a class cannot be moved to one date only. Admins add classes
  one course at a time; there is no drag-and-drop grid.
- Attendance is marked by hand for one date and one course. A student cannot
  ask for leave or ask for a correction from the portal.
- The frontend bundle includes Recharts up front, so first load is heavier than
  needed. Code splitting is the next performance step.
- The database process must be running before the API; `npm run db:start` is step 1.
- There is no public deployment yet. A Node host, a PostgreSQL database and the
  `DATABASE_URL` secret are needed before the portal has a permanent address.
- Notices go to every student, one semester or one department. There is no
  message to one student only.
- Key sounds have one on/off switch in Settings. There is no volume control, and
  the browser must allow audio for the page.
- The side menu is a desktop tool. On a phone it is hidden and the orbit and the
  page keys serve the same pages.
- The demo data comes from the seed script. A fresh database needs
  `npm run db:seed` before the demo accounts and their records exist.
