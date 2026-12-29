import { ArrowLeft } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/auth/AuthShell'
import { FormAlert } from '../components/auth/FormAlert'
import { PasswordChecklist } from '../components/auth/PasswordChecklist'
import { PasswordField } from '../components/auth/PasswordField'
import { SubmitButton } from '../components/auth/SubmitButton'
import { FullscreenState } from '../components/ui/FullscreenState'
import { useAuth } from '../context/AuthContext'
import { isStrongPassword } from '../lib/validation'

export function ResetPasswordPage() {
  const { loading, session, updatePassword } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string }>({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors: { password?: string; confirmPassword?: string } = {}
    if (!isStrongPassword(password)) nextErrors.password = 'Choose a stronger password.'
    if (password !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.'
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      await updatePassword(password)
      navigate('/board', { replace: true })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to update the password.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <FullscreenState title="Checking your reset link" message="This only takes a moment." />
  }

  if (!session) {
    return (
      <AuthShell
        badge="Link expired"
        title="Link expired"
        subtitle="Request a fresh reset email. Links are single-use and time out for safety."
        footer={
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-semibold text-brand-700 transition hover:text-brand-900 hover:underline underline-offset-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to sign in
          </Link>
        }
      >
        <Link
          to="/forgot-password"
          className="btn-gradient inline-flex h-12 w-full items-center justify-center rounded-xl text-sm font-semibold text-white shadow-glow"
        >
          Request a new link
        </Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      badge="New password"
      title="Choose a new password"
      subtitle="Use a password you have not used for this account before."
    >
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        {formError ? <FormAlert tone="error" message={formError} /> : null}
        <PasswordField
          id="password"
          label="New password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          placeholder="Create a new password"
          error={errors.password}
        />
        <PasswordChecklist password={password} />
        <PasswordField
          id="confirmPassword"
          label="Confirm new password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          autoComplete="new-password"
          placeholder="Repeat the new password"
          error={errors.confirmPassword}
        />
        <div className="pt-1">
          <SubmitButton loading={saving}>{saving ? 'Updating…' : 'Update password'}</SubmitButton>
        </div>
      </form>
    </AuthShell>
  )
}
