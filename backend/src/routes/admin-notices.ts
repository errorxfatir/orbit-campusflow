import { Router } from 'express'
import type { Prisma } from '@prisma/client'
import { z } from 'zod'
import { requireAuth, requireRole } from '../lib/auth.js'
import { AppError } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { parse } from '../lib/validate.js'

const router = Router()
router.use(requireAuth, requireRole('admin'))

const idSchema = z.string().min(1).max(64)

const announcementSchema = z
  .object({
    title: z.string().trim().min(3, 'Use at least 3 characters for the title.').max(120),
    body: z.string().trim().min(3, 'Write at least 3 characters.').max(600),
    audience: z.enum(['all', 'semester', 'department']).default('all'),
    semester: z.coerce.number().int().min(1).max(8).optional(),
    department: z.string().trim().min(2).max(80).optional(),
  })
  .refine((value) => value.audience !== 'semester' || value.semester !== undefined, {
    message: 'Pick the semester for this group.',
    path: ['semester'],
  })
  .refine((value) => value.audience !== 'department' || Boolean(value.department), {
    message: 'Pick the department for this group.',
    path: ['department'],
  })

/** Sent announcements, newest first, with how many students received each one. */
router.get('/announcements', async (_req, res) => {
  const rows = await prisma.announcement.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { _count: { select: { notifications: true } } },
  })

  res.json({
    data: rows.map((row) => ({
      id: row.id,
      title: row.title,
      body: row.body,
      audience: row.audience,
      semester: row.semester,
      department: row.department,
      authorName: row.authorName,
      createdAt: row.createdAt,
      recipients: row._count.notifications,
    })),
  })
})

/**
 * Send one notice to a group. The admin writes it once and each student gets a
 * copy in their own notice list, so read state stays per student.
 */
router.post('/announcements', async (req, res) => {
  const body = parse(announcementSchema, req.body)

  const where: Prisma.UserWhereInput = { role: 'student' }
  if (body.audience === 'semester') where.semester = body.semester
  if (body.audience === 'department') where.department = { equals: body.department!, mode: 'insensitive' }

  const recipients = await prisma.user.findMany({ where, select: { id: true } })
  if (recipients.length === 0) {
    throw new AppError(400, 'NO_RECIPIENTS', 'No student matches that group. Pick another group.')
  }

  const announcement = await prisma.announcement.create({
    data: {
      title: body.title,
      body: body.body,
      audience: body.audience,
      semester: body.audience === 'semester' ? body.semester : null,
      department: body.audience === 'department' ? body.department : null,
      authorName: req.user!.name,
    },
  })

  await prisma.notification.createMany({
    data: recipients.map((student) => ({
      userId: student.id,
      title: body.title,
      body: body.body,
      type: 'announcement',
      announcementId: announcement.id,
    })),
  })

  res.status(201).json({
    announcement: {
      id: announcement.id,
      title: announcement.title,
      body: announcement.body,
      audience: announcement.audience,
      semester: announcement.semester,
      department: announcement.department,
      authorName: announcement.authorName,
      createdAt: announcement.createdAt,
      recipients: recipients.length,
    },
    message: `Sent to ${recipients.length} student${recipients.length === 1 ? '' : 's'}.`,
  })
})

/** Remove an announcement and every copy of it, read or not. */
router.delete('/announcements/:id', async (req, res) => {
  const id = parse(idSchema, req.params.id)

  const found = await prisma.announcement.findUnique({ where: { id }, select: { id: true } })
  if (!found) throw new AppError(404, 'ANNOUNCEMENT_NOT_FOUND', 'That announcement does not exist.')

  await prisma.announcement.delete({ where: { id: found.id } })
  res.json({ ok: true, message: 'Announcement removed.' })
})

export default router
