import { Router } from 'express'
import { z } from 'zod'
import {
  allExamsWithCourse,
  detectClashes,
  gradeFor,
  semesterExams,
} from '../lib/academics.js'
import { requireAuth, requireRole } from '../lib/auth.js'
import { AppError } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { parse } from '../lib/validate.js'

const router = Router()
router.use(requireAuth, requireRole('admin'))

const idSchema = z.string().min(1).max(64)

const questionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(3),
  options: z.array(z.string().min(1)).min(2).max(6),
  correctIndex: z.coerce.number().int().min(0).max(5),
})

const examSchema = z.object({
  courseId: z.string().min(1),
  title: z.string().trim().min(3).max(120),
  type: z.enum(['midterm', 'final']),
  date: z.coerce.date(),
  startTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24-hour time, for example 09:00.'),
  durationMinutes: z.coerce.number().int().min(5).max(300),
  room: z.string().trim().min(1).max(60),
  totalMarks: z.coerce.number().int().min(1).max(200),
  questions: z.array(questionSchema).optional(),
  opensAt: z.coerce.date().nullish(),
  closesAt: z.coerce.date().nullish(),
})

async function clashesFor(
  candidate: {
    id: string
    room: string
    date: Date
    startTime: string
    durationMinutes: number
    course: { code: string; semester: number; department: string }
  },
  semester: number,
) {
  const existing = await semesterExams(semester)
  const list = [
    ...existing
      .filter((exam) => exam.id !== candidate.id)
      .map((exam) => ({
        id: exam.id,
        title: exam.title,
        room: exam.room,
        date: exam.date,
        startTime: exam.startTime,
        durationMinutes: exam.durationMinutes,
        course: exam.course,
      })),
    candidate,
  ]
  return detectClashes(list).filter((clash) => clash.examIds.includes(candidate.id))
}

router.get('/exams', async (_req, res) => {
  const exams = await allExamsWithCourse()
  const clashes = detectClashes(
    exams.map((exam) => ({
      id: exam.id,
      title: exam.title,
      room: exam.room,
      date: exam.date,
      startTime: exam.startTime,
      durationMinutes: exam.durationMinutes,
      course: exam.course,
    })),
  )

  res.json({
    data: exams.map((exam) => ({
      id: exam.id,
      title: exam.title,
      type: exam.type,
      date: exam.date,
      startTime: exam.startTime,
      durationMinutes: exam.durationMinutes,
      room: exam.room,
      totalMarks: exam.totalMarks,
      isDateSheetPublished: exam.isDateSheetPublished,
      isResultPublished: exam.isResultPublished,
      revised: exam.revised,
      course: exam.course,
      online: Array.isArray(exam.questions),
      questionCount: Array.isArray(exam.questions) ? exam.questions.length : 0,
      clashes: clashes.filter((clash) => clash.examIds.includes(exam.id)),
    })),
    clashes,
  })
})

router.post('/exams', async (req, res) => {
  const body = parse(examSchema, req.body)
  const course = await prisma.course.findUnique({ where: { id: body.courseId } })
  if (!course) throw new AppError(404, 'COURSE_NOT_FOUND', 'That course does not exist.')

  if (body.questions && body.questions.length < 10) {
    throw new AppError(400, 'TOO_FEW_QUESTIONS', 'An online exam needs at least 10 questions.')
  }

  const candidate = {
    id: 'new',
    room: body.room,
    date: body.date,
    startTime: body.startTime,
    durationMinutes: body.durationMinutes,
    course: { code: course.code, semester: course.semester, department: course.department },
  }
  const clashes = await clashesFor(candidate, course.semester)
  if (clashes.length > 0) {
    throw new AppError(409, 'CLASH', clashes[0].message, clashes)
  }

  const exam = await prisma.exam.create({
    data: {
      courseId: body.courseId,
      title: body.title,
      type: body.type,
      date: body.date,
      startTime: body.startTime,
      durationMinutes: body.durationMinutes,
      room: body.room,
      totalMarks: body.totalMarks,
      questions: body.questions ?? undefined,
      opensAt: body.opensAt ?? undefined,
      closesAt: body.closesAt ?? undefined,
    },
  })

  res.status(201).json({ exam })
})

router.patch('/exams/:id', async (req, res) => {
  const id = parse(idSchema, req.params.id)
  const body = parse(examSchema.partial(), req.body)

  const existing = await prisma.exam.findUnique({ where: { id }, include: { course: true } })
  if (!existing) throw new AppError(404, 'EXAM_NOT_FOUND', 'That exam does not exist.')

  const candidate = {
    id,
    room: body.room ?? existing.room,
    date: body.date ?? existing.date,
    startTime: body.startTime ?? existing.startTime,
    durationMinutes: body.durationMinutes ?? existing.durationMinutes,
    course: {
      code: existing.course.code,
      semester: existing.course.semester,
      department: existing.course.department,
    },
  }

  const clashes = await clashesFor(candidate, existing.course.semester)
  if (clashes.length > 0) throw new AppError(409, 'CLASH', clashes[0].message, clashes)

  const exam = await prisma.exam.update({
    where: { id },
    data: {
      ...body,
      questions: body.questions ?? undefined,
      revised: existing.isDateSheetPublished ? true : existing.revised,
    },
  })

  if (existing.isDateSheetPublished) {
    const students = await prisma.registration.findMany({
      where: { courseId: existing.courseId, status: 'registered' },
      select: { studentId: true },
    })
    await prisma.notification.createMany({
      data: students.map((row) => ({
        userId: row.studentId,
        title: 'Date sheet revised',
        body: `${existing.course.code} ${existing.title} changed. Check the new time or room.`,
        type: 'exam',
      })),
    })
  }

  res.json({ exam })
})

const publishDatesheetSchema = z.object({
  semester: z.coerce.number().int().min(1).max(12),
  published: z.boolean(),
})

/** Publishing runs the clash check first and refuses when a clash exists. */
router.patch('/datesheet/publish', async (req, res) => {
  const { semester, published } = parse(publishDatesheetSchema, req.body)

  if (published) {
    const exams = await semesterExams(semester)
    const clashes = detectClashes(
      exams.map((exam) => ({
        id: exam.id,
        title: exam.title,
        room: exam.room,
        date: exam.date,
        startTime: exam.startTime,
        durationMinutes: exam.durationMinutes,
        course: exam.course,
      })),
    )
    if (clashes.length > 0) {
      throw new AppError(
        409,
        'CLASH',
        `Fix ${clashes.length} clash${clashes.length === 1 ? '' : 'es'} before publishing.`,
        clashes,
      )
    }
  }

  const result = await prisma.exam.updateMany({
    where: { course: { semester } },
    data: { isDateSheetPublished: published },
  })

  res.json({ updated: result.count, published, semester })
})

const publishResultSchema = z.object({
  examId: z.string().min(1),
  published: z.boolean(),
})

router.patch('/results/publish', async (req, res) => {
  const { examId, published } = parse(publishResultSchema, req.body)

  const exam = await prisma.exam.findUnique({ where: { id: examId }, include: { course: true } })
  if (!exam) throw new AppError(404, 'EXAM_NOT_FOUND', 'That exam does not exist.')

  await prisma.exam.update({ where: { id: examId }, data: { isResultPublished: published } })

  if (published) {
    const results = await prisma.result.findMany({ where: { examId }, select: { studentId: true } })
    await prisma.notification.createMany({
      data: results.map((row) => ({
        userId: row.studentId,
        title: 'Result published',
        body: `Your result for ${exam.course.code} ${exam.title} is ready.`,
        type: 'result',
      })),
    })
  }

  res.json({ examId, published })
})

router.get('/results', async (req, res) => {
  const examId = typeof req.query.examId === 'string' ? req.query.examId : undefined
  const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : undefined

  const rows = await prisma.result.findMany({
    where: {
      ...(examId ? { examId } : {}),
      ...(courseId ? { exam: { courseId } } : {}),
    },
    include: {
      student: { select: { name: true, rollNumber: true } },
      exam: { select: { title: true, isResultPublished: true, course: { select: { code: true } } } },
    },
    orderBy: [{ marks: 'desc' }],
  })

  const marks = rows.map((row) => row.marks)
  res.json({
    data: rows,
    summary: {
      count: rows.length,
      average: marks.length ? Math.round((marks.reduce((a, b) => a + b, 0) / marks.length) * 100) / 100 : 0,
      highest: marks.length ? Math.max(...marks) : 0,
      lowest: marks.length ? Math.min(...marks) : 0,
    },
  })
})

router.patch('/results/:id', async (req, res) => {
  const id = parse(idSchema, req.params.id)
  const { marks } = parse(
    z.object({ marks: z.coerce.number().int().min(0).max(1000) }),
    req.body,
  )

  const existing = await prisma.result.findUnique({ where: { id } })
  if (!existing) throw new AppError(404, 'RESULT_NOT_FOUND', 'That result does not exist.')
  if (marks > existing.totalMarks) {
    throw new AppError(400, 'MARKS_OVER_TOTAL', 'Marks cannot exceed the total.')
  }

  const percent = (marks / existing.totalMarks) * 100
  const result = await prisma.result.update({
    where: { id },
    data: { marks, grade: gradeFor(percent).grade },
  })

  res.json({ result })
})

router.get('/results/export', async (req, res) => {
  const examId = typeof req.query.examId === 'string' ? req.query.examId : undefined
  const results = await prisma.result.findMany({
    where: examId ? { examId } : {},
    include: {
      student: { select: { name: true, rollNumber: true } },
      exam: { select: { title: true, course: { select: { code: true } } } },
    },
    orderBy: { marks: 'desc' },
  })

  const cell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`
  const header = ['Course', 'Exam', 'Roll number', 'Student', 'Marks', 'Total', 'Grade']
  const lines = results.map((row) =>
    [row.exam.course.code, row.exam.title, row.student.rollNumber, row.student.name, row.marks, row.totalMarks, row.grade]
      .map(cell)
      .join(','),
  )

  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', 'attachment; filename="orbit-results.csv"')
  res.send([header.map(cell).join(','), ...lines].join('\n'))
})

router.get('/stats', async (_req, res) => {
  const semester = 5
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [students, paid, unpaid, registrationsToday, courses, window, exams, results] =
    await Promise.all([
      prisma.user.count({ where: { role: 'student' } }),
      prisma.challan.count({ where: { status: 'paid' } }),
      prisma.challan.count({ where: { status: { in: ['generated', 'rejected'] } } }),
      prisma.registration.count({ where: { createdAt: { gte: today } } }),
      prisma.course.findMany({
        select: { id: true, code: true, title: true, totalSeats: true, enrolledCount: true },
        orderBy: { enrolledCount: 'desc' },
      }),
      prisma.registrationWindow.findUnique({ where: { semester } }),
      allExamsWithCourse(),
      prisma.result.count(),
    ])

  const clashes = detectClashes(
    exams.map((exam) => ({
      id: exam.id,
      title: exam.title,
      room: exam.room,
      date: exam.date,
      startTime: exam.startTime,
      durationMinutes: exam.durationMinutes,
      course: exam.course,
    })),
  )

  res.json({
    students,
    paidChallans: paid,
    unpaidChallans: unpaid,
    registrationsToday,
    publishedResults: results,
    window,
    nearlyFull: courses.filter(
      (course) => course.totalSeats - course.enrolledCount <= 5 && course.totalSeats > 0,
    ),
    courses: courses.slice(0, 6),
    dateSheetConflicts: clashes.length,
    clashes,
  })
})

export default router
