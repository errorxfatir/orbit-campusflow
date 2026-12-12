export type ResourceKind = 'notes' | 'paper' | 'lab' | 'book'

export type Resource = {
  id: string
  title: string
  course: string
  courseTitle: string
  kind: ResourceKind
  description: string
  updated: string
  pages: number
}

/** Seeded library for the Resources screen. All text, no external links. */
export const resources: Resource[] = [
  {
    id: 'CSC301-mid-2025',
    title: 'Operating Systems — Midterm 2025',
    course: 'CSC301',
    courseTitle: 'Operating Systems',
    kind: 'paper',
    description:
      'Past midterm with questions on process scheduling, deadlock and memory paging. Marking scheme included at the end.',
    updated: '2025-12-18',
    pages: 6,
  },
  {
    id: 'CSC301-notes-sched',
    title: 'Scheduling and Deadlock Notes',
    course: 'CSC301',
    courseTitle: 'Operating Systems',
    kind: 'notes',
    description:
      'Short notes on FCFS, SJF, round robin and banker’s algorithm, with two worked examples and a summary table.',
    updated: '2026-11-02',
    pages: 14,
  },
  {
    id: 'CSC301-lab-3',
    title: 'Lab 3 — Process Synchronisation',
    course: 'CSC301',
    courseTitle: 'Operating Systems',
    kind: 'lab',
    description:
      'Lab manual for semaphores and monitors. Includes the task, expected output and the marking rubric.',
    updated: '2026-10-21',
    pages: 8,
  },
  {
    id: 'CSC302-mid-2025',
    title: 'Database Systems — Final 2025',
    course: 'CSC302',
    courseTitle: 'Database Systems',
    kind: 'paper',
    description:
      'Past final paper: normalisation, SQL joins, transactions and indexing. Answers are not included.',
    updated: '2025-12-22',
    pages: 7,
  },
  {
    id: 'CSC302-notes-normal',
    title: 'Normalisation Cheat Sheet',
    course: 'CSC302',
    courseTitle: 'Database Systems',
    kind: 'notes',
    description:
      '1NF to BCNF in one page, with the dependency rules and a checklist for exam questions.',
    updated: '2026-11-10',
    pages: 2,
  },
  {
    id: 'CSC302-lab-5',
    title: 'Lab 5 — Transactions and Locks',
    course: 'CSC302',
    courseTitle: 'Database Systems',
    kind: 'lab',
    description: 'Two-session transaction exercise with row locks, rollback and isolation-level checks.',
    updated: '2026-11-28',
    pages: 9,
  },
  {
    id: 'CSC303-mid-2025',
    title: 'Web Engineering — Midterm 2025',
    course: 'CSC303',
    courseTitle: 'Web Engineering',
    kind: 'paper',
    description: 'Past paper on HTTP, REST design, cookies and the same-origin policy.',
    updated: '2025-12-19',
    pages: 5,
  },
  {
    id: 'CSC303-notes-http',
    title: 'HTTP and REST Revision Notes',
    course: 'CSC303',
    courseTitle: 'Web Engineering',
    kind: 'notes',
    description: 'Status codes, methods, idempotency and versioning, with a short API design checklist.',
    updated: '2026-12-01',
    pages: 11,
  },
  {
    id: 'CSC304-mid-2025',
    title: 'Algorithms — Midterm 2025',
    course: 'CSC304',
    courseTitle: 'Design and Analysis of Algorithms',
    kind: 'paper',
    description: 'Divide and conquer, dynamic programming and graph traversal questions with marks per part.',
    updated: '2025-12-20',
    pages: 6,
  },
  {
    id: 'CSC304-notes-dp',
    title: 'Dynamic Programming Patterns',
    course: 'CSC304',
    courseTitle: 'Design and Analysis of Algorithms',
    kind: 'notes',
    description: 'Six patterns: knapsack, LCS, edit distance, coin change, matrix chain and subset sum.',
    updated: '2026-11-16',
    pages: 16,
  },
  {
    id: 'CSC305-mid-2025',
    title: 'Computer Networks — Midterm 2025',
    course: 'CSC305',
    courseTitle: 'Computer Networks',
    kind: 'paper',
    description: 'Subnetting, sliding window and routing questions, with the formula sheet from the exam room.',
    updated: '2025-12-21',
    pages: 7,
  },
  {
    id: 'CSC305-notes-tcp',
    title: 'TCP and Congestion Control Notes',
    course: 'CSC305',
    courseTitle: 'Computer Networks',
    kind: 'notes',
    description: 'Handshake, flow control, slow start and congestion avoidance, drawn step by step.',
    updated: '2026-11-25',
    pages: 12,
  },
  {
    id: 'CSC306-mid-2025',
    title: 'Artificial Intelligence — Midterm 2025',
    course: 'CSC306',
    courseTitle: 'Artificial Intelligence',
    kind: 'paper',
    description: 'Search, heuristics, minimax and Bayes questions with the original mark distribution.',
    updated: '2025-12-23',
    pages: 6,
  },
  {
    id: 'HUM301-notes-writing',
    title: 'Technical Writing — Report Template',
    course: 'HUM301',
    courseTitle: 'Technical Writing',
    kind: 'notes',
    description: 'Report structure, citation style and a one-page checklist for lab reports.',
    updated: '2026-12-03',
    pages: 4,
  },
  {
    id: 'MTH301-notes-prob',
    title: 'Probability Distributions Summary',
    course: 'MTH301',
    courseTitle: 'Probability and Statistics',
    kind: 'notes',
    description: 'Binomial, Poisson and normal distributions with mean, variance and example problems.',
    updated: '2026-11-30',
    pages: 10,
  },
  {
    id: 'library-style',
    title: 'Campus Report Style Guide',
    course: 'GEN',
    courseTitle: 'Library',
    kind: 'book',
    description: 'Cover page, headings, figure captions and the reference format used by the campus library.',
    updated: '2026-08-14',
    pages: 20,
  },
  {
    id: 'library-exam-rules',
    title: 'Examination Rules and Seating',
    course: 'GEN',
    courseTitle: 'Library',
    kind: 'book',
    description: 'Entry rules, allowed items, seating order and the procedure for a missed paper.',
    updated: '2026-09-01',
    pages: 5,
  },
  {
    id: 'library-past-bank',
    title: 'Past Paper Bank — Semester 5',
    course: 'GEN',
    courseTitle: 'Library',
    kind: 'paper',
    description: 'Index of every semester 5 paper held by the library, with the shelf numbers.',
    updated: '2026-12-05',
    pages: 3,
  },
]

export const resourceKinds: { id: ResourceKind | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'paper', label: 'Past papers' },
  { id: 'notes', label: 'Notes' },
  { id: 'lab', label: 'Labs' },
  { id: 'book', label: 'Library' },
]

export const kindLabel: Record<ResourceKind, string> = {
  notes: 'Notes',
  paper: 'Past paper',
  lab: 'Lab manual',
  book: 'Library guide',
}
