import bcrypt from 'bcrypt'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createApp } from '../src/app.js'
import { prisma } from '../src/lib/prisma.js'

const app = createApp()
const suffix = Math.random().toString(36).slice(2, 8)
const password = 'Orbit@Test1'

const emailA = `test.a.${suffix}@orbit.test`
const emailB = `test.b.${suffix}@orbit.test`
const adminEmail = `test.admin.${suffix}@orbit.test`

let studentAId = ''
let challanAId = ''
let challanBId = ''

const agentA = request.agent(app)
const agentB = request.agent(app)
const adminAgent = request.agent(app)

beforeAll(async () => {
  const hash = await bcrypt.hash(password, 10)

  const [a, b] = await Promise.all([
    prisma.user.create({
      data: {
        name: 'Test Student A',
        rollNumber: `TEST-A-${suffix}`,
        email: emailA,
        passwordHash: hash,
        semester: 5,
        department: 'Computer Science',
      },
    }),
    prisma.user.create({
      data: {
        name: 'Test Student B',
        rollNumber: `TEST-B-${suffix}`,
        email: emailB,
        passwordHash: hash,
        semester: 5,
        department: 'Computer Science',
      },
    }),
    prisma.user.create({
      data: {
        name: 'Test Admin',
        rollNumber: `TEST-ADMIN-${suffix}`,
        email: adminEmail,
        passwordHash: hash,
        role: 'admin',
        semester: 0,
        department: 'Administration',
      },
    }),
  ])

  studentAId = a.id

  const challanPrefix = `T-${suffix.toUpperCase()}`
  const [paid, other, unpaid] = await Promise.all([
    prisma.challan.create({
      data: {
        challanNumber: `${challanPrefix}-PAID`,
        studentId: a.id,
        amount: 68500,
        status: 'generated',
        dueDate: new Date('2026-12-20T17:00:00Z'),
        semester: 5,
      },
    }),
    prisma.challan.create({
      data: {
        challanNumber: `${challanPrefix}-OTHER`,
        studentId: b.id,
        amount: 68500,
        status: 'generated',
        dueDate: new Date('2026-12-20T17:00:00Z'),
        semester: 5,
      },
    }),
    prisma.challan.create({
      data: {
        challanNumber: `${challanPrefix}-UNPAID`,
        studentId: a.id,
        amount: 68500,
        status: 'generated',
        dueDate: new Date('2026-12-20T17:00:00Z'),
        semester: 5,
      },
    }),
  ])

  challanAId = paid.id
  challanBId = other.id
  expect(unpaid.id).toBeTruthy()

  await adminAgent.post('/api/auth/login').send({ identifier: adminEmail, password }).expect(200)
})

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { in: [emailA, emailB, adminEmail] } } })
  await prisma.$disconnect()
})

describe('authentication', () => {
  it('rejects a wrong password with a clear message', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ identifier: emailA, password: 'wrong-password' })
      .expect(401)

    expect(res.body.error.code).toBe('INVALID_CREDENTIALS')
  })

  it('signs in by email and restores the session from the cookie', async () => {
    const res = await agentA
      .post('/api/auth/login')
      .send({ identifier: emailA, password })
      .expect(200)

    expect(res.body.user.email).toBe(emailA)
    expect(res.body.user.passwordHash).toBeUndefined()
    expect(res.headers['set-cookie']?.[0]).toContain('orbit_session')
    expect(res.headers['set-cookie']?.[0]).toContain('HttpOnly')

    const me = await agentA.get('/api/auth/me').expect(200)
    expect(me.body.user.id).toBe(studentAId)
  })

  it('signs in with a roll number', async () => {
    await request(app)
      .post('/api/auth/login')
      .send({ identifier: `TEST-B-${suffix}`, password })
      .expect(200)
  })

  it('rejects unauthenticated access to protected routes', async () => {
    await request(app).get('/api/fees/my-challan').expect(401)
    await request(app).get('/api/admin/challans').expect(401)
  })

  it('keeps students out of admin routes', async () => {
    const res = await agentA.get('/api/admin/challans').expect(403)
    expect(res.body.error.code).toBe('FORBIDDEN')
  })

  it('lets an admin list challans with pagination', async () => {
    const res = await adminAgent.get('/api/admin/challans?page=1&pageSize=5').expect(200)
    expect(res.body.data.length).toBeLessThanOrEqual(5)
    expect(res.body.meta.page).toBe(1)
    expect(res.body.meta.total).toBeGreaterThan(0)
  })

  it('logs out and clears the cookie', async () => {
    await agentB.post('/api/auth/login').send({ identifier: emailB, password }).expect(200)
    await agentB.get('/api/auth/me').expect(200)
    await agentB.post('/api/auth/logout').expect(200)
    await agentB.get('/api/auth/me').expect(401)
  })
})

describe('fees', () => {
  it('returns only the signed-in student challan', async () => {
    const res = await agentA.get('/api/fees/my-challan').expect(200)
    expect(res.body.challan.studentName).toBe('Test Student A')

    const agentOther = request.agent(app)
    await agentOther.post('/api/auth/login').send({ identifier: emailB, password }).expect(200)
    const other = await agentOther.get('/api/fees/my-challan').expect(200)

    expect(other.body.challan.studentName).toBe('Test Student B')
    expect(other.body.challan.challanNumber).not.toBe(res.body.challan.challanNumber)
  })

  it('blocks paying another student challan', async () => {
    await agentA.post(`/api/fees/pay/${challanBId}`).expect(403)
  })

  it('pays once and returns the same receipt on a repeat request', async () => {
    const first = await agentA.post(`/api/fees/pay/${challanAId}`).expect(200)
    expect(first.body.status).toBe('paid')
    expect(first.body.alreadyPaid).toBe(false)
    expect(first.body.challan.verificationCode).toMatch(/^ORB-[0-9A-F]{10}$/)

    const paidAt = first.body.challan.paidAt
    const code = first.body.challan.verificationCode

    const second = await agentA.post(`/api/fees/pay/${challanAId}`).expect(200)
    expect(second.body.alreadyPaid).toBe(true)
    expect(second.body.challan.paidAt).toBe(paidAt)
    expect(second.body.challan.verificationCode).toBe(code)
  })

  it('does not duplicate a payment under parallel requests', async () => {
    const parallel = await Promise.all(
      Array.from({ length: 6 }, () => agentA.post(`/api/fees/pay/${challanAId}`)),
    )
    for (const res of parallel) {
      expect(res.status).toBe(200)
    }
    const codes = new Set(parallel.map((res) => res.body.challan.verificationCode))
    expect(codes.size).toBe(1)

    const stored = await prisma.challan.findUniqueOrThrow({ where: { id: challanAId } })
    expect(stored.status).toBe('paid')
    expect(stored.paidAt).not.toBeNull()
  })

  it('verifies paid, unpaid, invalid and wrong-code challans', async () => {
    const paid = await prisma.challan.findUniqueOrThrow({ where: { id: challanAId } })

    const ok = await request(app)
      .get(`/api/fees/verify/${paid.challanNumber}?code=${paid.verificationCode}`)
      .expect(200)
    expect(ok.body.result).toBe('paid')

    const wrong = await request(app)
      .get(`/api/fees/verify/${paid.challanNumber}?code=ORB-0000000000`)
      .expect(200)
    expect(wrong.body.result).toBe('code_mismatch')

    const unpaid = await request(app).get(`/api/fees/verify/${`T-${suffix.toUpperCase()}-UNPAID`}`).expect(200)
    expect(unpaid.body.result).toBe('unpaid')

    const invalid = await request(app).get('/api/fees/verify/DOES-NOT-EXIST').expect(200)
    expect(invalid.body.result).toBe('invalid')
  })

  it('rejects a challan and then reports it as rejected', async () => {
    const paid = await prisma.challan.findUniqueOrThrow({ where: { id: challanAId } })

    const rejected = await adminAgent
      .patch(`/api/admin/challans/${paid.id}/reject`)
      .expect(200)
    expect(rejected.body.challan.status).toBe('rejected')

    const verified = await request(app)
      .get(`/api/fees/verify/${paid.challanNumber}?code=${paid.verificationCode}`)
      .expect(200)
    expect(verified.body.result).toBe('rejected')

    await agentA.post(`/api/fees/pay/${paid.id}`).expect(409)
  })

  it('finds a challan by student name and filters by status', async () => {
    const search = await adminAgent
      .get(`/api/admin/challans?q=${encodeURIComponent('Test Student A')}`)
      .expect(200)
    expect(search.body.data.every((row: { studentName: string }) => row.studentName === 'Test Student A')).toBe(true)

    const unpaid = await adminAgent.get('/api/admin/challans?status=generated&q=Test').expect(200)
    expect(unpaid.body.data.every((row: { status: string }) => row.status === 'generated')).toBe(true)
  })
})
