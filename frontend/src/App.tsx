import { Route, Routes } from 'react-router-dom'
import {
  BookOpen,
  CalendarDays,
  CalendarCheck2,
  FileText,
  GraduationCap,
  Library,
  MessageSquare,
  Megaphone,
  Settings,
  UserRound,
  Users,
} from 'lucide-react'
import { AppShell } from '@/components/layout/AppShell'
import { DashboardPage } from '@/pages/DashboardPage'
import { ModulePage } from '@/pages/ModulePage'
import { MorePage } from '@/pages/MorePage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route
          path="academics"
          element={
            <ModulePage
              title="Academics"
              description="Your programme outline, enrolled courses and credit plan."
              icon={BookOpen}
            />
          }
        />
        <Route
          path="schedule"
          element={
            <ModulePage
              title="Schedule"
              description="A full week view of your lectures, labs and rooms."
              icon={CalendarDays}
            />
          }
        />
        <Route
          path="assignments"
          element={
            <ModulePage
              title="Assignments"
              description="Submit work, track feedback and see what is due next."
              icon={FileText}
            />
          }
        />
        <Route
          path="attendance"
          element={
            <ModulePage
              title="Attendance"
              description="Attendance by course with the minimum required percentage."
              icon={CalendarCheck2}
            />
          }
        />
        <Route
          path="grades"
          element={
            <ModulePage
              title="Grades"
              description="Course results, semester GPA and your CGPA breakdown."
              icon={GraduationCap}
            />
          }
        />
        <Route
          path="messages"
          element={
            <ModulePage
              title="Messages"
              description="Talk to your teachers and class groups in one place."
              icon={MessageSquare}
            />
          }
        />
        <Route
          path="resources"
          element={
            <ModulePage
              title="Resources"
              description="Library material, past papers and lecture notes."
              icon={Library}
            />
          }
        />
        <Route
          path="community"
          element={
            <ModulePage
              title="Community"
              description="Clubs, events and student groups around campus."
              icon={Users}
            />
          }
        />
        <Route
          path="settings"
          element={
            <ModulePage
              title="Settings"
              description="Profile details, notifications and appearance choices."
              icon={Settings}
            />
          }
        />
        <Route
          path="profile"
          element={
            <ModulePage
              title="Your profile"
              description="Your details, roll number and programme information."
              icon={UserRound}
            />
          }
        />
        <Route
          path="announcements"
          element={
            <ModulePage
              title="Announcements"
              description="Every campus notice, newest first."
              icon={Megaphone}
            />
          }
        />
        <Route
          path="orbit-ai"
          element={
            <ModulePage
              title="Orbit AI"
              description="Orbit's study assistant is being prepared. For now, your dashboard and tools are ready to use."
              icon={MessageSquare}
            />
          }
        />
        <Route
          path="exams"
          element={
            <ModulePage
              title="Exams"
              description="Your date sheet, exam rooms and online papers."
              icon={CalendarDays}
            />
          }
        />
        <Route path="more" element={<MorePage />} />
        <Route
          path="search"
          element={
            <ModulePage
              title="Search"
              description="Global search across courses, grades and people is not built yet."
              icon={FileText}
            />
          }
        />
        <Route
          path="*"
          element={
            <ModulePage
              title="Page not found"
              description="The page you asked for does not exist. Use the links to get back on track."
              icon={BookOpen}
            />
          }
        />
      </Route>
    </Routes>
  )
}
