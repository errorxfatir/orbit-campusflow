/**
 * Dashboard mock data.
 *
 * Phase 1 has no API yet. Every value lives here so that Phase 2 can replace
 * these exports with TanStack Query hooks without touching the components.
 * Names, courses and marks are fictional.
 */

export type ScheduleItem = {
  id: string
  time: string
  /** Short label shown in the timeline, e.g. "CSC103 — PF". */
  display: string
  course: string
  title: string
  kind: 'Lecture' | 'Lab'
  room: string
}

export type Priority = 'high' | 'medium' | 'low'

export type Todo = {
  id: string
  title: string
  done: boolean
  priority: Priority
}

export type Announcement = {
  id: string
  title: string
  body: string
  date: string
  tone: 'pink' | 'violet' | 'cyan'
}

export type UpcomingExam = {
  id: string
  course: string
  date: string
  room: string
}

export type Track = {
  id: string
  title: string
  artist: string
  lengthSeconds: number
}

export const student = {
  firstName: 'Fatir',
  lastName: 'Imtiaz',
  fullName: 'Fatir Imtiaz',
  rollNumber: 'CIIT/SP24/BSCS-0142',
  email: 'fatir.imtiaz@orbit.edu',
  university: 'COMSATS University',
  programme: 'BS Computer Science',
  semester: 'Semester 5',
  initials: 'FI',
}

export const heroStats = [
  { id: 'cgpa', label: 'CGPA', shortLabel: 'CGPA', value: '3.37', helper: '+0.12', tone: 'violet' as const },
  {
    id: 'events',
    label: 'Upcoming events',
    shortLabel: 'Events',
    value: '5',
    helper: 'this month',
    tone: 'pink' as const,
  },
  {
    id: 'tasks',
    label: 'Pending tasks',
    shortLabel: 'Tasks',
    value: '2',
    helper: 'due today',
    tone: 'cyan' as const,
  },
]

export const schedule: ScheduleItem[] = [
  {
    id: 's1',
    time: '10:00 AM',
    display: 'CSC103 — PF',
    course: 'CSC103',
    title: 'Programming Fundamentals',
    kind: 'Lecture',
    room: 'Room A-201',
  },
  {
    id: 's2',
    time: '12:00 PM',
    display: 'HUM104 — English',
    course: 'HUM104',
    title: 'English Composition',
    kind: 'Lecture',
    room: 'Room B-104',
  },
  {
    id: 's3',
    time: '03:00 PM',
    display: 'Lab Session',
    course: 'Lab Session',
    title: 'CSC103 Practical',
    kind: 'Lab',
    room: 'Lab 3',
  },
]

/** Semester GPA history. Long labels stay readable on every width. */
export const semesterPerformance = [
  { semester: 'Sem 1', short: 'S1', gpa: 3.08 },
  { semester: 'Sem 2', short: 'S2', gpa: 3.21 },
  { semester: 'Sem 3', short: 'S3', gpa: 3.16 },
  { semester: 'Sem 4', short: 'S4', gpa: 3.25 },
  { semester: 'Sem 5', short: 'S5', gpa: 3.37 },
]

export const academicSummary = {
  cgpa: 3.37,
  maxCgpa: 4,
  targetCgpa: 3.5,
  lastSemesterGpa: 3.25,
  improvement: 0.12,
  creditsCompleted: 78,
}

export const initialTodos: Todo[] = [
  { id: 't1', title: 'Complete CSC103 Lab Report', done: true, priority: 'high' },
  { id: 't2', title: 'Study for PF Midterm', done: false, priority: 'high' },
  { id: 't3', title: 'Read HUM104 Chapter 5', done: false, priority: 'medium' },
  { id: 't4', title: 'Prepare for Economics Quiz', done: false, priority: 'low' },
]

export const announcements: Announcement[] = [
  {
    id: 'a1',
    title: 'Midterm schedule released',
    body: 'Check the official date sheet for room and time changes.',
    date: 'Dec 10',
    tone: 'pink',
  },
  {
    id: 'a2',
    title: 'New resources available',
    body: 'Updated study material is now in Resources.',
    date: 'Dec 08',
    tone: 'violet',
  },
]

export const upcomingExams: UpcomingExam[] = [
  {
    id: 'e1',
    course: 'CSC103 - PF',
    date: '2026-12-24T10:00:00',
    room: 'Exam Hall 1',
  },
]

export const tracks: Track[] = [
  { id: 'm1', title: 'Wind Rises', artist: 'Noor Vale', lengthSeconds: 214 },
  { id: 'm2', title: 'Night Library', artist: 'Aria Sol', lengthSeconds: 188 },
  { id: 'm3', title: 'Slow Orbit', artist: 'Lumen', lengthSeconds: 245 },
]

export const notifications = [
  {
    id: 'n1',
    title: 'Midterm date sheet published',
    body: 'Your CSC103 exam is on Dec 24, 10:00 AM.',
    time: '2h ago',
    unread: true,
  },
  {
    id: 'n2',
    title: 'Assignment graded',
    body: 'CSC103 Lab 04 scored 18 / 20.',
    time: 'Yesterday',
    unread: true,
  },
  {
    id: 'n3',
    title: 'Library book due',
    body: '“Clean Code” is due in 3 days.',
    time: '2 days ago',
    unread: false,
  },
]
