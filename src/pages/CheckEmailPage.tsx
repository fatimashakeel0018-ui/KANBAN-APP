import { ArrowLeft, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AuthShell } from '../components/auth/AuthShell'
import { FormAlert } from '../components/auth/FormAlert'
import { SubmitButton } from '../components/auth/SubmitButton'
import { TextField } from '../components/auth/TextField'
import { useAuth } from '../context/AuthContext'
import { normalizeEmail, validateEmail } from '../lib/validation'

export function CheckEmailPage() {
  const location = useLocation()
  const initialEmail =
    typeof (location.state as { email?: string } | null)?.email === 'string'
      ? (location.state as { email: string }).email
      : ''
  const { resendConfirmation, configured } = useAuth()
  const [email, setEmail] = useState(initialEmail)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!validateEmail(email)) {
      setError('Enter a valid email address.')
      setSent(false)
      return
    }
    setError('')
    setSent(false)
    setLoading(true)
    try {
      await resendConfirmation(normalizeEmail(email))
      setSent(true)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to resend the email.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      badge="Almost there"
      title="Check your inbox"
      subtitle={
        initialEmail
          ? `We sent a confirmation link to ${initialEmail}. Open it on this device to finish creating your account.`
          : 'Open the confirmation link to finish creating your account.'
      }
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
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        {!configured ? (
          <FormAlert tone="error" message="Add your Supabase keys to .env.local before resending email." />
        ) : null}
        {sent ? <FormAlert tone="success" message="A new confirmation email is on its way." /> : null}
        {error ? <FormAlert tone="error" message={error} /> : null}
        <TextField
          id="email"
          label="Email address"
          type="email"
          icon={Mail}
          value={email}
          onChange={setEmail}
          placeholder="you@studio.com"
          autoComplete="email"
        />
        <div className="pt-1">
          <SubmitButton loading={loading}>{loading ? 'Sending…' : 'Resend confirmation'}</SubmitButton>
        </div>
      </form>
    </AuthShell>
  )
}
