import { Router } from 'express'
import bcrypt from 'bcrypt'
import type { Prisma } from '@prisma/client'
import { z } from 'zod'
import { requireAuth, requireRole } from '../lib/auth.js'
import { serializeChallan } from '../lib/challans.js'
import { AppError } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { clearCourseCache } from '../lib/registration.js'
import { parse } from '../lib/validate.js'

const router = Router()

router.use(requireAuth, requireRole('admin'))

const listQuerySchema = z.object({
  status: z.enum(['generated', 'paid', 'rejected']).optional(),
  q: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
})

/** Paginated, filtered challan list. Search covers number, name and roll number. */
router.get('/challans', async (req, res) => {
  const { status, q, page, pageSize } = parse(listQuerySchema, req.query)

  const where: Prisma.ChallanWhereInput = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { challanNumber: { contains: q, mode: 'insensitive' as const } },
            { student: { name: { contains: q, mode: 'insensitive' as const } } },
            { student: { rollNumber: { contains: q, mode: 'insensitive' as const } } },
          ],
        }
      : {}),
  }

  const [total, rows] = await prisma.$transaction([
    prisma.challan.count({ where }),
    prisma.challan.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        challanNumber: true,
        amount: true,
        status: true,
        dueDate: true,
        paidAt: true,
        verificationCode: true,
        semester: true,
        createdAt: true,
        student: { select: { name: true, rollNumber: true } },
      },
    }),
  ])

  res.json({
    data: rows.map((row) => ({
      ...serializeChallan(row),
      createdAt: row.createdAt,
    })),
    meta: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  })
})

/** Reject a challan. Paid challans can be rejected when fraud is found. */
router.patch('/challans/:id/reject', async (req, res) => {
  const id = parse(z.string().min(1).max(64), req.params.id)

  const challan = await prisma.challan.findUnique({
    where: { id },
    include: { student: { select: { name: true, rollNumber: true } } },
  })

  if (!challan) {
    throw new AppError(404, 'CHALLAN_NOT_FOUND', 'That challan does not exist.')
  }

  if (challan.status === 'rejected') {
    res.json({ message: 'This challan is already rejected.', challan: serializeChallan(challan) })
    return
  }

  const updated = await prisma.challan.update({
    where: { id },
    data: { status: 'rejected' },
    include: { student: { select: { name: true, rollNumber: true } } },
  })

  res.json({ message: 'Challan rejected.', challan: serializeChallan(updated) })
})

const windowSchema = z.object({
  semester: z.coerce.number().int().min(1).max(12).default(5),
  isOpen: z.boolean().optional(),
  startTime: z.coerce.date().optional(),
  endTime: z.coerce.date().optional(),
})

/** Open or close registration for a semester. */
router.patch('/window', async (req, res) => {
  const body = parse(windowSchema, req.body)
  const existing = await prisma.registrationWindow.findUnique({ where: { semester: body.semester } })

  const startTime = body.startTime ?? existing?.startTime ?? new Date()
  const endTime = body.endTime ?? existing?.endTime ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

  if (endTime <= startTime) {
    throw new AppError(400, 'INVALID_WINDOW', 'End time must be after the start time.')
  }

  const window = await prisma.registrationWindow.upsert({
    where: { semester: body.semester },
    update: { isOpen: body.isOpen ?? existing?.isOpen ?? false, startTime, endTime },
    create: { semester: body.semester, startTime, endTime, isOpen: body.isOpen ?? false },
  })

  clearCourseCache()
  res.json({ window })
})

const courseSchema = z.object({
  code: z.string().trim().min(4).max(12),
  title: z.string().trim().min(3).max(120),
  creditHours: z.coerce.number().int().min(1).max(6),
  semester: z.coerce.number().int().min(1).max(12),
  department: z.string().trim().min(2).max(80),
  totalSeats: z.coerce.number().int().min(0).max(500),
})

router.get('/courses', async (req, res) => {
  const { q, page, pageSize } = parse(
    z.object({
      q: z.string().trim().max(80).optional(),
      page: z.coerce.number().int().min(1).default(1),
      pageSize: z.coerce.number().int().min(1).max(50).default(20),
    }),
    req.query,
  )

  const where = q
    ? {
        OR: [
          { code: { contains: q, mode: 'insensitive' as const } },
          { title: { contains: q, mode: 'insensitive' as const } },
        ],
      }
    : {}

  const [total, data] = await prisma.$transaction([
    prisma.course.count({ where }),
    prisma.course.findMany({
      where,
      orderBy: { code: 'asc' },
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

  res.json({ data, meta: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) } })
})

router.post('/courses', async (req, res) => {
  const body = parse(courseSchema, req.body)
  const course = await prisma.course.create({ data: body })
  clearCourseCache()
  res.status(201).json({ course })
})

router.patch('/courses/:id', async (req, res) => {
  const id = parse(z.string().min(1).max(64), req.params.id)
  const body = parse(courseSchema.partial(), req.body)

  const existing = await prisma.course.findUnique({ where: { id } })
  if (!existing) throw new AppError(404, 'COURSE_NOT_FOUND', 'That course does not exist.')
  if (body.totalSeats !== undefined && body.totalSeats < existing.enrolledCount) {
    throw new AppError(
      400,
      'SEATS_BELOW_ENROLLED',
      `Seats cannot drop below the ${existing.enrolledCount} students already enrolled.`,
    )
  }

  const course = await prisma.course.update({ where: { id }, data: body })
  clearCourseCache()
  res.json({ course })
})

const studentsQuery = z.object({
  q: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(15),
})

/** Student directory with fee status and registration count. */
router.get('/students', async (req, res) => {
  const { q, page, pageSize } = parse(studentsQuery, req.query)

  const where: Prisma.UserWhereInput = {
    role: 'student',
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: 'insensitive' as const } },
            { rollNumber: { contains: q, mode: 'insensitive' as const } },
            { email: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  }

  const [total, rows] = await prisma.$transaction([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { rollNumber: 'asc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        name: true,
        rollNumber: true,
        email: true,
        semester: true,
        department: true,
        isFeeDefaulter: true,
        challans: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { challanNumber: true, status: true, amount: true },
        },
        _count: { select: { registrations: true } },
      },
    }),
  ])

  res.json({
    data: rows.map((row) => ({
      id: row.id,
      name: row.name,
      rollNumber: row.rollNumber,
      email: row.email,
      semester: row.semester,
      department: row.department,
      isFeeDefaulter: row.isFeeDefaulter,
      challan: row.challans[0] ?? null,
      registrations: row._count.registrations,
    })),
    meta: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
  })
})

const newStudentSchema = z.object({
  name: z.string().trim().min(2, 'Enter the full name.').max(80),
  rollNumber: z.string().trim().min(4, 'Enter the roll number.').max(40),
  email: z.string().trim().email('Enter a valid email.').max(120),
  semester: z.coerce.number().int().min(1).max(8),
  department: z.string().trim().min(2, 'Enter the department.').max(80),
  password: z.string().min(8, 'Use at least 8 characters.').max(128).optional(),
})

/** Add one student. Without a password the account starts on the demo password. */
router.post('/students', async (req, res) => {
  const body = parse(newStudentSchema, req.body)
  const email = body.email.toLowerCase()

  const clash = await prisma.user.findFirst({
    where: { OR: [{ email }, { rollNumber: body.rollNumber }] },
    select: { email: true, rollNumber: true },
  })
  if (clash) {
    throw new AppError(
      409,
      'STUDENT_EXISTS',
      clash.email === email
        ? 'That email is already used by another account.'
        : 'That roll number is already used by another account.',
    )
  }

  const password = body.password ?? 'Orbit@123'
  const student = await prisma.user.create({
    data: {
      name: body.name,
      rollNumber: body.rollNumber,
      email,
      semester: body.semester,
      department: body.department,
      role: 'student',
      passwordHash: await bcrypt.hash(password, 12),
    },
    select: {
      id: true,
      name: true,
      rollNumber: true,
      email: true,
      semester: true,
      department: true,
      isFeeDefaulter: true,
    },
  })

  res.status(201).json({ student, message: `Student added. Starting password: ${password}` })
})

/** Flag or clear a fee defaulter. */
router.patch('/students/:id', async (req, res) => {
  const id = parse(z.string().min(1).max(64), req.params.id)
  const { isFeeDefaulter } = parse(z.object({ isFeeDefaulter: z.boolean() }), req.body)

  const existing = await prisma.user.findFirst({ where: { id, role: 'student' } })
  if (!existing) throw new AppError(404, 'STUDENT_NOT_FOUND', 'That student does not exist.')

  const student = await prisma.user.update({
    where: { id },
    data: { isFeeDefaulter },
    select: { id: true, name: true, isFeeDefaulter: true },
  })

  res.json({ student, message: isFeeDefaulter ? 'Flagged as fee defaulter.' : 'Defaulter flag cleared.' })
})

const registrationsQuery = z.object({
  courseId: z.string().max(64).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

router.get('/registrations', async (req, res) => {
  const { courseId, page, pageSize } = parse(registrationsQuery, req.query)
  const where: Prisma.RegistrationWhereInput = {
    status: { in: ['registered', 'waitlisted'] },
    ...(courseId ? { courseId } : {}),
  }

  const [total, data] = await prisma.$transaction([
    prisma.registration.count({ where }),
    prisma.registration.findMany({
      where,
      orderBy: [{ course: { code: 'asc' } }, { status: 'asc' }, { waitlistPosition: 'asc' }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        status: true,
        waitlistPosition: true,
        createdAt: true,
        student: { select: { name: true, rollNumber: true } },
        course: { select: { code: true, title: true, totalSeats: true, enrolledCount: true } },
      },
    }),
  ])

  res.json({ data, meta: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) } })
})

function csvCell(value: string | number | null) {
  const text = value === null ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

/** CSV of registrations, filterable by course. */
router.get('/registrations/export', async (req, res) => {
  const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : undefined
  const rows = await prisma.registration.findMany({
    where: { status: { in: ['registered', 'waitlisted'] }, ...(courseId ? { courseId } : {}) },
    orderBy: [{ course: { code: 'asc' } }, { status: 'asc' }, { waitlistPosition: 'asc' }],
    select: {
      status: true,
      waitlistPosition: true,
      createdAt: true,
      student: { select: { name: true, rollNumber: true } },
      course: { select: { code: true, title: true } },
    },
  })

  const header = ['Course', 'Title', 'Student', 'Roll number', 'Status', 'Waitlist position', 'Created']
  const lines = rows.map((row) =>
    [
      row.course.code,
      row.course.title,
      row.student.name,
      row.student.rollNumber,
      row.status,
      row.waitlistPosition,
      row.createdAt.toISOString(),
    ]
      .map(csvCell)
      .join(','),
  )

  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', 'attachment; filename="orbit-registrations.csv"')
  res.send([header.map(csvCell).join(','), ...lines].join('\n'))
})

export default router
