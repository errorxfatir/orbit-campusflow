export type Window = {
  id: string
  semester: number
  startTime: string
  endTime: string
  isOpen: boolean
}

export type Course = {
  id: string
  code: string
  title: string
  creditHours: number
  semester: number
  department: string
  totalSeats: number
  enrolledCount: number
  remainingSeats: number
  myStatus: 'registered' | 'waitlisted' | null
  waitlistPosition: number | null
}

export type CourseListResponse = {
  data: Course[]
  meta: {
    page: number
    pageSize: number
    total: number
    totalPages: number
    creditHours: number
    maxCreditHours: number
    window: Window | null
  }
}

export type RegistrationRow = {
  id: string
  status: 'registered' | 'waitlisted'
  waitlistPosition: number | null
  createdAt: string
  course: {
    id: string
    code: string
    title: string
    creditHours: number
    semester: number
    totalSeats: number
    enrolledCount: number
  }
}

export type MyRegistrationsResponse = {
  data: RegistrationRow[]
  meta: {
    creditHours: number
    maxCreditHours: number
    window: Window | null
  }
}

export type RegisterResponse = {
  status: 'registered' | 'waitlisted'
  message: string
  remainingSeats: number
}

export type DropResponse = {
  message: string
  promoted: { studentName: string; courseCode: string } | null
}
