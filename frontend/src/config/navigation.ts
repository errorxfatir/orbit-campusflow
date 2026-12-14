import type { LucideIcon } from 'lucide-react'
import {
  Bell,
  BookOpen,
  CalendarClock,
  CalendarDays,
  ClipboardList,
  FileText,
  GraduationCap,
  Home,
  LayoutDashboard,
  Library,
  Receipt,
  Users,
} from 'lucide-react'

export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  badge?: number
  end?: boolean
  /** Shorter name for the orbit labels, where space is tight. */
  orbitLabel?: string
}

export type OrbitRing = 'outer' | 'inner'

export type OrbitPage = {
  no: string
  label: string
  to: string
  ring: OrbitRing
  slot: number
}

/** Main student navigation. Home is the centre of the orbit, not a ring item. */
export const primaryNav: NavItem[] = [
  { label: 'Home', to: '/', icon: Home, end: true },
  { label: 'Registration', to: '/registration', icon: ClipboardList },
  { label: 'My courses', to: '/my-courses', icon: BookOpen, orbitLabel: 'Courses' },
  { label: 'Fees', to: '/fees', icon: Receipt },
  { label: 'Date sheet', to: '/datesheet', icon: CalendarDays },
  { label: 'Exams', to: '/exams', icon: FileText },
  { label: 'Results', to: '/results', icon: GraduationCap },
  { label: 'Resources', to: '/resources', icon: Library },
  { label: 'Notices', to: '/notices', icon: Bell },
]

/**
 * Settings is not a number key: it stays on the profile menu and the header,
 * so the orbit keeps exactly eight pages for the keys 1 to 8.
 */

/** Admin console. Overview is the centre of the orbit. */
export const adminNav: NavItem[] = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Students', to: '/admin/students', icon: Users },
  { label: 'Courses', to: '/admin/courses', icon: BookOpen },
  { label: 'Challans', to: '/admin/challans', icon: Receipt },
  { label: 'Registrations', to: '/admin/registrations', icon: ClipboardList, orbitLabel: 'Reports' },
  { label: 'Window', to: '/admin/window', icon: CalendarClock },
  { label: 'Exams & date sheet', to: '/admin/exams', icon: FileText, orbitLabel: 'Exams' },
  { label: 'Results', to: '/admin/results', icon: GraduationCap },
  { label: 'Notices', to: '/admin/notices', icon: Bell },
]

/**
 * Eight pages split into two rings of four. Any other count stays on one ring,
 * so a label never lands on top of another one.
 */
export function toOrbitPages(items: NavItem[]): OrbitPage[] {
  const twoRings = items.length === 8
  return items.map((item, index) => ({
    no: String(index + 1).padStart(2, '0'),
    label: item.orbitLabel ?? item.label,
    to: item.to,
    ring: twoRings && index >= 4 ? 'inner' : 'outer',
    slot: twoRings && index >= 4 ? index - 4 : index,
  }))
}

export const studentOrbitPages = toOrbitPages(primaryNav.filter((item) => item.to !== '/'))

export const adminOrbitPages = toOrbitPages(adminNav.filter((item) => item.to !== '/admin'))
