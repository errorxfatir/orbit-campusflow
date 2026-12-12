import type { User } from '@prisma/client'

/** Fields a client is allowed to see for the signed-in user. */
export function publicUser(user: User) {
  return {
    id: user.id,
    name: user.name,
    rollNumber: user.rollNumber,
    email: user.email,
    role: user.role,
    semester: user.semester,
    department: user.department,
    isFeeDefaulter: user.isFeeDefaulter,
  }
}
