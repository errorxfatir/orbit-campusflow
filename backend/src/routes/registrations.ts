import { Prisma } from '@prisma/client'
import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { env } from '../config/env.js'
import { requireAuth } from '../lib/auth.js'
import { AppError } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import {
  MAX_CREDIT_HOURS,
  activeWindow,
  assertFeePaid,
  assertWindowOpen,
  clearCourseCache,
} from '../lib/registration.js'
import { parse } from '../lib/validate.js'

const router = Router()

router.use(requireAuth)

const registerLimiter = rateLimit({
  windowMs: 60_000,
  limit: env.NODE_ENV === 'test' ? 1000 : 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  // Per student, not per IP: one campus network must not lock everyone out.
  keyGenerator: (req) => req.user?.id ?? 'anonymous',
  message: {
    error: { code: 'TOO_MANY_REQUESTS', message: 'Slow down for a moment and try again.' },
  },
})

const registerSchema = z.object({
  courseId: z.string().min(1, 'Choose a course.'),
})

const idSchema = z.string().min(1).max(64)

/** Registered and waitlisted courses with the credit total. */
router.get('/my', async (req, res) => {
  const studentId = req.user!.id
  const user = await prisma.user.findUniqueOrThrow({ where: { id: studentId } })

  const [registrations, window] = await Promise.all([
    prisma.registration.findMany({
      where: { studentId, status: { in: ['registered', 'waitlisted'] } },
      include: {
        course: {
          select: {
            id: true,
            code: true,
            title: true,
            creditHours: true,
            semester: true,
            totalSeats: true,
            enrolledCount: true,
          },
        },
      },
      orderBy: [{ status: 'asc' }, { createdAt: 'asc' }],
    }),
    activeWindow(prisma, user.semester),
  ])

  const credits = registrations
    .filter((row) => row.status === 'registered')
    .reduce((sum, row) => sum + row.course.creditHours, 0)

  res.json({
    data: registrations,
    meta: {
      creditHours: credits,
      maxCreditHours: MAX_CREDIT_HOURS,
      window,
    },
  })
})

/**
 * Register for a course.
 *
 * Seat allocation is one conditional UPDATE inside a transaction, so the
 * database itself refuses the 6th student for a 5-seat course. A student who
 * cannot get a seat joins a fair waitlist instead.
 */
router.post('/', registerLimiter, async (req, res) => {
  const { courseId } = parse(registerSchema, req.body)
  const studentId = req.user!.id

  const user = await prisma.user.findUniqueOrThrow({ where: { id: studentId } })
  if (user.role === 'admin') {
    throw new AppError(403, 'FORBIDDEN', 'Admins do not register for courses.')
  }

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const course = await tx.course.findUnique({ where: { id: courseId } })
      if (!course) throw new AppError(404, 'COURSE_NOT_FOUND', 'That course does not exist.')
      if (course.semester !== user.semester) {
        throw new AppError(400, 'WRONG_SEMESTER', 'That course is not open to your semester.')
      }

      const window = await activeWindow(tx, course.semester)
      assertWindowOpen(window)
      await assertFeePaid(tx, studentId, course.semester)

      const existing = await tx.registration.findUnique({
        where: { studentId_courseId: { studentId, courseId } },
      })

      if (existing?.status === 'registered') {
        throw new AppError(409, 'ALREADY_REGISTERED', 'You are already registered in this course.')
      }
      if (existing?.status === 'waitlisted') {
        throw new AppError(
          409,
          'ALREADY_WAITLISTED',
          `You are already on the waitlist at position ${existing.waitlistPosition}.`,
        )
      }

      const [{ total }] = await tx.$queryRaw<{ total: number }[]>`
        SELECT COALESCE(SUM(c."creditHours"), 0)::int AS total
        FROM "Registration" r
        JOIN "Course" c ON c.id = r."courseId"
        WHERE r."studentId" = ${studentId} AND r.status = 'registered'
      `

      if (total + course.creditHours > MAX_CREDIT_HOURS) {
        throw new AppError(
          400,
          'CREDIT_LIMIT',
          `That would take you to ${total + course.creditHours} credit hours. The limit is ${MAX_CREDIT_HOURS}.`,
        )
      }

      const claimed = await tx.$executeRaw`
        UPDATE "Course"
        SET "enrolledCount" = "enrolledCount" + 1
        WHERE id = ${courseId} AND "enrolledCount" < "totalSeats"
      `

      if (claimed === 1) {
        const registration = existing
          ? await tx.registration.update({
              where: { id: existing.id },
              data: { status: 'registered', waitlistPosition: null },
            })
          : await tx.registration.create({ data: { studentId, courseId, status: 'registered' } })

        return {
          status: 'registered' as const,
          registration,
          message: `You are registered in ${course.code}.`,
          remainingSeats: course.totalSeats - course.enrolledCount - 1,
        }
      }

      const last = await tx.registration.findFirst({
        where: { courseId, status: 'waitlisted' },
        orderBy: { waitlistPosition: 'desc' },
        select: { waitlistPosition: true },
      })
      const position = (last?.waitlistPosition ?? 0) + 1

      const registration = existing
        ? await tx.registration.update({
            where: { id: existing.id },
            data: { status: 'waitlisted', waitlistPosition: position },
          })
        : await tx.registration.create({
            data: { studentId, courseId, status: 'waitlisted', waitlistPosition: position },
          })

      return {
        status: 'waitlisted' as const,
        registration,
        message: `${course.code} is full. You joined the waitlist at position ${position}.`,
        remainingSeats: 0,
      }
    })

    clearCourseCache()
    res.status(201).json(outcome)
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const existing = await prisma.registration.findUnique({
        where: { studentId_courseId: { studentId, courseId } },
      })
      if (existing?.status === 'registered') {
        throw new AppError(409, 'ALREADY_REGISTERED', 'You are already registered in this course.')
      }
      if (existing?.status === 'waitlisted') {
        throw new AppError(
          409,
          'ALREADY_WAITLISTED',
          `You are already on the waitlist at position ${existing.waitlistPosition}.`,
        )
      }
    }
    throw error
  }
})

/** Drop a course while the window is open, then promote the first waitlisted student. */
router.delete('/:id', async (req, res) => {
  const registrationId = parse(idSchema, req.params.id)
  const studentId = req.user!.id

  const promoted = await prisma.$transaction(async (tx) => {
    const registration = await tx.registration.findUnique({
      where: { id: registrationId },
      include: { course: { select: { id: true, code: true, semester: true } } },
    })

    if (!registration) throw new AppError(404, 'REGISTRATION_NOT_FOUND', 'That registration does not exist.')
    if (registration.studentId !== studentId) {
      throw new AppError(403, 'FORBIDDEN', 'That registration belongs to another student.')
    }
    if (registration.status === 'dropped') {
      throw new AppError(409, 'ALREADY_DROPPED', 'You already dropped this course.')
    }

    const window = await activeWindow(tx, registration.course.semester)
    assertWindowOpen(window)

    await tx.registration.update({
      where: { id: registrationId },
      data: { status: 'dropped', waitlistPosition: null },
    })

    if (registration.status === 'waitlisted') {
      return null
    }

    await tx.$executeRaw`
      UPDATE "Course"
      SET "enrolledCount" = GREATEST("enrolledCount" - 1, 0)
      WHERE id = ${registration.courseId}
    `

    const next = await tx.registration.findFirst({
      where: { courseId: registration.courseId, status: 'waitlisted' },
      orderBy: [{ waitlistPosition: 'asc' }, { createdAt: 'asc' }],
      include: { student: { select: { id: true, name: true } } },
    })

    if (!next || !next.waitlistPosition) return null

    const claimed = await tx.$executeRaw`
      UPDATE "Course"
      SET "enrolledCount" = "enrolledCount" + 1
      WHERE id = ${registration.courseId} AND "enrolledCount" < "totalSeats"
    `
    if (claimed !== 1) return null

    await tx.registration.update({
      where: { id: next.id },
      data: { status: 'registered', waitlistPosition: null },
    })

    await tx.notification.create({
      data: {
        userId: next.studentId,
        title: 'A seat opened up',
        body: `You were moved from the waitlist into ${registration.course.code}.`,
        type: 'registration',
      },
    })

    return { studentName: next.student.name, courseCode: registration.course.code }
  })

  clearCourseCache()

  res.json({
    message: promoted
      ? `Course dropped. ${promoted.studentName} was promoted from the waitlist.`
      : 'Course dropped.',
    promoted,
  })
})

export default router
