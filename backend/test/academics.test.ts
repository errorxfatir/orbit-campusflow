import { describe, expect, it, afterAll, beforeAll } from 'vitest'
import request from 'supertest'
import bcrypt from 'bcrypt'
import { createApp } from '../src/app.js'
import { prisma } from '../src/lib/prisma.js'
import { attemptDeadline, detectClashes, gradeFor } from '../src/lib/academics.js'

const app = createApp()
const stem = Math.random().toString(36).slice(2, 8)
const code = `EXM${stem.toUpperCase()}`
const examId = `exam-test-${stem}`
const seatedExamId = `exam-seated-${stem}`
const otherExamId = `exam-other-${stem}`
const password = 'Orbit@Test1'

const email = `exam.student.${stem}@orbit.test`
const otherEmail = `exam.other.${stem}@orbit.test`

const agent = request.agent(app)
const otherAgent = request.agent(app)

let courseId = ''
let otherCourseId = ''

const questions = [
  { id: 'q1', text: 'Pick one', options: ['A', 'B'], correctIndex: 1 },
  { id: 'q2', text: 'Pick zero', options: ['Zero', 'One'], correctIndex: 0 },
]

beforeAll(async () => {
  const hash = await bcrypt.hash(password, 10)
  const [student, other] = await Promise.all([
    prisma.user.create({
      data: {
        name: 'Exam Student',
        rollNumber: `EXM-${stem}`,
        email,
        passwordHash: hash,
        semester: 5,
        department: 'Computer Science',
      },
    }),
    prisma.user.create({
      data: {
        name: 'Other Student',
        rollNumber: `EXO-${stem}`,
        email: otherEmail,
        passwordHash: hash,
        semester: 5,
        department: 'Computer Science',
      },
    }),
  ])

  const [course, otherCourse] = await Promise.all([
    prisma.course.create({
      data: {
        code,
        title: 'Exam Fixture',
        creditHours: 3,
        semester: 5,
        department: 'Computer Science',
        totalSeats: 10,
        enrolledCount: 2,
      },
    }),
    prisma.course.create({
      data: {
        code: `${code}O`,
        title: 'Exam Fixture Other',
        creditHours: 3,
        semester: 5,
        department: 'Computer Science',
        totalSeats: 10,
      },
    }),
  ])
  courseId = course.id
  otherCourseId = otherCourse.id

  await prisma.challan.create({
    data: {
      challanNumber: `EXM-${stem.toUpperCase()}-PAID`,
      studentId: student.id,
      amount: 68500,
      status: 'paid',
      dueDate: new Date('2026-12-20T17:00:00Z'),
      semester: 5,
      paidAt: new Date(),
      verificationCode: `ORB-${stem.toUpperCase()}-P`,
    },
  })

  await prisma.registration.createMany({
    data: [
      { studentId: student.id, courseId, status: 'registered' },
      { studentId: other.id, courseId, status: 'registered' },
    ],
  })

  const now = Date.now()
  await prisma.exam.createMany({
    data: [
      {
        id: examId,
        courseId,
        title: 'Online Fixture Exam',
        type: 'final',
        date: new Date(now),
        startTime: '00:00',
        durationMinutes: 10,
        room: 'Online',
        totalMarks: 20,
        questions,
        opensAt: new Date(now - 60_000),
        closesAt: new Date(now + 30 * 60_000),
        isDateSheetPublished: true,
      },
      {
        id: seatedExamId,
        courseId,
        title: 'Seated Fixture Exam',
        type: 'midterm',
        date: new Date(now + 24 * 60 * 60_000),
        startTime: '11:00',
        durationMinutes: 60,
        room: 'Exam Hall 8',
        totalMarks: 50,
        isDateSheetPublished: true,
      },
      {
        id: otherExamId,
        courseId: otherCourseId,
        title: 'Unregistered Exam',
        type: 'midterm',
        date: new Date(now),
        startTime: '09:00',
        durationMinutes: 60,
        room: 'Exam Hall 9',
        totalMarks: 50,
        opensAt: new Date(now - 60_000),
        closesAt: new Date(now + 30 * 60_000),
        questions,
        isDateSheetPublished: true,
      },
    ],
  })

  await agent.post('/api/auth/login').send({ identifier: email, password }).expect(200)
  await otherAgent.post('/api/auth/login').send({ identifier: otherEmail, password }).expect(200)
})

afterAll(async () => {
  const ids = [examId, seatedExamId, otherExamId]
  await prisma.result.deleteMany({ where: { examId: { in: ids } } })
  await prisma.examAttempt.deleteMany({ where: { examId: { in: ids } } })
  await prisma.exam.deleteMany({ where: { id: { in: ids } } })
  await prisma.registration.deleteMany({ where: { courseId: { in: [courseId, otherCourseId] } } })
  await prisma.course.deleteMany({ where: { id: { in: [courseId, otherCourseId] } } })
  await prisma.user.deleteMany({ where: { email: { in: [email, otherEmail] } } })
})

describe('date sheet and exam entry', () => {
  it('returns a personalized date sheet for registered and published exams only', async () => {
    const res = await agent.get('/api/exams/datesheet/my').expect(200)
    const ids = res.body.entries.map((entry: { id: string }) => entry.id)

    expect(ids).toContain(seatedExamId)
    expect(ids).not.toContain(otherExamId)
    // Online papers are not room entries on the printable sheet.
    expect(ids).not.toContain(examId)
    expect(res.body.published).toBe(true)
    expect(res.body.feePaid).toBe(true)
  })

  it('blocks an exam for a course the student is not registered in', async () => {
    const res = await agent.post(`/api/exams/${otherExamId}/start`).expect(403)
    expect(res.body.error.code).toBe('NOT_REGISTERED')
  })

  it('blocks an unpaid student from starting an exam', async () => {
    const res = await otherAgent.post(`/api/exams/${examId}/start`).expect(403)
    expect(res.body.error.code).toBe('FEE_UNPAID')
  })

  it('never sends the answer key before submission', async () => {
    const res = await agent.post(`/api/exams/${examId}/start`).expect(200)
    expect(res.body.questions).toHaveLength(2)
    expect(JSON.stringify(res.body.questions)).not.toContain('correctIndex')
    expect(new Date(res.body.deadline).getTime()).toBeLessThanOrEqual(
      new Date(res.body.serverNow).getTime() + 10 * 60_000 + 2_000,
    )
  })

  it('saves answers and rejects a second start after submission', async () => {
    const start = await agent.post(`/api/exams/${examId}/start`).expect(200)

    const saved = await agent
      .patch(`/api/exams/attempts/${start.body.attemptId}/answers`)
      .send({ answers: [{ questionId: 'q1', choice: 1 }] })
      .expect(200)
    expect(saved.body.saved).toBe(true)

    const submit = await agent
      .post(`/api/exams/${examId}/submit`)
      .send({
        answers: [
          { questionId: 'q1', choice: 1 },
          { questionId: 'q2', choice: 0 },
        ],
      })
      .expect(200)
    expect(submit.body.score).toBe(20)
    expect(submit.body.grade.grade).toBe('A+')

    const restart = await agent.post(`/api/exams/${examId}/start`).expect(409)
    expect(restart.body.error.code).toBe('ALREADY_ATTEMPTED')
  })

  it('hides results until an admin publishes them, then scores and CGPA appear', async () => {
    const hidden = await agent.get('/api/results/my').expect(200)
    expect(hidden.body.publishedResults).toBe(0)

    const admin = request.agent(app)
    const adminEmail = `exam.admin.${stem}@orbit.test`
    await prisma.user.create({
      data: {
        name: 'Exam Admin',
        rollNumber: `EXA-${stem}`,
        email: adminEmail,
        passwordHash: await bcrypt.hash(password, 10),
        role: 'admin',
        semester: 0,
        department: 'Administration',
      },
    })
    await admin.post('/api/auth/login').send({ identifier: adminEmail, password }).expect(200)

    await admin.patch('/api/admin/results/publish').send({ examId, published: true }).expect(200)

    const published = await agent.get('/api/results/my').expect(200)
    expect(published.body.publishedResults).toBe(1)
    expect(published.body.semesters[0].courses[0].grade).toBe('A+')
    expect(published.body.semesters[0].gpa).toBe(4)
    expect(published.body.cgpa).toBe(4)

    const other = await otherAgent.get('/api/results/my').expect(200)
    expect(other.body.publishedResults).toBe(0)

    await prisma.user.deleteMany({ where: { email: adminEmail } })
  })
})

describe('academic helpers', () => {
  it('detects a room clash and a shared-group clash', () => {
    const base = {
      title: 'x',
      room: 'Hall 1',
      date: new Date('2026-12-20T00:00:00Z'),
      startTime: '09:00',
      durationMinutes: 120,
    }
    const clashes = detectClashes([
      { ...base, id: 'a', course: { code: 'CSC1', semester: 5, department: 'CS' } },
      { ...base, id: 'b', course: { code: 'CSC2', semester: 5, department: 'CS' } },
      { ...base, id: 'c', room: 'Hall 2', course: { code: 'CSC3', semester: 5, department: 'CS' } },
    ])

    expect(clashes.some((clash) => clash.type === 'room')).toBe(true)
    expect(clashes.some((clash) => clash.type === 'group')).toBe(true)
  })

  it('caps the deadline at the window close and maps grades', () => {
    const started = new Date('2026-12-20T09:00:00Z')
    const deadline = attemptDeadline(started, {
      durationMinutes: 60,
      closesAt: new Date('2026-12-20T09:30:00Z'),
    })
    expect(deadline.toISOString()).toBe('2026-12-20T09:30:00.000Z')

    expect(gradeFor(92).grade).toBe('A+')
    expect(gradeFor(82).grade).toBe('A-')
    expect(gradeFor(49).grade).toBe('F')
  })
})
