import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { requireAuth } from '../lib/auth.js'
import { prisma } from '../lib/prisma.js'
import { parse } from '../lib/validate.js'

const router = Router()
router.use(requireAuth)

const helpLimiter = rateLimit({
  windowMs: 10 * 60_000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: {
      code: 'TOO_MANY_MESSAGES',
      message: 'You sent several messages already. Please wait a few minutes.',
    },
  },
})

const messageSchema = z.object({
  subject: z.string().trim().min(4, 'Write a short subject.').max(120),
  body: z.string().trim().min(10, 'Explain the problem in at least 10 characters.').max(1200),
})

/** The student's own messages, with the office reply when it comes. */
router.get('/my', async (req, res) => {
  const data = await prisma.helpMessage.findMany({
    where: { studentId: req.user!.id },
    orderBy: { createdAt: 'desc' },
    take: 30,
    select: {
      id: true,
      subject: true,
      body: true,
      reply: true,
      status: true,
      createdAt: true,
      repliedAt: true,
    },
  })

  res.json({ data, openCount: data.filter((row) => row.status === 'open').length })
})

router.post('/', helpLimiter, async (req, res) => {
  const body = parse(messageSchema, req.body)

  const message = await prisma.helpMessage.create({
    data: { studentId: req.user!.id, subject: body.subject, body: body.body },
    select: { id: true, subject: true, createdAt: true },
  })

  res.status(201).json({
    message: 'Your message is with the campus office.',
    helpMessage: message,
  })
})

export default router
