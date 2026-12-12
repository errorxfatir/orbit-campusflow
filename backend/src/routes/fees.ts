import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { env } from '../config/env.js'
import { requireAuth } from '../lib/auth.js'
import { generateVerificationCode, serializeChallan, verifyChallan } from '../lib/challans.js'
import { AppError } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { parse } from '../lib/validate.js'

const router = Router()

const payLimiter = rateLimit({
  windowMs: 60_000,
  limit: env.NODE_ENV === 'test' ? 1000 : 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: { code: 'TOO_MANY_REQUESTS', message: 'Please wait a moment before trying again.' },
  },
})

const verifyLimiter = rateLimit({
  windowMs: 5 * 60_000,
  limit: env.NODE_ENV === 'test' ? 1000 : 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many verification attempts. Try again in a few minutes.',
    },
  },
})

const challanIdSchema = z.string().min(1).max(64)
const challanNumberSchema = z
  .string()
  .trim()
  .min(4, 'Enter the challan number.')
  .max(60)
  .regex(/^[A-Za-z0-9/-]+$/, 'Challan numbers contain letters, numbers and dashes only.')

/** Current semester challan for the signed-in student. */
router.get('/my-challan', requireAuth, async (req, res) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } })

  const challan = await prisma.challan.findFirst({
    where: { studentId: user.id, semester: user.semester },
    orderBy: { createdAt: 'desc' },
    include: { student: { select: { name: true, rollNumber: true } } },
  })

  res.json({
    challan: challan ? serializeChallan(challan) : null,
    isFeeDefaulter: user.isFeeDefaulter,
  })
})

/**
 * Simulated payment.
 *
 * The status change is one conditional UPDATE inside a transaction, so a double
 * click, a refresh or two parallel requests produce exactly one payment. The
 * second caller receives the same receipt with `alreadyPaid: true`.
 */
router.post('/pay/:challanId', requireAuth, payLimiter, async (req, res) => {
  const challanId = parse(challanIdSchema, req.params.challanId)
  const studentId = req.user!.id

  const outcome = await prisma.$transaction(async (tx) => {
    const challan = await tx.challan.findUnique({ where: { id: challanId } })

    if (!challan) {
      throw new AppError(404, 'CHALLAN_NOT_FOUND', 'That challan does not exist.')
    }
    if (challan.studentId !== studentId) {
      throw new AppError(403, 'FORBIDDEN', 'This challan belongs to another student.')
    }
    if (challan.status === 'rejected') {
      throw new AppError(
        409,
        'CHALLAN_REJECTED',
        'This challan was rejected. Please contact the finance office.',
      )
    }
    if (challan.status === 'paid') {
      return { challan, alreadyPaid: true }
    }

    const updated = await tx.challan.updateMany({
      where: { id: challanId, status: 'generated' },
      data: {
        status: 'paid',
        paidAt: new Date(),
        verificationCode: generateVerificationCode(),
      },
    })

    const fresh = await tx.challan.findUniqueOrThrow({ where: { id: challanId } })

    // Someone else completed the payment between our read and our write.
    if (updated.count === 0) {
      return { challan: fresh, alreadyPaid: true }
    }

    return { challan: fresh, alreadyPaid: false }
  })

  res.json({
    status: outcome.challan.status,
    alreadyPaid: outcome.alreadyPaid,
    message: outcome.alreadyPaid
      ? 'This challan is already paid. Showing the existing receipt.'
      : 'Payment recorded. Keep your verification code safe.',
    challan: serializeChallan(outcome.challan),
  })
})

/** Public verification. A code is only needed once a challan is paid. */
router.get('/verify/:challanNumber', verifyLimiter, async (req, res) => {
  const challanNumber = parse(challanNumberSchema, req.params.challanNumber)
  const code = typeof req.query.code === 'string' ? req.query.code : undefined
  const result = await verifyChallan(challanNumber, code)
  res.json(result)
})

export default router
