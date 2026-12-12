import { Navigate, Route, Routes } from 'react-router-dom'
import {
  BookOpen,
  CalendarDays,
  CalendarCheck2,
  FileText,
  GraduationCap,
  Library,
  Megaphone,
  MessageSquare,
  Settings,
  UserRound,
  Users,
} from 'lucide-react'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { AdminShell } from '@/components/layout/AdminShell'
import { AppShell } from '@/components/layout/AppShell'
import { DashboardPage } from '@/pages/DashboardPage'
import { DateSheetPage } from '@/pages/DateSheetPage'
import { ExamsPage } from '@/pages/ExamsPage'
import { ResultsPage } from '@/pages/ResultsPage'
import { TakeExamPage } from '@/pages/TakeExamPage'
import { FeesPage } from '@/pages/FeesPage'
import { MyCoursesPage } from '@/pages/MyCoursesPage'
import { RegistrationPage } from '@/pages/RegistrationPage'
import { LoginPage } from '@/pages/LoginPage'
import { ModulePage } from '@/pages/ModulePage'
import { MorePage } from '@/pages/MorePage'
import { VerifyChallanPage } from '@/pages/VerifyChallanPage'
import { AdminOverviewPage } from '@/pages/admin/AdminOverviewPage'
import { AdminExamsPage } from '@/pages/admin/AdminExamsPage'
import { AdminRegistrationsPage } from '@/pages/admin/AdminRegistrationsPage'
import { AdminResultsPage } from '@/pages/admin/AdminResultsPage'
import { AdminWindowPage } from '@/pages/admin/AdminWindowPage'
import { ChallanManagementPage } from '@/pages/admin/ChallanManagementPage'

const later = (title: string, description: string, icon: typeof BookOpen) => (
  <ModulePage title={title} description={description} icon={icon} />
)

const adminLater = (title: string, description: string, icon: typeof BookOpen) => (
  <ModulePage
    title={title}
    description={description}
    icon={icon}
    backTo="/admin/challans"
    backLabel="Back to challans"
  />
)

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/verify-challan" element={<VerifyChallanPage />} />

      <Route
        element={
          <ProtectedRoute roles={['student', 'teacher']}>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route
          path="academics"
          element={later('Academics', 'Your programme outline, enrolled courses and credit plan.', BookOpen)}
        />
        <Route
          path="schedule"
          element={later('Schedule', 'A full week view of your lectures, labs and rooms.', CalendarDays)}
        />
        <Route
          path="assignments"
          element={later(
            'Assignments',
            'Submit work, track feedback and see what is due next.',
            FileText,
          )}
        />
        <Route
          path="attendance"
          element={later(
            'Attendance',
            'Attendance by course with the minimum required percentage.',
            CalendarCheck2,
          )}
        />
        <Route
          path="grades"
          element={later('Grades', 'Course results, semester GPA and your CGPA breakdown.', GraduationCap)}
        />
        <Route
          path="messages"
          element={later('Messages', 'Talk to your teachers and class groups in one place.', MessageSquare)}
        />
        <Route
          path="resources"
          element={later('Resources', 'Library material, past papers and lecture notes.', Library)}
        />
        <Route
          path="community"
          element={later('Community', 'Clubs, events and student groups around campus.', Users)}
        />
        <Route
          path="settings"
          element={later('Settings', 'Profile details, notifications and appearance choices.', Settings)}
        />
        <Route
          path="profile"
          element={later(
            'Your profile',
            'Your details, roll number and programme information.',
            UserRound,
          )}
        />
        <Route
          path="announcements"
          element={later('Announcements', 'Every campus notice, newest first.', Megaphone)}
        />
        <Route
          path="orbit-ai"
          element={later(
            'Orbit AI',
            "Orbit's study assistant is being prepared. For now, your dashboard and tools are ready to use.",
            MessageSquare,
          )}
        />
        <Route path="exams" element={<ExamsPage />} />
        <Route path="datesheet" element={<DateSheetPage />} />
        <Route path="results" element={<ResultsPage />} />
        <Route path="fees" element={<FeesPage />} />
        <Route path="registration" element={<RegistrationPage />} />
        <Route path="my-courses" element={<MyCoursesPage />} />
        <Route path="academics" element={<Navigate to="/registration" replace />} />
        <Route path="more" element={<MorePage />} />
        <Route
          path="search"
          element={later(
            'Search',
            'Global search across courses, grades and people is not built yet.',
            FileText,
          )}
        />
      </Route>

      <Route
        path="/exams/:examId/take"
        element={
          <ProtectedRoute roles={['student', 'teacher']}>
            <TakeExamPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']}>
            <AdminShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="challans" element={<ChallanManagementPage />} />
        <Route
          path="students"
          element={adminLater(
            'Student management',
            'Search students by name or roll number and open their records.',
            Users,
          )}
        />
        <Route
          path="courses"
          element={adminLater('Manage courses', 'Add courses, edit details and change seat counts.', BookOpen)}
        />
        <Route path="registrations" element={<AdminRegistrationsPage />} />
        <Route path="window" element={<AdminWindowPage />} />
        <Route path="exams" element={<AdminExamsPage />} />
        <Route path="results" element={<AdminResultsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
