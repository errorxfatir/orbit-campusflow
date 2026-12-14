import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'

export type Notice = {
  id: string
  title: string
  body: string
  type: string
  readAt: string | null
  createdAt: string
}

export type NoticeFilter = 'all' | 'unread'

type NoticeResponse = { data: Notice[]; unread: number }

const ALL_KEY = ['notices', 'all'] as const

/** One inbox for the bell and the Notices page, so the unread count never differs. */
export function useNotices(filter: NoticeFilter = 'all') {
  return useQuery({
    queryKey: ['notices', filter],
    queryFn: () => api.get<NoticeResponse>(`/notices?filter=${filter}`),
    staleTime: 30_000,
  })
}

export function useUnreadNotices() {
  const query = useNotices('all')
  return {
    ...query,
    unread: query.data?.unread ?? 0,
  }
}

export function useMarkNoticeRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.post<{ id: string; readAt: string }>(`/notices/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] })
    },
  })
}

export function useMarkAllNoticesRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.post<{ updated: number }>('/notices/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] })
    },
  })
}

/** "3 minutes ago" for a notice timestamp, falling back to a plain date. */
export function noticeAge(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const minutes = Math.round((Date.now() - date.getTime()) / 60_000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} h ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days} d ago`
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export { ALL_KEY as noticesKey }
