import { randomBytes } from 'node:crypto'
import type { ChallanStatus } from '@prisma/client'
import { prisma } from './prisma.js'

/** Human-readable verification code, e.g. ORB-7F3AC9D2E1. */
export function generateVerificationCode() {
  return `ORB-${randomBytes(5).toString('hex').toUpperCase()}`
}

export type ChallanLike = {
  id: string
  challanNumber: string
  amount: number
  status: ChallanStatus
  dueDate: Date
  paidAt: Date | null
  semester: number
  verificationCode: string | null
  student?: { name: string; rollNumber: string }
}

/** Public shape: no password, email or internal ids beyond the record id. */
export function serializeChallan(challan: ChallanLike) {
  return {
    id: challan.id,
    challanNumber: challan.challanNumber,
    amount: challan.amount,
    status: challan.status,
    dueDate: challan.dueDate,
    paidAt: challan.paidAt,
    semester: challan.semester,
    verificationCode: challan.verificationCode,
    studentName: challan.student?.name ?? null,
    rollNumber: challan.student?.rollNumber ?? null,
  }
}

function maskName(name: string) {
  const [first, ...rest] = name.split(' ')
  const lastInitial = rest.length > 0 ? ` ${rest[rest.length - 1][0]}.` : ''
  return `${first}${lastInitial}`
}

/**
 * Verify a challan for the public page.
 *
 * Results:
 *  - invalid       challan number does not exist
 *  - unpaid        genuine, still generated
 *  - rejected      challan was rejected by an admin
 *  - code_mismatch a code was supplied and does not match
 *  - paid          genuine, paid, correct code
 */
export async function verifyChallan(challanNumber: string, code: string | undefined) {
  const challan = await prisma.challan.findUnique({
    where: { challanNumber },
    include: { student: { select: { name: true } } },
  })

  if (!challan) {
    return {
      result: 'invalid' as const,
      message: 'No challan matches that number. It may be fake.',
      challan: null,
    }
  }

  const summary = {
    challanNumber: challan.challanNumber,
    amount: challan.amount,
    semester: challan.semester,
    dueDate: challan.dueDate,
    paidAt: challan.paidAt,
    status: challan.status,
    studentName: maskName(challan.student.name),
  }

  if (challan.status === 'rejected') {
    return { result: 'rejected' as const, message: 'This challan was rejected by the university.', challan: summary }
  }

  if (challan.status === 'generated') {
    return {
      result: 'unpaid' as const,
      message: 'This challan is genuine but still unpaid.',
      challan: summary,
    }
  }

  const supplied = (code ?? '').trim().toUpperCase()
  if (!supplied) {
    return {
      result: 'code_mismatch' as const,
      message: 'This challan is paid. Enter the verification code to confirm it.',
      challan: summary,
    }
  }

  if (supplied !== challan.verificationCode) {
    return {
      result: 'code_mismatch' as const,
      message: 'The verification code does not match this challan.',
      challan: summary,
    }
  }

  return {
    result: 'paid' as const,
    message: 'This challan is genuine and fully paid.',
    challan: summary,
  }
}
