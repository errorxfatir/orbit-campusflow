import type { LucideIcon } from 'lucide-react'
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileText,
  GraduationCap,
  Home,
  Library,
  MessageSquare,
  Receipt,
  Settings,
} from 'lucide-react'

export type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  badge?: number
  end?: boolean
}

/** Main student navigation. Active state is derived from the current route. */
export const primaryNav: NavItem[] = [
  { label: 'Home', to: '/', icon: Home, end: true },
  { label: 'Registration', to: '/registration', icon: ClipboardList },
  { label: 'My courses', to: '/my-courses', icon: BookOpen },
  { label: 'Fees', to: '/fees', icon: Receipt },
  { label: 'Date sheet', to: '/datesheet', icon: CalendarDays },
  { label: 'Exams', to: '/exams', icon: FileText },
  { label: 'Results', to: '/results', icon: GraduationCap },
  { label: 'Resources', to: '/resources', icon: Library },
  { label: 'Settings', to: '/settings', icon: Settings },
]

/** Bottom bar on phones: four destinations plus the Orbit action. */
export const mobileNav: NavItem[] = [
  { label: 'Home', to: '/', icon: Home, end: true },
  { label: 'Register', to: '/registration', icon: ClipboardList },
  { label: 'Messages', to: '/messages', icon: MessageSquare, badge: 2 },
  { label: 'More', to: '/more', icon: Settings },
]
