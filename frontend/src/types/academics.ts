export type DateSheetEntry = {
  id: string
  courseCode: string
  courseTitle: string
  title: string
  type: 'midterm' | 'final'
  date: string
  startTime: string
  durationMinutes: number
  room: string
  totalMarks: number
  revised: boolean
  blocked: string | null
}

export type DateSheetResponse = {
  semester: number
  published: boolean
  feePaid: boolean
  entries: DateSheetEntry[]
  onlineExams: number
}

export type ExamListItem = {
  id: string
  title: string
  type: 'midterm' | 'final'
  courseCode: string
  courseTitle: string
  durationMinutes: number
  totalMarks: number
  opensAt: string | null
  closesAt: string | null
  questionCount: number
  canTake: boolean
  reason: string | null
  attempt: {
    id: string
    status: 'in_progress' | 'submitted' | 'auto_submitted'
    score: number | null
    submittedAt: string | null
  } | null
}

export type ExamListResponse = { feePaid: boolean; data: ExamListItem[] }

export type ExamStartResponse = {
  attemptId: string
  exam: { id: string; title: string; courseCode: string; durationMinutes: number; totalMarks: number }
  questions: { id: string; text: string; options: string[] }[]
  answers: { questionId: string; choice: number }[]
  startedAt: string
  deadline: string
  serverNow: string
}

export type ExamSubmitResponse = {
  status: 'submitted' | 'auto_submitted'
  score: number
  totalMarks: number
  percent: number
  grade: { grade: string; points: number }
  alreadySubmitted: boolean
}

export type GradeRow = { grade: string; min: number; points: number }

export type ResultCourse = {
  course: { id: string; code: string; title: string; creditHours: number; semester: number }
  marks: number
  totalMarks: number
  percent: number
  grade: string
  points: number
  exams: { title: string; marks: number; totalMarks: number }[]
}

export type ResultSemester = {
  semester: number
  courses: ResultCourse[]
  credits: number
  gpa: number
  runningCgpa: number
}

export type ResultsResponse = {
  semesters: ResultSemester[]
  cgpa: number
  totalCredits: number
  publishedResults: number
  scale: GradeRow[]
}
