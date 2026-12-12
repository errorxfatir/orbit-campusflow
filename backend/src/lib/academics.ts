import type { Exam, Prisma } from '@prisma/client'
import { prisma } from './prisma.js'

/** Grade scale shown on the results page and in the README. */
export const GRADE_SCALE = [
  { grade: 'A+', min: 90, points: 4.0 },
  { grade: 'A', min: 85, points: 3.75 },
  { grade: 'A-', min: 80, points: 3.5 },
  { grade: 'B+', min: 75, points: 3.25 },
  { grade: 'B', min: 70, points: 3.0 },
  { grade: 'B-', min: 65, points: 2.75 },
  { grade: 'C+', min: 60, points: 2.5 },
  { grade: 'C', min: 55, points: 2.25 },
  { grade: 'D', min: 50, points: 2.0 },
  { grade: 'F', min: 0, points: 0 },
]

export function gradeFor(percent: number) {
  return GRADE_SCALE.find((row) => percent >= row.min) ?? GRADE_SCALE[GRADE_SCALE.length - 1]
}

export function examStart(exam: Pick<Exam, 'date' | 'startTime'>) {
  const [hours, minutes] = exam.startTime.split(':').map(Number)
  const start = new Date(exam.date)
  start.setHours(hours, minutes, 0, 0)
  return start
}

export function examEnd(exam: Pick<Exam, 'date' | 'startTime' | 'durationMinutes'>) {
  return new Date(examStart(exam).getTime() + exam.durationMinutes * 60_000)
}

/**
 * Online papers run for their duration from the moment the attempt starts, and
 * never past the exam window. The server owns this clock, not the browser.
 */
export function attemptDeadline(
  startedAt: Date,
  exam: { durationMinutes: number; closesAt: Date | null },
) {
  const byDuration = startedAt.getTime() + exam.durationMinutes * 60_000
  const byWindow = exam.closesAt ? exam.closesAt.getTime() : Number.POSITIVE_INFINITY
  return new Date(Math.min(byDuration, byWindow))
}

type ClashExam = {
  id: string
  title?: string
  room: string
  date: Date
  startTime: string
  durationMinutes: number
  course: { code: string; semester: number; department: string }
}

export type Clash = {
  type: 'room' | 'group'
  message: string
  examIds: string[]
}

function overlaps(a: Pick<Exam, 'date' | 'startTime' | 'durationMinutes'>, b: ClashExam) {
  const aStart = examStart(a).getTime()
  const aEnd = aStart + a.durationMinutes * 60_000
  const bStart = examStart(b).getTime()
  const bEnd = bStart + b.durationMinutes * 60_000
  return aStart < bEnd && bStart < aEnd
}

/** Same room at an overlapping time, or two papers for the same student group. */
export function detectClashes(exams: ClashExam[]): Clash[] {
  const clashes: Clash[] = []

  for (let i = 0; i < exams.length; i += 1) {
    for (let j = i + 1; j < exams.length; j += 1) {
      const a = exams[i]
      const b = exams[j]
      if (!overlaps(a, b)) continue

      if (a.room.toLowerCase() === b.room.toLowerCase()) {
        clashes.push({
          type: 'room',
          message: `${a.room} is booked for ${a.course.code} and ${b.course.code} at the same time.`,
          examIds: [a.id, b.id],
        })
        continue
      }

      if (
        a.course.semester === b.course.semester &&
        a.course.department === b.course.department
      ) {
        clashes.push({
          type: 'group',
          message: `Semester ${a.course.semester} would sit ${a.course.code} and ${b.course.code} together.`,
          examIds: [a.id, b.id],
        })
      }
    }
  }

  return clashes
}

export async function semesterExams(semester: number) {
  return prisma.exam.findMany({
    where: { course: { semester } },
    include: { course: { select: { code: true, semester: true, department: true } } },
    orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
  })
}

export async function allExamsWithCourse() {
  return prisma.exam.findMany({
    include: { course: { select: { code: true, semester: true, department: true } } },
    orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
  })
}

export type ComputedResults = Awaited<ReturnType<typeof computeResults>>

/**
 * Results are built from published exams only.
 *
 * Multiple exams for one course are summed into one course percentage, so the
 * course credit hours are counted once in the GPA. Semesters are ordered oldest
 * first to show a running CGPA.
 */
export async function computeResults(studentId: string) {
  const rows = await prisma.result.findMany({
    where: { studentId, exam: { isResultPublished: true } },
    include: {
      exam: {
        include: {
          course: {
            select: { id: true, code: true, title: true, creditHours: true, semester: true },
          },
        },
      },
    },
    orderBy: { publishedAt: 'asc' },
  })

  const byCourse = new Map<
    string,
    {
      course: (typeof rows)[number]['exam']['course']
      marks: number
      total: number
      attempts: number
      exams: { title: string; marks: number; totalMarks: number }[]
    }
  >()

  for (const row of rows) {
    const entry = byCourse.get(row.exam.course.id) ?? {
      course: row.exam.course,
      marks: 0,
      total: 0,
      attempts: 0,
      exams: [],
    }
    entry.marks += row.marks
    entry.total += row.totalMarks
    entry.attempts += 1
    entry.exams.push({ title: row.exam.title, marks: row.marks, totalMarks: row.totalMarks })
    byCourse.set(row.exam.course.id, entry)
  }

  const courses = [...byCourse.values()].map((entry) => {
    const percent = entry.total > 0 ? (entry.marks / entry.total) * 100 : 0
    const scale = gradeFor(percent)
    return {
      course: entry.course,
      marks: entry.marks,
      totalMarks: entry.total,
      percent: Math.round(percent * 100) / 100,
      grade: scale.grade,
      points: scale.points,
      exams: entry.exams,
    }
  })

  const semestersMap = new Map<number, typeof courses>()
  for (const course of courses) {
    const list = semestersMap.get(course.course.semester) ?? []
    list.push(course)
    semestersMap.set(course.course.semester, list)
  }

  let runningPoints = 0
  let runningCredits = 0
  const semesters = [...semestersMap.entries()]
    .sort(([a], [b]) => a - b)
    .map(([semester, list]) => {
      const credits = list.reduce((sum, row) => sum + row.course.creditHours, 0)
      const points = list.reduce((sum, row) => sum + row.points * row.course.creditHours, 0)
      runningPoints += points
      runningCredits += credits
      return {
        semester,
        courses: list,
        credits,
        gpa: credits ? Math.round((points / credits) * 100) / 100 : 0,
        runningCgpa: runningCredits ? Math.round((runningPoints / runningCredits) * 100) / 100 : 0,
      }
    })

  return {
    semesters: semesters.reverse(),
    cgpa: runningCredits ? Math.round((runningPoints / runningCredits) * 100) / 100 : 0,
    totalCredits: runningCredits,
    publishedResults: rows.length,
    scale: GRADE_SCALE,
  }
}

export type AnswerInput = { questionId: string; choice: number }

export function gradeAttempt(
  questions: { id: string; correctIndex: number }[],
  answers: AnswerInput[],
  totalMarks: number,
) {
  if (questions.length === 0) return 0
  const byId = new Map(answers.map((answer) => [answer.questionId, answer.choice]))
  const correct = questions.filter((question) => byId.get(question.id) === question.correctIndex).length
  return Math.round((correct / questions.length) * totalMarks)
}

/** Strip the answer key before questions leave the server. */
export function clientQuestions(questions: unknown) {
  if (!Array.isArray(questions)) return []
  return questions.map((question) => {
    const row = question as { id: string; text: string; options: string[] }
    return { id: row.id, text: row.text, options: row.options }
  })
}

export type Tx = Prisma.TransactionClient
