import { ArrowRight, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/auth/AuthShell'
import { FormAlert } from '../components/auth/FormAlert'
import { PasswordField } from '../components/auth/PasswordField'
import { SubmitButton } from '../components/auth/SubmitButton'
import { TextField } from '../components/auth/TextField'
import { useAuth } from '../context/AuthContext'
import { normalizeEmail, validateEmail } from '../lib/validation'

export function LoginPage() {
  const { signIn, configured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors: { email?: string; password?: string } = {}
    if (!validateEmail(email)) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Enter your password.'
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setLoading(true)
    try {
      await signIn(normalizeEmail(email), password)
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from.startsWith('/') ? from : '/board', { replace: true })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      badge="Sign in"
      title="Welcome back"
      subtitle="Pick up right where you left off. Your columns and tasks are waiting."
      showcaseTitle="Welcome back to Kanban App."
      showcaseCopy="Sign in to access your personal Kanban board, stay focused on top priorities, and keep every project gliding toward done."
      footer={
        <>
          New to Kanban App?{' '}
          <Link
            to="/signup"
            className="font-semibold text-brand-700 transition hover:text-brand-900 hover:underline underline-offset-4"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        {!configured ? (
          <FormAlert
            tone="error"
            message="Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local or your deployment environment before signing in."
          />
        ) : null}
        {formError ? <FormAlert tone="error" message={formError} /> : null}
        <TextField
          id="email"
          label="Email address"
          type="email"
          icon={Mail}
          value={email}
          onChange={setEmail}
          placeholder="you@studio.com"
          autoComplete="email"
          error={errors.email}
        />
        <PasswordField
          id="password"
          label="Password"
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          error={errors.password}
        />
        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-xs font-semibold text-brand-700 transition hover:text-brand-900 hover:underline underline-offset-4"
          >
            Forgot password?
          </Link>
        </div>
        <div className="pt-1">
          <SubmitButton loading={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
            {!loading ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
          </SubmitButton>
        </div>
      </form>
    </AuthShell>
  )
}
