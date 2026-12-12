import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../lib/auth.js'
import { prisma } from '../lib/prisma.js'
import { MAX_CREDIT_HOURS, activeWindow, cacheKey, cached, courseCapacity } from '../lib/registration.js'
import { parse } from '../lib/validate.js'

const router = Router()

const querySchema = z.object({
  q: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
})

/** Course list for the signed-in student, with their own status per course. */
router.get('/', requireAuth, async (req, res) => {
  const user = req.user!
  const { q, page, pageSize } = parse(querySchema, req.query)
  const semester = user.role === 'admin' ? undefined : (await prisma.user.findUniqueOrThrow({ where: { id: user.id } })).semester

  const rows = await cached(cacheKey([semester ?? 'all', q ?? '', page, pageSize]), async () => {
    const where = {
      ...(semester ? { semester } : {}),
      ...(q
        ? {
            OR: [
              { code: { contains: q, mode: 'insensitive' as const } },
              { title: { contains: q, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    }

    const [total, courses] = await prisma.$transaction([
      prisma.course.count({ where }),
      prisma.course.findMany({
        where,
        orderBy: [{ code: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          code: true,
          title: true,
          creditHours: true,
          semester: true,
          department: true,
          totalSeats: true,
          enrolledCount: true,
        },
      }),
    ])

    return { total, courses }
  })

  const ids = rows.courses.map((course) => course.id)
  const mine = ids.length
    ? await prisma.registration.findMany({
        where: { studentId: user.id, courseId: { in: ids } },
        select: { courseId: true, status: true, waitlistPosition: true },
      })
    : []
  const statusByCourse = new Map(mine.map((row) => [row.courseId, row]))

  const credits = await prisma.registration.findMany({
    where: { studentId: user.id, status: 'registered' },
    select: { course: { select: { creditHours: true } } },
  })

  const window = semester ? await activeWindow(prisma, semester) : null

  res.json({
    data: rows.courses.map((course) => ({
      ...course,
      remainingSeats: courseCapacity(course),
      myStatus:
        statusByCourse.get(course.id)?.status === 'dropped'
          ? null
          : (statusByCourse.get(course.id)?.status ?? null),
      waitlistPosition: statusByCourse.get(course.id)?.waitlistPosition ?? null,
    })),
    meta: {
      page,
      pageSize,
      total: rows.total,
      totalPages: Math.max(1, Math.ceil(rows.total / pageSize)),
      creditHours: credits.reduce((sum, row) => sum + row.course.creditHours, 0),
      maxCreditHours: MAX_CREDIT_HOURS,
      window,
    },
  })
})

export default router
