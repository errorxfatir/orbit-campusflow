import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { BadgeCheck, KeyRound, Loader2, Mail, Save, UserRound } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { useToast } from '@/components/ui/Toast'
import { useMe } from '@/hooks/useAuth'
import { api, errorMessage } from '@/lib/api'
import { formatDate, initialsOf } from '@/lib/format'
import type { User } from '@/types/api'

/** Profile details with an editable name and department. */
export function ProfilePage() {
  const { data: user } = useMe()
  const queryClient = useQueryClient()
  const toast = useToast()
  const [name, setName] = useState(user?.name ?? '')
  const [department, setDepartment] = useState(user?.department ?? '')

  useEffect(() => {
    if (user) {
      setName(user.name)
      setDepartment(user.department)
    }
  }, [user])

  const save = useMutation({
    mutationFn: () =>
      api.patch<{ user: User }>('/auth/me', { name: name.trim(), department: department.trim() }),
    onSuccess: (response) => {
      queryClient.setQueryData(['auth', 'me'], response.user)
      toast.show('Profile updated.', 'success')
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const changed = Boolean(user) && (name.trim() !== user?.name || department.trim() !== user?.department)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')

  const changePassword = useMutation({
    mutationFn: () =>
      api.post<{ message: string }>('/auth/password', {
        currentPassword,
        newPassword,
      }),
    onSuccess: (response) => {
      toast.show(response.message, 'success')
      setCurrentPassword('')
      setNewPassword('')
      setRepeatPassword('')
    },
    onError: (cause) => toast.show(errorMessage(cause), 'error'),
  })

  const passwordIssue =
    newPassword.length > 0 && newPassword.length < 8
      ? 'Use at least 8 characters.'
      : repeatPassword.length > 0 && newPassword !== repeatPassword
        ? 'The two new passwords do not match.'
        : undefined

  const canChangePassword =
    currentPassword.length > 0 &&
    newPassword.length >= 8 &&
    newPassword === repeatPassword &&
    !changePassword.isPending

  return (
    <div className="pt-4">
      <h1 className="font-display text-xl text-ice">My profile</h1>
      <p className="text-xs text-lavender">Your campus record. Your name and department can be edited.</p>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_20rem]">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <span className="grid size-14 place-items-center rounded-full bg-carbon text-lg font-bold text-paper ring-2 ring-line">
              {initialsOf(user?.name ?? 'Orbit')}
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold text-ice">{user?.name ?? '—'}</p>
              <p className="truncate text-xs text-lavender-dim">{user?.email ?? '—'}</p>
            </div>
          </div>

          <form
            className="mt-5 grid gap-3 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault()
              if (changed) save.mutate()
            }}
          >
            <div className="sm:col-span-2">
              <Field id="profile-name" label="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <Field id="profile-roll" label="Roll number" value={user?.rollNumber ?? ''} readOnly disabled hint="Set by the registrar." />
            <Field id="profile-semester" label="Semester" value={String(user?.semester ?? '')} readOnly disabled hint="Set by the registrar." />
            <div className="sm:col-span-2">
              <Field
                id="profile-department"
                label="Department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-2 flex items-center justify-between gap-3">
              <span className="text-[0.625rem] text-lavender-dim">
                {changed ? 'Unsaved changes' : 'Everything is saved'}
              </span>
              <Button type="submit" size="sm" disabled={!changed || save.isPending || name.trim().length < 2}>
                {save.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
                Save profile
              </Button>
            </div>
          </form>
        </Card>

        <Card className="h-fit p-5">
          <p className="text-sm font-semibold text-ice">Account</p>
          <ul className="mt-3 space-y-3 text-xs">
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 text-lavender-dim" />
              <div>
                <p className="text-lavender">{user?.email}</p>
                <p className="text-[0.625rem] text-lavender-dim">Sign-in email</p>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <UserRound className="mt-0.5 size-4 text-lavender-dim" />
              <div>
                <p className="text-lavender">
                  {user?.role === 'admin' ? 'Administrator' : 'Student'} · Semester {user?.semester}
                </p>
                <p className="text-[0.625rem] text-lavender-dim">{formatDate(new Date())} · session active</p>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <BadgeCheck className="mt-0.5 size-4 text-lavender-dim" />
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge tone={user?.isFeeDefaulter ? 'pink' : 'cyan'}>
                  {user?.isFeeDefaulter ? 'Fee defaulter' : 'Fee clear'}
                </Badge>
                <Badge tone="neutral">{user?.department}</Badge>
              </div>
            </li>
          </ul>
        </Card>
      </div>

      <Card className="mt-3 p-5">
        <div className="flex items-center gap-2">
          <KeyRound className="size-4 text-lavender-dim" />
          <p className="text-sm font-semibold text-ice">Password</p>
        </div>
        <p className="mt-1 text-xs text-lavender">
          Change the password you use to sign in. Use at least 8 characters.
        </p>

        <form
          className="mt-3 grid gap-3 sm:grid-cols-3"
          onSubmit={(event) => {
            event.preventDefault()
            if (canChangePassword) changePassword.mutate()
          }}
        >
          <Field
            id="password-current"
            label="Current password"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            required
          />
          <Field
            id="password-new"
            label="New password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            hint="8 characters or more"
            required
          />
          <Field
            id="password-repeat"
            label="Repeat new password"
            type="password"
            autoComplete="new-password"
            value={repeatPassword}
            onChange={(event) => setRepeatPassword(event.target.value)}
            error={passwordIssue}
            required
          />

          <div className="sm:col-span-3 flex items-center justify-end">
            <Button type="submit" size="sm" disabled={!canChangePassword}>
              {changePassword.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <KeyRound className="size-3.5" />
              )}
              Change password
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
