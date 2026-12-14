import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../lib/auth.js'
import { AppError } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { parse } from '../lib/validate.js'

const router = Router()
router.use(requireAuth)

const listQuery = z.object({
  filter: z.enum(['all', 'unread']).default('all'),
  take: z.coerce.number().int().min(1).max(100).default(50),
})

/** The signed-in student's own notices, newest first, with the unread count. */
router.get('/', async (req, res) => {
  const { filter, take } = parse(listQuery, req.query)
  const userId = req.user!.id

  const [items, unread] = await prisma.$transaction([
    prisma.notification.findMany({
      where: { userId, ...(filter === 'unread' ? { readAt: null } : {}) },
      orderBy: { createdAt: 'desc' },
      take,
      select: { id: true, title: true, body: true, type: true, readAt: true, createdAt: true },
    }),
    prisma.notification.count({ where: { userId, readAt: null } }),
  ])

  res.json({ data: items, unread })
})

/** Mark every notice as read. */
router.post('/read-all', async (req, res) => {
  const result = await prisma.notification.updateMany({
    where: { userId: req.user!.id, readAt: null },
    data: { readAt: new Date() },
  })
  res.json({ updated: result.count })
})

/** Mark one notice as read. Opening a notice twice keeps the first read time. */
router.post('/:id/read', async (req, res) => {
  const id = parse(z.string().min(1).max(64), req.params.id)

  const found = await prisma.notification.findFirst({
    where: { id, userId: req.user!.id },
    select: { id: true, readAt: true },
  })
  if (!found) throw new AppError(404, 'NOTICE_NOT_FOUND', 'That notice does not exist.')

  if (found.readAt) {
    res.json({ id: found.id, readAt: found.readAt })
    return
  }

  const item = await prisma.notification.update({
    where: { id: found.id },
    data: { readAt: new Date() },
    select: { id: true, readAt: true },
  })
  res.json(item)
})

export default router
