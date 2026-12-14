export type TimetableSession = {
  id: string
  dayOfWeek: number
  startTime: string
  endTime: string
  room: string
  teacher: string
  course: { id: string; code: string; title: string }
}

export type TimetableResponse = {
  semester: number | null
  courses: { id: string; code: string; title: string }[]
  sessions: TimetableSession[]
  missingTimetable: string[]
}

export type AttendanceCourse = {
  id: string
  code: string
  title: string
  creditHours: number
  held: number
  present: number
  late: number
  absent: number
  percent: number
  short: boolean
}

export type AttendanceResponse = {
  courses: AttendanceCourse[]
  overall: { held: number; attended: number; percent: number; belowThreshold: number }
  recent: { id: string; date: string; status: 'present' | 'absent' | 'late'; courseCode: string; courseTitle: string }[]
}

export type HelpMessage = {
  id: string
  subject: string
  body: string
  reply: string | null
  status: 'open' | 'answered'
  createdAt: string
  repliedAt: string | null
}

export type HelpResponse = { data: HelpMessage[]; openCount: number }
