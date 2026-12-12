import type { NextFunction, Request, RequestHandler, Response } from 'express'
import jwt, { type JwtPayload, type SignOptions } from 'jsonwebtoken'
import type { Role } from '@prisma/client'
import { env, isProduction } from '../config/env.js'
import { AppError } from './errors.js'

export const SESSION_COOKIE = 'orbit_session'
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

type TokenPayload = {
  role: Role
  email: string
  name: string
  rollNumber: string
}

export function signSession(userId: string, payload: TokenPayload) {
  return jwt.sign(payload, env.JWT_SECRET, {
    subject: userId,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  })
}

export function readSession(token: string): { userId: string } & TokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET)
  if (typeof decoded === 'string' || !decoded.sub) {
    throw new AppError(401, 'INVALID_SESSION', 'Your session is not valid. Please sign in again.')
  }
  return {
    userId: decoded.sub,
    role: (decoded as JwtPayload).role as Role,
    email: String((decoded as JwtPayload).email ?? ''),
    name: String((decoded as JwtPayload).name ?? ''),
    rollNumber: String((decoded as JwtPayload).rollNumber ?? ''),
  }
}

const cookieBase = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: isProduction || env.COOKIE_SECURE,
  path: '/',
}

export function setSessionCookie(res: Response, token: string) {
  res.cookie(SESSION_COOKIE, token, { ...cookieBase, maxAge: SESSION_MAX_AGE_MS })
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE, cookieBase)
}

function tokenFromRequest(req: Request) {
  const cookieToken = req.cookies?.[SESSION_COOKIE]
  if (typeof cookieToken === 'string' && cookieToken.length > 0) return cookieToken
  // Bearer support lets scripts and the load test authenticate without a browser.
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) return header.slice(7)
  return null
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = tokenFromRequest(req)
  if (!token) {
    next(new AppError(401, 'UNAUTHENTICATED', 'Please sign in to continue.'))
    return
  }
  try {
    const session = readSession(token)
    req.user = {
      id: session.userId,
      role: session.role,
      email: session.email,
      name: session.name,
      rollNumber: session.rollNumber,
    }
    next()
  } catch {
    next(new AppError(401, 'INVALID_SESSION', 'Your session has expired. Please sign in again.'))
  }
}

export function requireRole(...roles: Role[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      next(new AppError(401, 'UNAUTHENTICATED', 'Please sign in to continue.'))
      return
    }
    if (!roles.includes(req.user.role)) {
      next(new AppError(403, 'FORBIDDEN', 'You do not have access to this page.'))
      return
    }
    next()
  }
}
