export type Role = 'student' | 'admin' | 'teacher'

export type User = {
  id: string
  name: string
  rollNumber: string
  email: string
  role: Role
  semester: number
  department: string
  isFeeDefaulter: boolean
}

export type ChallanStatus = 'generated' | 'paid' | 'rejected'

export type Challan = {
  id: string
  challanNumber: string
  amount: number
  status: ChallanStatus
  dueDate: string
  paidAt: string | null
  semester: number
  verificationCode: string | null
  studentName: string | null
  rollNumber: string | null
}

export type MyChallanResponse = {
  challan: Challan | null
  isFeeDefaulter: boolean
}

export type PaymentResponse = {
  status: ChallanStatus
  alreadyPaid: boolean
  message: string
  challan: Challan
}

export type VerifyResultName = 'paid' | 'unpaid' | 'rejected' | 'code_mismatch' | 'invalid'

export type VerifyResult = {
  result: VerifyResultName
  message: string
  challan: {
    challanNumber: string
    amount: number
    semester: number
    dueDate: string
    paidAt: string | null
    status: ChallanStatus
    studentName: string
  } | null
}

export type AdminChallan = Challan & { createdAt: string }

export type Paginated<T> = {
  data: T[]
  meta: { page: number; pageSize: number; total: number; totalPages: number }
}
