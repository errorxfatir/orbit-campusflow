import type { Prisma } from '@prisma/client'
import { AppError } from './errors.js'

export const MAX_CREDIT_HOURS = 18

/** Cached course list: seat counts may be a few seconds old, never wrong on write. */
const CACHE_MS = 5_000
const cache = new Map<string, { at: number; value: unknown }>()

export function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < CACHE_MS) return Promise.resolve(hit.value as T)
  return load().then((value) => {
    cache.set(key, { at: Date.now(), value })
    return value
  })
}

export function clearCourseCache() {
  cache.clear()
}

export function cacheKey(parts: (string | number)[]) {
  return `courses:${parts.join(':')}`
}

export function courseCapacity(course: { totalSeats: number; enrolledCount: number }) {
  return Math.max(0, course.totalSeats - course.enrolledCount)
}

/** Active window for a semester, or null when none is configured. */
export async function activeWindow(tx: Prisma.TransactionClient, semester: number) {
  return tx.registrationWindow.findUnique({ where: { semester } })
}

export function assertWindowOpen(
  window: { isOpen: boolean; startTime: Date; endTime: Date } | null,
) {
  const now = new Date()
  if (!window || !window.isOpen) {
    throw new AppError(403, 'WINDOW_CLOSED', 'The registration window is closed.')
  }
  if (now < window.startTime) {
    throw new AppError(403, 'WINDOW_NOT_STARTED', 'Your registration slot has not started yet.')
  }
  if (now > window.endTime) {
    throw new AppError(403, 'WINDOW_CLOSED', 'The registration window has ended.')
  }
}

/** A student registers only with a paid challan for the current semester. */
export async function assertFeePaid(tx: Prisma.TransactionClient, studentId: string, semester: number) {
  const paid = await tx.challan.findFirst({
    where: { studentId, semester, status: 'paid' },
    select: { id: true },
  })
  if (!paid) {
    throw new AppError(
      403,
      'FEE_UNPAID',
      'Your fee challan is not paid. Pay it before you register for courses.',
    )
  }
}
