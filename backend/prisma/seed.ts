/**
 * Deterministic seed for Orbit / CampusFlow.
 *
 *   cd backend && npm run db:seed
 *
 * Safe to run many times: every record is upserted on a unique key, so no
 * duplicates appear. Names, roll numbers and amounts are fictional.
 */
import bcrypt from 'bcrypt'
import { PrismaClient, type ChallanStatus, type ExamType } from '@prisma/client'

const prisma = new PrismaClient()

const STUDENT_PASSWORD = 'Orbit@123'
const ADMIN_PASSWORD = 'Orbit@Admin1'
const SEMESTER = 5
const FEE_AMOUNT = 68500

type StudentSeed = {
  name: string
  rollNumber: string
  email: string
  paid: boolean
  defaulter?: boolean
}

const students: StudentSeed[] = [
  { name: 'Fatir Imtiaz', rollNumber: 'CIIT/SP24/BSCS-0142', email: 'fatir.imtiaz@orbit.edu', paid: true },
  { name: 'Ayesha Khan', rollNumber: 'CIIT/SP24/BSCS-0118', email: 'ayesha.khan@orbit.edu', paid: true },
  { name: 'Hamza Tariq', rollNumber: 'CIIT/SP24/BSCS-0126', email: 'hamza.tariq@orbit.edu', paid: false },
  { name: 'Zainab Ali', rollNumber: 'CIIT/SP23/BSCS-0091', email: 'zainab.ali@orbit.edu', paid: false },
  { name: 'Bilal Ahmad', rollNumber: 'CIIT/SP22/BSCS-0034', email: 'bilal.ahmad@orbit.edu', paid: false, defaulter: true },
  { name: 'Maryam Noor', rollNumber: 'CIIT/SP24/BSCS-0107', email: 'maryam.noor@orbit.edu', paid: true },
  { name: 'Usman Raza', rollNumber: 'CIIT/SP24/BSCS-0155', email: 'usman.raza@orbit.edu', paid: true },
  { name: 'Sana Iqbal', rollNumber: 'CIIT/SP24/BSCS-0163', email: 'sana.iqbal@orbit.edu', paid: true },
  { name: 'Ali Hassan', rollNumber: 'CIIT/SP24/BSCS-0171', email: 'ali.hassan@orbit.edu', paid: true },
  { name: 'Hira Shah', rollNumber: 'CIIT/SP24/BSCS-0188', email: 'hira.shah@orbit.edu', paid: true },
]

const courses = [
  { code: 'CSC301', title: 'Operating Systems', creditHours: 3, totalSeats: 40 },
  { code: 'CSC302', title: 'Database Systems', creditHours: 3, totalSeats: 40 },
  { code: 'CSC303', title: 'Web Engineering', creditHours: 3, totalSeats: 30 },
  { code: 'CSC304', title: 'Design and Analysis of Algorithms', creditHours: 3, totalSeats: 35 },
  { code: 'CSC305', title: 'Computer Networks', creditHours: 3, totalSeats: 35 },
  { code: 'CSC306', title: 'Artificial Intelligence', creditHours: 3, totalSeats: 5 },
  { code: 'HUM301', title: 'Technical Writing', creditHours: 2, totalSeats: 3 },
  { code: 'MTH301', title: 'Probability and Statistics', creditHours: 3, totalSeats: 30 },
]

const examPlan: {
  id: string
  code: string
  title: string
  type: ExamType
  date: string
  startTime: string
  durationMinutes: number
  room: string
  totalMarks: number
}[] = [
  { id: 'exam-os-mid', code: 'CSC301', title: 'Operating Systems — Midterm', type: 'midterm', date: '2026-12-20T00:00:00Z', startTime: '09:00', durationMinutes: 120, room: 'Exam Hall 1', totalMarks: 50 },
  { id: 'exam-db-mid', code: 'CSC302', title: 'Database Systems — Midterm', type: 'midterm', date: '2026-12-21T00:00:00Z', startTime: '09:00', durationMinutes: 120, room: 'Exam Hall 1', totalMarks: 50 },
  { id: 'exam-web-mid', code: 'CSC303', title: 'Web Engineering — Midterm', type: 'midterm', date: '2026-12-22T00:00:00Z', startTime: '09:00', durationMinutes: 120, room: 'Exam Hall 2', totalMarks: 50 },
  { id: 'exam-daa-mid', code: 'CSC304', title: 'Algorithms — Midterm', type: 'midterm', date: '2026-12-23T00:00:00Z', startTime: '09:00', durationMinutes: 120, room: 'Exam Hall 1', totalMarks: 50 },
  // Same day as Algorithms, later slot: no room clash. Move it to 09:00 to see
  // the clash check block publication.
  { id: 'exam-net-mid', code: 'CSC305', title: 'Computer Networks — Midterm', type: 'midterm', date: '2026-12-23T00:00:00Z', startTime: '14:00', durationMinutes: 120, room: 'Exam Hall 3', totalMarks: 50 },
  { id: 'exam-ai-mid', code: 'CSC306', title: 'Artificial Intelligence — Midterm', type: 'midterm', date: '2026-12-24T00:00:00Z', startTime: '09:00', durationMinutes: 120, room: 'Exam Hall 3', totalMarks: 50 },
]

const quizQuestions = [
  {
    id: 'q1',
    text: 'Which normal form removes partial dependencies?',
    options: ['1NF', '2NF', '3NF', 'BCNF'],
    correctIndex: 1,
  },
  {
    id: 'q2',
    text: 'What does SQL stand for?',
    options: ['Structured Query Language', 'Simple Question Language', 'Sequential Query Logic', 'Standard Quality Layer'],
    correctIndex: 0,
  },
  {
    id: 'q3',
    text: 'Which key uniquely identifies a row in a table?',
    options: ['Foreign key', 'Candidate key', 'Composite attribute', 'Index'],
    correctIndex: 1,
  },
  {
    id: 'q4',
    text: 'A transaction that satisfies all-or-nothing follows which property?',
    options: ['Atomicity', 'Durability', 'Isolation', 'Consistency'],
    correctIndex: 0,
  },
  {
    id: 'q5',
    text: 'Which join returns rows with matches in both tables only?',
    options: ['LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN', 'FULL JOIN'],
    correctIndex: 2,
  },
  {
    id: 'q6',
    text: 'Which command removes a table and its data permanently?',
    options: ['DELETE', 'TRUNCATE', 'DROP', 'ALTER'],
    correctIndex: 2,
  },
  {
    id: 'q7',
    text: 'What is the main purpose of an index?',
    options: ['Enforce passwords', 'Speed up reads', 'Store backups', 'Compress rows'],
    correctIndex: 1,
  },
  {
    id: 'q8',
    text: 'Which isolation problem allows a read to see uncommitted data?',
    options: ['Dirty read', 'Phantom read', 'Lost update', 'Deadlock'],
    correctIndex: 0,
  },
  {
    id: 'q9',
    text: 'Which SQL clause filters groups after aggregation?',
    options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'],
    correctIndex: 1,
  },
  {
    id: 'q10',
    text: 'A foreign key enforces which kind of integrity?',
    options: ['Entity integrity', 'Referential integrity', 'Domain integrity', 'Physical integrity'],
    correctIndex: 1,
  },
  {
    id: 'q11',
    text: 'Which statement starts a transaction in PostgreSQL?',
    options: ['START TRANSACTION', 'OPEN', 'LOCK TABLE', 'COMMIT'],
    correctIndex: 0,
  },
  {
    id: 'q12',
    text: 'Which structure best stores many-to-many relationships?',
    options: ['A JSON column', 'A junction table', 'A unique index', 'A view'],
    correctIndex: 1,
  },
]

async function main() {
  console.log('Seeding Orbit database…')

  const [studentHash, adminHash] = await Promise.all([
    bcrypt.hash(STUDENT_PASSWORD, 12),
    bcrypt.hash(ADMIN_PASSWORD, 12),
  ])

  const admin = await prisma.user.upsert({
    where: { email: 'admin@orbit.edu' },
    update: {
      name: 'Dr. Nadia Rehman',
      rollNumber: 'ADMIN-0001',
      passwordHash: adminHash,
      role: 'admin',
      semester: 0,
      department: 'Administration',
    },
    create: {
      name: 'Dr. Nadia Rehman',
      rollNumber: 'ADMIN-0001',
      email: 'admin@orbit.edu',
      passwordHash: adminHash,
      role: 'admin',
      semester: 0,
      department: 'Administration',
    },
  })

  const seenStudents = []
  for (const [index, student] of students.entries()) {
    const user = await prisma.user.upsert({
      where: { email: student.email },
      update: {
        name: student.name,
        rollNumber: student.rollNumber,
        passwordHash: studentHash,
        semester: SEMESTER,
        department: 'Computer Science',
        isFeeDefaulter: Boolean(student.defaulter),
      },
      create: {
        name: student.name,
        rollNumber: student.rollNumber,
        email: student.email,
        passwordHash: studentHash,
        semester: SEMESTER,
        department: 'Computer Science',
        isFeeDefaulter: Boolean(student.defaulter),
      },
    })

    const challanNumber = `ORB-S5-2026-${String(index + 1).padStart(4, '0')}`
    const status: ChallanStatus = student.paid ? 'paid' : 'generated'
    await prisma.challan.upsert({
      where: { challanNumber },
      update: {
        studentId: user.id,
        amount: FEE_AMOUNT,
        status,
        dueDate: new Date('2026-12-20T17:00:00+05:00'),
        semester: SEMESTER,
        paidAt: student.paid ? new Date('2026-12-05T11:30:00+05:00') : null,
        verificationCode: student.paid ? `ORB-${challanNumber.slice(-4)}-PAID` : null,
      },
      create: {
        challanNumber,
        studentId: user.id,
        amount: FEE_AMOUNT,
        status,
        dueDate: new Date('2026-12-20T17:00:00+05:00'),
        semester: SEMESTER,
        paidAt: student.paid ? new Date('2026-12-05T11:30:00+05:00') : null,
        verificationCode: student.paid ? `ORB-${challanNumber.slice(-4)}-PAID` : null,
      },
    })

    seenStudents.push(user)
  }

  for (const course of courses) {
    await prisma.course.upsert({
      where: { code: course.code },
      update: {
        title: course.title,
        creditHours: course.creditHours,
        semester: SEMESTER,
        department: 'Computer Science',
        totalSeats: course.totalSeats,
      },
      create: {
        code: course.code,
        title: course.title,
        creditHours: course.creditHours,
        semester: SEMESTER,
        department: 'Computer Science',
        totalSeats: course.totalSeats,
        enrolledCount: 0,
      },
    })
  }

  for (const exam of examPlan) {
    const course = await prisma.course.findUniqueOrThrow({ where: { code: exam.code } })
    await prisma.exam.upsert({
      where: { id: exam.id },
      update: {
        courseId: course.id,
        title: exam.title,
        type: exam.type,
        date: new Date(exam.date),
        startTime: exam.startTime,
        durationMinutes: exam.durationMinutes,
        room: exam.room,
        totalMarks: exam.totalMarks,
        isDateSheetPublished: true,
        isResultPublished: false,
        revised: false,
      },
      create: {
        id: exam.id,
        courseId: course.id,
        title: exam.title,
        type: exam.type,
        date: new Date(exam.date),
        startTime: exam.startTime,
        durationMinutes: exam.durationMinutes,
        room: exam.room,
        totalMarks: exam.totalMarks,
        isDateSheetPublished: true,
      },
    })
  }

  const quizCourse = await prisma.course.findUniqueOrThrow({ where: { code: 'CSC302' } })
  const now = Date.now()
  await prisma.exam.upsert({
    where: { id: 'exam-db-quiz' },
    update: {
      courseId: quizCourse.id,
      title: 'Database Systems — Online Quiz',
      type: 'midterm',
      date: new Date(now),
      startTime: '00:00',
      durationMinutes: 20,
      room: 'Online',
      totalMarks: quizQuestions.length,
      questions: quizQuestions,
      opensAt: new Date(now - 10 * 60_000),
      closesAt: new Date(now + 120 * 60_000),
      isDateSheetPublished: false,
      isResultPublished: false,
    },
    create: {
      id: 'exam-db-quiz',
      courseId: quizCourse.id,
      title: 'Database Systems — Online Quiz',
      type: 'midterm',
      date: new Date(now),
      startTime: '00:00',
      durationMinutes: 20,
      room: 'Online',
      totalMarks: quizQuestions.length,
      questions: quizQuestions,
      opensAt: new Date(now - 10 * 60_000),
      closesAt: new Date(now + 120 * 60_000),
    },
  })

  const windowStart = new Date(now - 60 * 60_000)
  const windowEnd = new Date(now + 7 * 24 * 60 * 60_000)
  await prisma.registrationWindow.upsert({
    where: { semester: SEMESTER },
    update: { startTime: windowStart, endTime: windowEnd, isOpen: true },
    create: { semester: SEMESTER, startTime: windowStart, endTime: windowEnd, isOpen: true },
  })

  // Demo registrations so the student dashboard, date sheet and results have content.
  const demoStudent = await prisma.user.findUniqueOrThrow({
    where: { email: 'fatir.imtiaz@orbit.edu' },
  })
  const demoCourses = await prisma.course.findMany({
    where: { code: { in: ['CSC301', 'CSC302', 'CSC303', 'CSC305'] } },
  })
  for (const course of demoCourses) {
    await prisma.registration.upsert({
      where: { studentId_courseId: { studentId: demoStudent.id, courseId: course.id } },
      update: { status: 'registered', waitlistPosition: null },
      create: { studentId: demoStudent.id, courseId: course.id, status: 'registered' },
    })
  }

  for (const course of await prisma.course.findMany({ select: { id: true } })) {
    const enrolled = await prisma.registration.count({
      where: { courseId: course.id, status: 'registered' },
    })
    await prisma.course.update({ where: { id: course.id }, data: { enrolledCount: enrolled } })
  }

  // A fresh online quiz on every seed, so the demo account can take it again.
  await prisma.examAttempt.deleteMany({
    where: { examId: 'exam-db-quiz', studentId: demoStudent.id },
  })
  await prisma.result.deleteMany({ where: { examId: 'exam-db-quiz', studentId: demoStudent.id } })

  // One graded, published paper so the results page shows a real GPA on first login.
  await prisma.exam.update({ where: { id: 'exam-os-mid' }, data: { isResultPublished: true } })
  await prisma.result.upsert({
    where: { examId_studentId: { examId: 'exam-os-mid', studentId: demoStudent.id } },
    update: { marks: 41, grade: 'A-' },
    create: {
      examId: 'exam-os-mid',
      studentId: demoStudent.id,
      marks: 41,
      totalMarks: 50,
      grade: 'A-',
      semester: SEMESTER,
    },
  })

  // One notice from the office, so the admin list and the student inbox are not empty.
  const officeTitle = 'Orientation week starts Monday'
  let announcement = await prisma.announcement.findFirst({ where: { title: officeTitle } })
  if (!announcement) {
    announcement = await prisma.announcement.create({
      data: {
        title: officeTitle,
        body: 'Orientation for the new semester starts on Monday at 09:00 in the main auditorium. Attendance is marked.',
        audience: 'all',
        authorName: 'Dr. Nadia Rehman',
      },
    })
    await prisma.notification.createMany({
      data: seenStudents.map((student) => ({
        userId: student.id,
        title: officeTitle,
        body: announcement!.body,
        type: 'announcement',
        announcementId: announcement!.id,
      })),
    })
  }

  for (const student of seenStudents) {
    // Seeding twice must not double the inbox.
    const hasWelcome = await prisma.notification.count({
      where: { userId: student.id, title: 'Welcome to Orbit' },
    })
    if (hasWelcome > 0) continue

    await prisma.notification.create({
      data: {
        userId: student.id,
        title: 'Welcome to Orbit',
        body: 'Your semester 5 fee challan is ready in the Fees section.',
        type: 'fee',
      },
    })
  }

  // Weekly timetable, two classes per three-credit course. No room is used twice
  // in the same slot, so the admin room check never fires on the seed data.
  const sessionPlan: Record<string, { day: number; start: string; end: string; room: string; teacher: string }[]> = {
    CSC301: [
      { day: 1, start: '09:00', end: '10:30', room: 'A-101', teacher: 'Dr. Nadia Rehman' },
      { day: 3, start: '09:00', end: '10:30', room: 'A-101', teacher: 'Dr. Nadia Rehman' },
    ],
    CSC302: [
      { day: 1, start: '11:00', end: '12:30', room: 'A-102', teacher: 'Dr. Imran Shah' },
      { day: 3, start: '11:00', end: '12:30', room: 'A-102', teacher: 'Dr. Imran Shah' },
    ],
    CSC303: [
      { day: 2, start: '09:00', end: '10:30', room: 'Lab 1', teacher: 'Ms. Areeba Malik' },
      { day: 4, start: '09:00', end: '10:30', room: 'Lab 1', teacher: 'Ms. Areeba Malik' },
    ],
    CSC304: [
      { day: 2, start: '11:00', end: '12:30', room: 'A-103', teacher: 'Dr. Salman Yousaf' },
      { day: 4, start: '11:00', end: '12:30', room: 'A-103', teacher: 'Dr. Salman Yousaf' },
    ],
    CSC305: [
      { day: 1, start: '14:00', end: '15:30', room: 'A-104', teacher: 'Dr. Hina Qureshi' },
      { day: 5, start: '09:00', end: '10:30', room: 'A-104', teacher: 'Dr. Hina Qureshi' },
    ],
    CSC306: [
      { day: 2, start: '14:00', end: '15:30', room: 'A-105', teacher: 'Dr. Kamran Aziz' },
      { day: 5, start: '11:00', end: '12:30', room: 'A-105', teacher: 'Dr. Kamran Aziz' },
    ],
    HUM301: [{ day: 3, start: '14:00', end: '15:00', room: 'A-106', teacher: 'Ms. Sadia Riaz' }],
    MTH301: [
      { day: 4, start: '14:00', end: '15:30', room: 'A-107', teacher: 'Dr. Faisal Nadeem' },
      { day: 5, start: '14:00', end: '15:30', room: 'A-107', teacher: 'Dr. Faisal Nadeem' },
    ],
  }

  const seededCourses = await prisma.course.findMany({ select: { id: true, code: true } })
  for (const course of seededCourses) {
    for (const session of sessionPlan[course.code] ?? []) {
      await prisma.classSession.upsert({
        where: {
          courseId_dayOfWeek_startTime: {
            courseId: course.id,
            dayOfWeek: session.day,
            startTime: session.start,
          },
        },
        update: { endTime: session.end, room: session.room, teacher: session.teacher },
        create: {
          courseId: course.id,
          dayOfWeek: session.day,
          startTime: session.start,
          endTime: session.end,
          room: session.room,
          teacher: session.teacher,
        },
      })
    }
  }

  // Four past classes per registration, so every attendance figure is real.
  const classDays = [1, 8, 15, 22, 29].map((back) => {
    const date = new Date()
    date.setUTCHours(0, 0, 0, 0)
    date.setUTCDate(date.getUTCDate() - back)
    return date
  })
  // Five fixed week shapes. Every student and course uses a different one, so the
  // percentages differ and one course of the demo account falls under 75%.
  const markPatterns = [
    ['present', 'present', 'present', 'present', 'present'],
    ['present', 'present', 'present', 'late', 'present'],
    ['present', 'absent', 'present', 'present', 'late'],
    ['present', 'present', 'absent', 'absent', 'present'],
    ['present', 'late', 'present', 'present', 'present'],
  ] as const

  const attendanceRows: {
    studentId: string
    courseId: string
    date: Date
    status: 'present' | 'absent' | 'late'
  }[] = []
  const allRegistrations = await prisma.registration.findMany({
    where: { status: 'registered' },
    select: { studentId: true, courseId: true },
  })
  allRegistrations.forEach((row, studentIndex) => {
    const pattern = markPatterns[studentIndex % markPatterns.length]
    classDays.forEach((date, dayIndex) => {
      attendanceRows.push({
        studentId: row.studentId,
        courseId: row.courseId,
        date,
        status: pattern[dayIndex % pattern.length],
      })
    })
  })
  if (attendanceRows.length > 0) {
    // Seeded attendance is demo data: rebuild it, so a reseed matches this plan.
    await prisma.attendance.deleteMany({})
    await prisma.attendance.createMany({ data: attendanceRows, skipDuplicates: true })
  }

  // One open question, so the admin overview has a message to answer.
  const hasHelp = await prisma.helpMessage.count()
  if (hasHelp === 0 && seenStudents.length > 1) {
    await prisma.helpMessage.create({
      data: {
        studentId: seenStudents[1].id,
        subject: 'Challan shows the old amount',
        body: 'My fee challan shows PKR 68,500 but the notice says the amount changed. Can you check it before the due date?',
      },
    })
  }

  console.log('Seed complete.')
  console.log(`  Students: ${seenStudents.length} (2 unpaid, 1 defaulter)`)
  console.log(`  Admin: ${admin.email}`)
  console.log(`  Courses: ${courses.length} (CSC306 has 5 seats, HUM301 has 3)`)
  console.log('  Exams: 6 on the published date sheet + 1 online quiz with 12 questions')
  console.log('  Registration window: OPEN for semester 5')
  console.log('')
  console.log('Demo logins:')
  console.log('  Student : fatir.imtiaz@orbit.edu / Orbit@123   (fees paid)')
  console.log('  Student : hamza.tariq@orbit.edu / Orbit@123   (fees unpaid)')
  console.log('  Admin   : admin@orbit.edu       / Orbit@Admin1')
  console.log('  Roll number login also works: CIIT/SP24/BSCS-0142')
  console.log('  Paid challan to verify: ORB-S5-2026-0001 / ORB-0001-PAID')
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
