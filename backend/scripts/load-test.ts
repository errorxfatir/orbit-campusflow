/**
 * Registration-day load test.
 *
 *   cd backend && npm run load-test
 *
 * Creates 50 eligible students with paid fees, opens registration, then fires
 * 50 simultaneous requests at a course with exactly 5 seats. The database must
 * accept exactly 5 and put the rest on the waitlist. Rate limiting is keyed per
 * student, so it never hides an overbooking bug.
 */
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'
import 'dotenv/config'

const prisma = new PrismaClient()
const API = process.env.API_URL ?? 'http://localhost:5000/api'
const SECRET = process.env.JWT_SECRET ?? ''
const STAMP = Date.now().toString(36).toUpperCase()
const STUDENTS = 50
const SEATS = 5
const PASSWORD = 'Orbit@Load1'

if (!SECRET) {
  console.error('JWT_SECRET is missing. Run from the backend folder with its .env file.')
  process.exit(1)
}

async function main() {
  console.log(`\nOrbit registration load test — ${STUDENTS} students, ${SEATS} seats\n`)

  const SEMESTER = 5
  await prisma.registrationWindow.upsert({
    where: { semester: SEMESTER },
    update: { isOpen: true, startTime: new Date(Date.now() - 60_000), endTime: new Date(Date.now() + 3_600_000) },
    create: {
      semester: SEMESTER,
      isOpen: true,
      startTime: new Date(Date.now() - 60_000),
      endTime: new Date(Date.now() + 3_600_000),
    },
  })

  const course = await prisma.course.upsert({
    where: { code: 'LOAD101' },
    update: { totalSeats: SEATS, enrolledCount: 0, semester: SEMESTER, title: 'Load Test Course' },
    create: {
      code: 'LOAD101',
      title: 'Load Test Course',
      creditHours: 1,
      semester: SEMESTER,
      department: 'Computer Science',
      totalSeats: SEATS,
      enrolledCount: 0,
    },
  })
  await prisma.registration.deleteMany({ where: { courseId: course.id } })

  const hash = await bcrypt.hash(PASSWORD, 8)
  const ids: string[] = []
  const tokens: string[] = []

  for (let index = 0; index < STUDENTS; index += 1) {
    const email = `load.${STAMP.toLowerCase()}.${index}@orbit.test`
    const rollNumber = `LOAD-${STAMP}-${index}`

    const user = await prisma.user.create({
      data: {
        name: `Load Student ${index + 1}`,
        rollNumber,
        email,
        passwordHash: hash,
        semester: SEMESTER,
        department: 'Computer Science',
      },
    })
    ids.push(user.id)

    await prisma.challan.create({
      data: {
        challanNumber: `LD-${STAMP}-${String(index + 1).padStart(3, '0')}`,
        studentId: user.id,
        amount: 68500,
        status: 'paid',
        paidAt: new Date(),
        verificationCode: `ORB-LD${STAMP}${String(index + 1).padStart(3, '0')}`,
        dueDate: new Date(Date.now() + 86_400_000),
        semester: SEMESTER,
      },
    })

    tokens.push(
      jwt.sign({ role: 'student', email, name: user.name, rollNumber }, SECRET, {
        subject: user.id,
        expiresIn: '10m',
      }),
    )
  }

  console.log(`${STUDENTS} eligible students created with paid challans.`)
  console.log('Firing requests at the same moment…\n')

  const started = Date.now()
  const responses = await Promise.all(
    tokens.map((token) =>
      fetch(`${API}/registrations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ courseId: course.id }),
      }).then(async (response) => ({
        status: response.status,
        body: (await response.json()) as {
          status?: string
          error?: { code?: string; message?: string }
        },
      })),
    ),
  )
  const elapsed = Date.now() - started

  const registered = responses.filter((res) => res.status === 201 && res.body.status === 'registered')
  const waitlisted = responses.filter((res) => res.status === 201 && res.body.status === 'waitlisted')
  const failed = responses.filter((res) => res.status >= 400)

  const finalCourse = await prisma.course.findUniqueOrThrow({ where: { id: course.id } })
  const active = await prisma.registration.count({
    where: { courseId: course.id, status: 'registered' },
  })
  const overbooked = Math.max(0, active - SEATS)

  console.log(`Registered successfully: ${registered.length}`)
  console.log(`Waitlisted:             ${waitlisted.length}`)
  console.log(`Failed:                 ${failed.length}`)
  console.log(`Course capacity:        ${SEATS}`)
  console.log(`Final enrolled count:   ${finalCourse.enrolledCount}`)
  console.log(`Overbooked:             ${overbooked}`)
  console.log(`Time for 50 requests:   ${elapsed} ms`)

  if (failed.length > 0) {
    console.log('\nFirst failures:')
    for (const failure of failed.slice(0, 3)) {
      console.log(`  ${failure.status}: ${failure.body?.error?.code ?? 'UNKNOWN'} — ${failure.body?.error?.message ?? ''}`)
    }
  }

  const pass = registered.length === SEATS && overbooked === 0 && finalCourse.enrolledCount === SEATS
  console.log(`\n${pass ? 'PASS' : 'FAIL'}: ${pass ? 'exactly 5 seats were given out, no overbooking.' : 'seat allocation is not correct.'}`)

  // Clean up so the demo database stays tidy.
  await prisma.user.deleteMany({ where: { id: { in: ids } } })
  await prisma.course.delete({ where: { id: course.id } })

  await prisma.$disconnect()
  process.exit(pass ? 0 : 1)
}

main().catch(async (error) => {
  console.error(error)
  await prisma.$disconnect()
  process.exit(1)
})
