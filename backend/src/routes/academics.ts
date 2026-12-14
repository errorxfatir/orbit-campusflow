import { Router } from 'express'
import { computeResults } from '../lib/academics.js'
import { requireAuth } from '../lib/auth.js'
import { prisma } from '../lib/prisma.js'

const router = Router()
router.use(requireAuth)

/** The student's registered courses, and the weekly classes of each course. */
router.get('/timetable', async (req, res) => {
  const registrations = await prisma.registration.findMany({
    where: { studentId: req.user!.id, status: 'registered' },
    select: { courseId: true, course: { select: { code: true, title: true, semester: true } } },
  })

  const courseIds = registrations.map((row) => row.courseId)
  const sessions = courseIds.length
    ? await prisma.classSession.findMany({
        where: { courseId: { in: courseIds } },
        orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        select: {
          id: true,
          dayOfWeek: true,
          startTime: true,
          endTime: true,
          room: true,
          teacher: true,
          course: { select: { id: true, code: true, title: true } },
        },
      })
    : []

  const courses = registrations.map((row) => ({
    id: row.courseId,
    code: row.course.code,
    title: row.course.title,
  }))

  res.json({
    semester: registrations[0]?.course.semester ?? null,
    courses,
    sessions,
    /** Courses with no class in the timetable yet. */
    missingTimetable: courses
      .filter((course) => !sessions.some((session) => session.course.id === course.id))
      .map((course) => course.code),
  })
})

/** How many classes the student attended per course, and the latest marks. */
router.get('/attendance', async (req, res) => {
  const rows = await prisma.attendance.findMany({
    where: { studentId: req.user!.id },
    orderBy: { date: 'desc' },
    select: {
      id: true,
      date: true,
      status: true,
      course: { select: { id: true, code: true, title: true, creditHours: true } },
    },
  })

  const byCourse = new Map<
    string,
    {
      id: string
      code: string
      title: string
      creditHours: number
      held: number
      present: number
      late: number
      absent: number
    }
  >()

  for (const row of rows) {
    const entry = byCourse.get(row.course.id) ?? {
      ...row.course,
      held: 0,
      present: 0,
      late: 0,
      absent: 0,
    }
    entry.held += 1
    entry[row.status] += 1
    byCourse.set(row.course.id, entry)
  }

  const courses = [...byCourse.values()]
    .map((entry) => ({
      ...entry,
      /** Late counts as present for the percentage, as most campuses do. */
      percent: entry.held ? Math.round(((entry.present + entry.late) / entry.held) * 1000) / 10 : 0,
      short: entry.held ? entry.present + entry.late < entry.held * 0.75 : false,
    }))
    .sort((a, b) => a.code.localeCompare(b.code))

  const held = courses.reduce((sum, row) => sum + row.held, 0)
  const attended = courses.reduce((sum, row) => sum + row.present + row.late, 0)

  res.json({
    courses,
    overall: {
      held,
      attended,
      percent: held ? Math.round((attended / held) * 1000) / 10 : 0,
      belowThreshold: courses.filter((row) => row.short).length,
    },
    recent: rows.slice(0, 12).map((row) => ({
      id: row.id,
      date: row.date,
      status: row.status,
      courseCode: row.course.code,
      courseTitle: row.course.title,
    })),
  })
})

/** Everything a printed transcript needs, from published results only. */
router.get('/transcript', async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      name: true,
      rollNumber: true,
      email: true,
      semester: true,
      department: true,
      isFeeDefaulter: true,
    },
  })

  const results = await computeResults(req.user!.id)
  const attendance = await prisma.attendance.findMany({
    where: { studentId: req.user!.id },
    select: { status: true },
  })
  const attended = attendance.filter((row) => row.status !== 'absent').length

  res.json({
    student: user,
    ...results,
    attendance: {
      held: attendance.length,
      attended,
      percent: attendance.length ? Math.round((attended / attendance.length) * 1000) / 10 : 0,
    },
    issuedAt: new Date(),
  })
})

export default router
