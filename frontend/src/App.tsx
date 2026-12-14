import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { AdminShell } from '@/components/layout/AdminShell'
import { AppShell } from '@/components/layout/AppShell'
import { DashboardPage } from '@/pages/DashboardPage'
import { DateSheetPage } from '@/pages/DateSheetPage'
import { ExamsPage } from '@/pages/ExamsPage'
import { ResultsPage } from '@/pages/ResultsPage'
import { TakeExamPage } from '@/pages/TakeExamPage'
import { FeesPage } from '@/pages/FeesPage'
import { HelpPage } from '@/pages/HelpPage'
import { MyCoursesPage } from '@/pages/MyCoursesPage'
import { NoticesPage } from '@/pages/NoticesPage'
import { RegistrationPage } from '@/pages/RegistrationPage'
import { LoginPage } from '@/pages/LoginPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { ResourcesPage } from '@/pages/ResourcesPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { TranscriptPage } from '@/pages/TranscriptPage'
import { VerifyChallanPage } from '@/pages/VerifyChallanPage'
import { AdminOverviewPage } from '@/pages/admin/AdminOverviewPage'
import { AdminCoursesPage } from '@/pages/admin/AdminCoursesPage'
import { AdminExamsPage } from '@/pages/admin/AdminExamsPage'
import { AdminNoticesPage } from '@/pages/admin/AdminNoticesPage'
import { AdminRegistrationsPage } from '@/pages/admin/AdminRegistrationsPage'
import { AdminResultsPage } from '@/pages/admin/AdminResultsPage'
import { AdminStudentsPage } from '@/pages/admin/AdminStudentsPage'
import { AdminWindowPage } from '@/pages/admin/AdminWindowPage'
import { ChallanManagementPage } from '@/pages/admin/ChallanManagementPage'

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
        <Route path="registration" element={<RegistrationPage />} />
        <Route path="my-courses" element={<MyCoursesPage />} />
        <Route path="fees" element={<FeesPage />} />
        <Route path="datesheet" element={<DateSheetPage />} />
        <Route path="exams" element={<ExamsPage />} />
        <Route path="results" element={<ResultsPage />} />
        <Route path="resources" element={<ResourcesPage />} />
        <Route path="notices" element={<NoticesPage />} />
        <Route path="help" element={<HelpPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="academics" element={<Navigate to="/registration" replace />} />
        <Route path="search" element={<Navigate to="/" replace />} />
      </Route>

      <Route
        path="/transcript"
        element={
          <ProtectedRoute roles={['student', 'teacher']}>
            <TranscriptPage />
          </ProtectedRoute>
        }
      />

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
        <Route path="students" element={<AdminStudentsPage />} />
        <Route path="courses" element={<AdminCoursesPage />} />
        <Route path="challans" element={<ChallanManagementPage />} />
        <Route path="registrations" element={<AdminRegistrationsPage />} />
        <Route path="window" element={<AdminWindowPage />} />
        <Route path="exams" element={<AdminExamsPage />} />
        <Route path="results" element={<AdminResultsPage />} />
        <Route path="notices" element={<AdminNoticesPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
