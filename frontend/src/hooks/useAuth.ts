import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '@/lib/api'
import type { User } from '@/types/api'

const ME_KEY = ['auth', 'me'] as const

/** Current session. A 401 is a normal "signed out" answer, not an error. */
export function useMe() {
  return useQuery({
    queryKey: ME_KEY,
    queryFn: async () => {
      try {
        const { user } = await api.get<{ user: User }>('/auth/me')
        return user
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      }
    },
    staleTime: 60_000,
    retry: false,
  })
}

export function useLogin() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (values: { identifier: string; password: string }) => {
      const { user } = await api.post<{ user: User }>('/auth/login', values)
      return user
    },
    onSuccess: (user) => {
      queryClient.setQueryData(ME_KEY, user)
      queryClient.invalidateQueries({ queryKey: ['challan'] })
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: () => api.post<{ ok: boolean }>('/auth/logout'),
    onSettled: () => {
      queryClient.clear()
      navigate('/login', { replace: true })
    },
  })
}

export function homeFor(user: Pick<User, 'role'>) {
  return user.role === 'admin' ? '/admin/challans' : '/'
}
