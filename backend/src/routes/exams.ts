import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../lib/auth.js'
import {
  attemptDeadline,
  clientQuestions,
  gradeAttempt,
  gradeFor,
  type AnswerInput,
} from '../lib/academics.js'
import { AppError } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { parse } from '../lib/validate.js'

const router = Router()
router.use(requireAuth)

const answersSchema = z.array(
  z.object({ questionId: z.string(), choice: z.coerce.number().int().min(0).max(10) }),
)

async function studentContext(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } })
  const registered = await prisma.registration.findMany({
    where: { studentId: userId, status: 'registered' },
    select: { courseId: true },
  })
  const paid = await prisma.challan.findFirst({
    where: { studentId: userId, semester: user.semester, status: 'paid' },
    select: { id: true },
  })
  return {
    user,
    courseIds: registered.map((row) => row.courseId),
    feePaid: Boolean(paid),
  }
}

/** Personalized date sheet: registered courses only, hidden until published. */
router.get('/datesheet/my', async (req, res) => {
  const { user, courseIds, feePaid } = await studentContext(req.user!.id)

  const exams = await prisma.exam.findMany({
    where: { courseId: { in: courseIds }, isDateSheetPublished: true },
    include: { course: { select: { code: true, title: true, semester: true } } },
    orderBy: [{ date: 'asc' }, { startTime: 'asc' }],
  })

  // Online papers have no room entry; they live on the Exams page with their window.
  const seated = exams.filter((exam) => !Array.isArray(exam.questions))
  exams.splice(0, exams.length, ...seated)

  const onlinePublished = await prisma.exam.findMany({
    where: { courseId: { in: courseIds }, isDateSheetPublished: true },
    select: { questions: true },
  })

  res.json({
    semester: user.semester,
    published: exams.length > 0,
    feePaid,
    scholarship: null,
    entries: exams.map((exam) => ({
      id: exam.id,
      courseCode: exam.course.code,
      courseTitle: exam.course.title,
      title: exam.title,
      type: exam.type,
      date: exam.date,
      startTime: exam.startTime,
      durationMinutes: exam.durationMinutes,
      room: exam.room,
      totalMarks: exam.totalMarks,
      revised: exam.revised,
      blocked: feePaid ? null : 'Exam entry blocked: fee unpaid',
    })),
    onlineExams: onlinePublished.filter((exam) => Array.isArray(exam.questions)).length,
  })
})

/** Exams for the student's registered courses, with eligibility flags. */
router.get('/', async (req, res) => {
  const { courseIds, feePaid } = await studentContext(req.user!.id)
  const now = new Date()

  const exams = await prisma.exam.findMany({
    where: { courseId: { in: courseIds } },
    include: {
      course: { select: { code: true, title: true } },
      attempts: { where: { studentId: req.user!.id } },
    },
    orderBy: [{ opensAt: 'asc' }, { date: 'asc' }],
  })

  res.json({
    feePaid,
    data: exams.filter((exam) => Array.isArray(exam.questions)).map((exam) => {
      const attempt = exam.attempts[0]
      const withinWindow = Boolean(
        exam.opensAt && exam.closesAt && now >= exam.opensAt && now <= exam.closesAt,
      )
      const canTake = withinWindow && feePaid && !attempt
      let reason: string | null = null
      if (!feePaid) reason = 'Exam entry blocked: fee unpaid'
      else if (attempt) reason = 'You already attempted this exam'
      else if (!withinWindow) reason = 'The exam window is not open'

      return {
        id: exam.id,
        title: exam.title,
        type: exam.type,
        courseCode: exam.course.code,
        courseTitle: exam.course.title,
        durationMinutes: exam.durationMinutes,
        totalMarks: exam.totalMarks,
        opensAt: exam.opensAt,
        closesAt: exam.closesAt,
        questionCount: Array.isArray(exam.questions) ? exam.questions.length : 0,
        canTake,
        reason,
        attempt: attempt
          ? { id: attempt.id, status: attempt.status, score: attempt.score, submittedAt: attempt.submittedAt }
          : null,
      }
    }),
  })
})

/** Start an attempt once. The server owns the clock. */
router.post('/:id/start', async (req, res) => {
  const examId = parse(z.string().min(1).max(64), req.params.id)
  const { courseIds, feePaid } = await studentContext(req.user!.id)

  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: { course: { select: { code: true } } },
  })
  if (!exam) throw new AppError(404, 'EXAM_NOT_FOUND', 'That exam does not exist.')
  if (!courseIds.includes(exam.courseId)) {
    throw new AppError(403, 'NOT_REGISTERED', 'You are not registered in this course.')
  }
  if (!feePaid) {
    throw new AppError(403, 'FEE_UNPAID', 'Your fee is unpaid. Clear it before you start an exam.')
  }

  const now = new Date()
  if (!exam.opensAt || !exam.closesAt || now < exam.opensAt || now > exam.closesAt) {
    throw new AppError(403, 'WINDOW_CLOSED', 'This exam is outside its open window.')
  }
  if (!exam.questions) throw new AppError(400, 'NOT_ONLINE', 'This exam is not an online paper.')

  const existing = await prisma.examAttempt.findUnique({
    where: { examId_studentId: { examId, studentId: req.user!.id } },
  })
  if (existing && existing.status !== 'in_progress') {
    throw new AppError(409, 'ALREADY_ATTEMPTED', 'You already submitted this exam.')
  }

  const attempt =
    existing ??
    (await prisma.examAttempt.create({
      data: { examId, studentId: req.user!.id, startedAt: now, answers: [] },
    }))

  const deadline = attemptDeadline(attempt.startedAt, exam)

  res.json({
    attemptId: attempt.id,
    exam: {
      id: exam.id,
      title: exam.title,
      courseCode: exam.course.code,
      durationMinutes: exam.durationMinutes,
      totalMarks: exam.totalMarks,
    },
    questions: clientQuestions(exam.questions),
    answers: attempt.answers,
    startedAt: attempt.startedAt,
    deadline,
    serverNow: new Date(),
  })
})

/** Save answers as the student works. */
router.patch('/attempts/:attemptId/answers', async (req, res) => {
  const attemptId = parse(z.string().min(1).max(64), req.params.attemptId)
  const answers = parse(answersSchema, req.body?.answers ?? [])

  const attempt = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: { exam: true },
  })
  if (!attempt) throw new AppError(404, 'ATTEMPT_NOT_FOUND', 'That attempt does not exist.')
  if (attempt.studentId !== req.user!.id) {
    throw new AppError(403, 'FORBIDDEN', 'That attempt belongs to another student.')
  }
  if (attempt.status !== 'in_progress') {
    throw new AppError(409, 'SUBMITTED', 'This attempt is already submitted.')
  }

  const deadline = attemptDeadline(attempt.startedAt, attempt.exam)
  if (new Date() > deadline) {
    throw new AppError(409, 'DEADLINE_PASSED', 'Time is up for this exam.')
  }

  await prisma.examAttempt.update({ where: { id: attemptId }, data: { answers } })
  res.json({ saved: true, savedAt: new Date() })
})

/** Submit and auto-grade. Late submissions are rejected. */
router.post('/:id/submit', async (req, res) => {
  const examId = parse(z.string().min(1).max(64), req.params.id)
  const bodyAnswers = req.body?.answers
  const answers = bodyAnswers === undefined ? null : parse(answersSchema, bodyAnswers)

  const attempt = await prisma.examAttempt.findUnique({
    where: { examId_studentId: { examId, studentId: req.user!.id } },
    include: { exam: { include: { course: { select: { semester: true, code: true } } } } },
  })
  if (!attempt) throw new AppError(404, 'ATTEMPT_NOT_FOUND', 'Start the exam before you submit it.')

  const questions = Array.isArray(attempt.exam.questions)
    ? (attempt.exam.questions as { id: string; correctIndex: number }[])
    : []
  const deadline = attemptDeadline(attempt.startedAt, attempt.exam)

  if (attempt.status !== 'in_progress') {
    return res.json({
      status: attempt.status,
      score: attempt.score,
      totalMarks: attempt.exam.totalMarks,
      alreadySubmitted: true,
    })
  }

  const now = new Date()
  const grace = 5_000
  if (now.getTime() > deadline.getTime() + grace) {
    // Save what we have, mark it auto-submitted, and refuse a late manual submit.
    const finalAnswers = answers ?? (attempt.answers as AnswerInput[])
    const score = gradeAttempt(questions, finalAnswers, attempt.exam.totalMarks)
    await prisma.examAttempt.update({
      where: { id: attempt.id },
      data: {
        status: 'auto_submitted',
        submittedAt: deadline,
        answers: finalAnswers,
        score,
      },
    })
    throw new AppError(409, 'DEADLINE_PASSED', 'The deadline passed. Your last saved answers were submitted.')
  }

  const finalAnswers = answers ?? (attempt.answers as AnswerInput[])
  const score = gradeAttempt(questions, finalAnswers, attempt.exam.totalMarks)
  const percent = (score / attempt.exam.totalMarks) * 100
  const autoSubmitted = now > deadline

  await prisma.$transaction([
    prisma.examAttempt.update({
      where: { id: attempt.id },
      data: {
        status: autoSubmitted ? 'auto_submitted' : 'submitted',
        submittedAt: now,
        answers: finalAnswers,
        score,
      },
    }),
    prisma.result.upsert({
      where: { examId_studentId: { examId, studentId: req.user!.id } },
      update: { marks: score, totalMarks: attempt.exam.totalMarks, grade: gradeFor(percent).grade },
      create: {
        examId,
        studentId: req.user!.id,
        marks: score,
        totalMarks: attempt.exam.totalMarks,
        grade: gradeFor(percent).grade,
        semester: attempt.exam.course.semester,
      },
    }),
  ])

  res.json({
    status: autoSubmitted ? 'auto_submitted' : 'submitted',
    score,
    totalMarks: attempt.exam.totalMarks,
    percent: Math.round(percent * 100) / 100,
    grade: gradeFor(percent),
    alreadySubmitted: false,
  })
})

export default router
