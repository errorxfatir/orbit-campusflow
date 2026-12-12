# CITE 2026 rubric map

Source: `CITE_2026_Web_Competition.pdf` (8 pages, 100 marks, 180 minutes).
This file turns the official rubric into work items, phases and evidence. Update
the "State" column as each item is built and tested. It is also the demo script.

Tie-break order: registration score, then fee score, then UI score. Build in that
order.

## Rubric

| #   | Marking area (marks)                          | What judges check                                                                 | Phase | State   |
| --- | --------------------------------------------- | --------------------------------------------------------------------------------- | ----- | ------- |
| 1   | Authentication and roles (10)                 | bcrypt hashes, JWT login, protected API, student/admin page split, logout          | 2     | Done (7 tests) |
| 2   | Fee module and fraud prevention (20)          | Challan view, simulated pay, unique number, no double pay, Verify Challan, admin reject | 2     | Done (7 tests) |
| 3   | Course registration (25)                      | 5 eligibility rules, no overbooking, waitlist + auto-promotion, drop, credit limit  | 3     | Done + load test |
| 4   | Exam and date sheet (10)                      | clash detection, personalized printable date sheet, publish/revised, timer, auto-submit, auto-grade, fee/tax eligibility | 4 | Done (8 tests) |
| 5   | Results and CGPA (5)                          | published results only, credit-weighted GPA/CGPA, own results only                 | 5     | Done |
| 6   | Admin dashboard (5)                           | 4 stats, course CRUD, window control, registrations per course, CSV                | 5     | Done |
| 7   | Registration-day load (10)                    | 3+ techniques explained, load test prints exactly 5                                | 3 + 6 | Done |
| 8   | UI and user experience (10)                   | responsive, clear messages, loading and error states                               | 1–6   | Done (16 screenshots) |
| 9   | Code quality, README, explanation (5)         | clean structure, runnable package, README, team can explain choices                | 1–6   | Done |

UI is worth 10 marks, so keep every page usable on a phone and never leave a
blank screen. Phase 1 already delivers the shell, tokens and dashboard.

## Required pages

| Page                      | Required by brief | Phase |
| ------------------------- | ----------------- | ----- |
| Login                     | Public            | 2     |
| Verify Challan            | Public            | 2     |
| Student Dashboard         | Student           | 1 done, fee data in 2 |
| Fee and Challan           | Student           | 2     |
| Course Registration       | Student           | 3     |
| My Courses                | Student           | 3     |
| My Date Sheet             | Student           | 4 done |
| Take Exam                 | Student           | 4 done |
| My Results                | Student           | 5 done |
| Admin Dashboard           | Admin             | 5 done |
| Manage Courses            | Admin             | 5 done |
| Challan Management        | Admin             | 2     |
| Student Management        | Admin             | 5 done |
| Registration Window       | Admin             | 3     |
| Registration Reports      | Admin             | 3     |
| Manage Exams and Date Sheet | Admin           | 4     |
| Results Management        | Admin             | 5     |

The project plan uses separate Registration Window and Registration Reports
pages. The brief allows them to be one page; both pages are a superset and stay.

## API routes (minimum, from brief section 8)

| Route                              | Phase | Notes |
| ---------------------------------- | ----- | ----- |
| `POST /api/auth/login`             | 2     | Sets an HTTP-only JWT cookie |
| `GET /api/auth/me`                 | 2     | Session restore |
| `GET /api/fees/my-challan`         | 2     | Current semester challan |
| `POST /api/fees/pay/:challanId`    | 2     | Idempotent simulated payment |
| `GET /api/fees/verify/:challanNumber` | 2  | `?code=` query; rate limited |
| `GET /api/courses`                 | 3     | Cache 5 s, pagination, filters |
| `POST /api/registrations`          | 3     | Atomic seat claim |
| `DELETE /api/registrations/:id`    | 3     | Drop + promote waitlist |
| `GET /api/registrations/my`        | 3     | Enrolled and waitlisted |
| `GET /api/results/my`              | 5     | Published only |
| `GET /api/results/cgpa`            | 5     | Semester GPA and CGPA |
| `POST /api/admin/exams`            | 4     | Clash check runs here |
| `PATCH /api/admin/window`          | 3     | Open or close |
| `GET /api/admin/stats`             | 5 done | Summary cards, clashes, nearly-full courses |
| `GET /api/exams/datesheet/my`      | 4     | Personalized, sorted |
| `POST /api/exams/:id/start`        | 4     | Server records `startedAt` |
| `POST /api/exams/:id/submit`       | 4     | Deadline enforced |
| `PATCH /api/admin/datesheet/publish` | 4   | Refuses on clash |
| `PATCH /api/admin/results/publish` | 5     | Publishes one exam |

## Load-handling techniques (6, brief needs 3)

1. Database indexes on `rollNumber`, `email`, `challanNumber`, `course.code`,
   `registration.studentId/courseId`, `examAttempt.studentId/examId`.
2. Pagination and filtering on courses, students, challans, registrations.
3. Short-lived course-list cache (5 s, invalidated on seat change).
4. Rate limiting on `/api/auth/login` and `/api/registrations`.
5. Lightweight responses: selection of only the fields each page needs.
6. Staggered registration slots by roll-number range, shown to the student and
   enforced on the server.
7. Loading, retry and error states in the UI.

Staggered slots are a bonus technique from the brief. Implement after the five
required techniques are working.

## Load test acceptance

- 1 course, exactly 5 seats, 50 eligible students with paid fees, window open.
- Fire 50 concurrent `POST /api/registrations`.
- Print: registered, waitlisted, failed, final `enrolledCount`.
- Expected: `registered 5`, `waitlisted 45`, `overbooked 0`.
- Rate limiting must not be the reason the other 45 fail. Use distinct users and
  prove the database guard holds.

## Decisions to keep consistent

### Auth

- bcrypt (cost 12) hashes. JWT in an HTTP-only, SameSite=Lax cookie, 7 day expiry.
  `GET /api/auth/me` restores the session after a refresh. Logout clears the
  cookie server-side.
- Backend checks the role on every admin route. The frontend guard is a
  convenience, not the security boundary.

### Fees

- Payment runs inside a transaction with a conditional update:
  `UPDATE challans SET status='paid' WHERE id=$1 AND status='generated'`.
  Zero rows updated means already paid, so a repeat click or refresh returns the
  existing receipt and never duplicates a payment.
- Verification code: random 10 characters, uppercase, unique index.

### Registration

- Seat claim is one transaction: conditional `UPDATE courses SET enrolledCount =
  enrolledCount + 1 WHERE id=$1 AND enrolledCount < totalSeats` plus the
  registration insert. A zero-row update means full, so the student is offered
  the waitlist.
- Waitlist position: `MAX(position) + 1` per course inside the same transaction,
  unique on `(courseId, studentId)` for active rows.
- Credit limit: 18, checked against the sum of registered course credits in the
  same transaction.

### Results

- Exams produce attempts. Results are generated from graded attempts.
- A course grade is **not** counted once per exam. For each course, sum the marks
  and totals of its published exams, then grade that percentage once.
- Semester GPA = Σ(course grade points × course credit hours) / Σ(credit hours)
  over published courses in that semester. CGPA uses all published semesters.
- When an admin edits a mark, affected result rows are recalculated and the GPA
  and CGPA endpoints recompute from source rows. No stored GPA to drift.

### Grading scale (also shown on the results page)

| Marks % | Grade | Points |
| ------- | ----- | ------ |
| 90–100  | A+    | 4.00   |
| 85–89   | A     | 3.75   |
| 80–84   | A-    | 3.50   |
| 75–79   | B+    | 3.25   |
| 70–74   | B     | 3.00   |
| 65–69   | B-    | 2.75   |
| 60–64   | C+    | 2.50   |
| 55–59   | C     | 2.25   |
| 50–54   | D     | 2.00   |
| below 50 | F    | 0.00   |

### Exams

- The server owns time: `startedAt` is stored, the deadline is
  `min(startedAt + duration, closesAt)`. The client countdown is computed from the
  server's `serverNow` and `deadline`, so a refresh changes nothing.
- Answers save with a debounced PATCH. Correct answers are never in any response
  before submission; the answer key stays server-side.
- A submission after the deadline is rejected with 409 after the server stores the
  last saved answers and marks the attempt `auto_submitted`. The UI also submits
  automatically at zero.
- Online papers have no room entry, so they are excluded from the printable date
  sheet and listed on the Exams page with their window instead.

### Date sheet

- Clash check runs on create, edit and publish: same room with overlapping time,
  or a shared student group with overlapping time.
- Publishing is refused while any clash exists.
- Any edit after publish sets `revised = true` and creates in-app notifications
  for affected students.
- Unpaid students see the entry with `Exam entry blocked: fee unpaid`.
- Exam dates are stored as UTC date-only values and rendered with `timeZone:
  'UTC'`, so the date does not shift with the viewer's time zone.
- Demo of the clash check: edit Computer Networks (CSC305) to 09:00 on 23 Dec in
  Exam Hall 1. Publishing then returns 409 and names CSC304.

### Seed data

- 10 students, 2 unpaid, 1 defaulter flag, 1 admin, 8 courses, 2 courses with
  3–5 seats, a published date sheet with 6 exams, 1 MCQ exam with 12 questions
  and a two-hour window.
- Fatir is registered in CSC301, CSC302, CSC303 and CSC305 and has one published
  result (CSC301, 41/50, A-) so the results page has content on first login. Each
  reseed clears his quiz attempt so the online exam can be taken again.
- Deterministic IDs and upserts so re-running never duplicates records.

## Edge cases to demo (brief section 10)

| #  | Case | Expected response |
| -- | ---- | ----------------- |
| 1  | Unpaid student registers | 403, "Pay your challan first" |
| 2  | Last seat raced | 1 wins, other gets waitlist or full |
| 3  | Double-click register | Second call returns existing registration, no duplicate |
| 4  | Drop with waitlist | First waitlisted student promoted, notified |
| 5  | Student opens admin URL | Redirect to access denied, API 403 |
| 6  | Student reads another student's data | 403 |
| 7  | Invalid challan or wrong code | Clear "invalid" or "code does not match" |
| 8  | Closed window, direct API call | 403, "Registration window is closed" |
| 9  | Over 18 credit hours | 400 with the limit and current total |
| 10 | Server error | Friendly message with retry, no blank page |
| 11 | Same room clash | Rejected with the conflicting exam |
| 12 | Student clash | Rejected with the shared group |
| 13 | Refresh during exam | Answers and timer preserved |
| 14 | Late submission | 409 |
| 15 | Unregistered exam | 403 |
| 16 | Unpaid student starts exam | 403 |
| 17 | Answer key before submit | Never sent |

## Evidence map

| Rubric area | Where to look |
| ----------- | ------------- |
| Auth and roles | `backend/test/api.test.ts` (auth block), login page, admin guard |
| Fees and fraud | fee tests, `01-dashboard.png`, `05-fees.png`, `11-admin-challans.png`, `16-verify-challan.png` |
| Registration | `npm run load-test`, `03-registration.png`, `04-my-courses.png` |
| Exams and date sheet | `backend/test/academics.test.ts`, `06-date-sheet.png`, `07-exams.png`, `09-exam-taking.png`, `14-admin-exams.png` |
| Results and CGPA | academics tests, `08-results.png`, `15-admin-results.png` |
| Admin dashboard | `10-admin-overview.png`, `12-admin-registrations.png`, `13-admin-window.png` |
| Load handling | README techniques and load-test output |
| UI | 16 screenshots at 1440 px, checked at 360/390/834/1440 |

## Submission checklist

- [x] `TeamID_UniversityChaos.zip` with `backend/`, `frontend/`, `screenshots/`,
      `.env.example`, `README.md`. No `node_modules`.
- [x] README: setup, seed, run, accounts, load test and expected output,
      techniques, grading scale, limitations, improvements.
- [x] 16 screenshots: student pages, admin pages, exam taking, Verify Challan.
- [ ] Fresh clone installs, seeds and runs by the README alone (final check).
