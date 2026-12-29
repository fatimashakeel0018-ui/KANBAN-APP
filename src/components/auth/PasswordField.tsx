import { Eye, EyeOff, Lock } from 'lucide-react'
import { useState } from 'react'
import { TextField } from './TextField'

export function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  error,
  placeholder = 'Enter your password',
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  autoComplete: string
  error?: string
  placeholder?: string
}) {
  const [visible, setVisible] = useState(false)

  return (
    <TextField
      id={id}
      label={label}
      type={visible ? 'text' : 'password'}
      icon={Lock}
      value={value}
      onChange={onChange}
      autoComplete={autoComplete}
      placeholder={placeholder}
      error={error}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          className="rounded-lg p-1.5 text-muted transition duration-200 hover:bg-brand-100 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50"
          aria-label={visible ? 'Hide password' : 'Show password'}
          title={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      }
    />
  )
}
