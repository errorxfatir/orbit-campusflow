import { Router } from 'express'
import type { Prisma } from '@prisma/client'
import { z } from 'zod'
import { requireAuth, requireRole } from '../lib/auth.js'
import { serializeChallan } from '../lib/challans.js'
import { AppError } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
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

export default router
