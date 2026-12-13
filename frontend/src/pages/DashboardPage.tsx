import { motion, useReducedMotion } from 'framer-motion'
import { AcademicOverview } from '@/components/dashboard/AcademicOverview'
import { AnnouncementsCard } from '@/components/dashboard/AnnouncementsCard'
import { ExamsCard } from '@/components/dashboard/ExamsCard'
import { FeeCard } from '@/components/dashboard/FeeCard'
import { Hero } from '@/components/dashboard/Hero'
import { MotivationCard } from '@/components/dashboard/MotivationCard'
import { OrbitCard } from '@/components/dashboard/OrbitCard'
import { QuickActions } from '@/components/dashboard/QuickActions'
import { ScheduleCard } from '@/components/dashboard/ScheduleCard'
import { TodoCard } from '@/components/dashboard/TodoCard'
import { MusicCard } from '@/components/music/MusicCard'

/**
 * Student home. One grid serves every breakpoint:
 * phones stack in reading order, tablets pair cards, desktop uses 12 columns.
 */
export function DashboardPage() {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-4 pt-4 lg:space-y-5 lg:pt-0"
    >
      <Hero />

      <FeeCard />

      <MusicCard />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
        <TodoCard className="md:order-1 md:col-span-1 lg:order-4 lg:col-span-4" />
        <ScheduleCard className="md:order-2 md:col-span-1 lg:order-1 lg:col-span-4" />
        <QuickActions className="md:order-3 md:col-span-1 lg:order-3 lg:col-span-3" />
        <AcademicOverview className="md:order-5 md:col-span-2 lg:order-2 lg:col-span-5" />
        <AnnouncementsCard className="md:order-6 md:col-span-2 lg:order-5 lg:col-span-4" />
        <ExamsCard className="md:order-4 md:col-span-1 lg:order-6 lg:col-span-4" />
        <OrbitCard className="md:order-7 md:col-span-2 lg:order-7 lg:col-span-7" />
        <MotivationCard className="md:order-8 md:col-span-2 lg:order-8 lg:col-span-5" />
      </div>
    </motion.div>
  )
}
