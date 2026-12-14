import { Router } from 'express'
import bcrypt from 'bcrypt'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { env } from '../config/env.js'
import {
  clearSessionCookie,
  requireAuth,
  setSessionCookie,
  signSession,
} from '../lib/auth.js'
import { AppError } from '../lib/errors.js'
import { prisma } from '../lib/prisma.js'
import { publicUser } from '../lib/users.js'
import { parse } from '../lib/validate.js'

const router = Router()

const loginLimiter = rateLimit({
  windowMs: 5 * 60_000,
  limit: env.NODE_ENV === 'test' ? 1000 : 12,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: {
      code: 'TOO_MANY_ATTEMPTS',
      message: 'Too many sign-in attempts. Please wait a few minutes and try again.',
    },
  },
})

const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Enter your roll number or email.').max(120),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
})

router.post('/login', loginLimiter, async (req, res) => {
  const { identifier, password } = parse(loginSchema, req.body)

  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { email: { equals: identifier.toLowerCase(), mode: 'insensitive' } },
        { rollNumber: { equals: identifier, mode: 'insensitive' } },
      ],
    },
  })

  // Same message for an unknown account and a wrong password.
  const hash = user?.passwordHash ?? '$2b$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidi'
  const matches = await bcrypt.compare(password, hash)

  if (!user || !matches) {
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Roll number or password is not correct.')
  }

  const token = signSession(user.id, {
    role: user.role,
    email: user.email,
    name: user.name,
    rollNumber: user.rollNumber,
  })
  setSessionCookie(res, token)

  res.json({ user: publicUser(user) })
})

router.get('/me', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } })
  if (!user) {
    clearSessionCookie(res)
    throw new AppError(401, 'UNAUTHENTICATED', 'This account no longer exists.')
  }
  res.json({ user: publicUser(user) })
})

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(80),
  department: z.string().trim().min(2, 'Enter your department.').max(80),
})

/** The student can change their own name and department, nothing else. */
router.patch('/me', requireAuth, async (req, res) => {
  const body = parse(profileSchema, req.body)
  const user = await prisma.user.update({ where: { id: req.user!.id }, data: body })
  res.json({ user: publicUser(user) })
})

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.').max(128),
  newPassword: z.string().min(8, 'Use at least 8 characters for the new password.').max(128),
})

/** The student can change their own password. The email and roll number stay fixed. */
router.post('/password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = parse(passwordSchema, req.body)

  const user = await prisma.user.findUnique({ where: { id: req.user!.id } })
  if (!user) {
    clearSessionCookie(res)
    throw new AppError(401, 'UNAUTHENTICATED', 'This account no longer exists.')
  }

  const matches = await bcrypt.compare(currentPassword, user.passwordHash)
  if (!matches) throw new AppError(400, 'WRONG_PASSWORD', 'Your current password is not correct.')
  if (currentPassword === newPassword) {
    throw new AppError(400, 'SAME_PASSWORD', 'The new password must differ from the current one.')
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(newPassword, 12) },
  })

  res.json({ ok: true, message: 'Password changed.' })
})

router.post('/logout', (_req, res) => {
  clearSessionCookie(res)
  res.json({ ok: true })
})

export default router
