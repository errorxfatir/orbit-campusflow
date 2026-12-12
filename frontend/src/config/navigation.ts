import type { LucideIcon } from 'lucide-react'
import {
  BookOpen,
  CalendarDays,
  FileText,
  GraduationCap,
  Home,
  Library,
  MessageSquare,
  Settings,
  Users,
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
  { label: 'Academics', to: '/academics', icon: BookOpen },
  { label: 'Schedule', to: '/schedule', icon: CalendarDays },
  { label: 'Assignments', to: '/assignments', icon: FileText, badge: 3 },
  { label: 'Grades', to: '/grades', icon: GraduationCap },
  { label: 'Messages', to: '/messages', icon: MessageSquare, badge: 2 },
  { label: 'Resources', to: '/resources', icon: Library },
  { label: 'Community', to: '/community', icon: Users },
  { label: 'Settings', to: '/settings', icon: Settings },
]

/** Bottom bar on phones: four destinations plus the Orbit action. */
export const mobileNav: NavItem[] = [
  { label: 'Home', to: '/', icon: Home, end: true },
  { label: 'Academics', to: '/academics', icon: BookOpen },
  { label: 'Messages', to: '/messages', icon: MessageSquare, badge: 2 },
  { label: 'More', to: '/more', icon: Settings },
]
