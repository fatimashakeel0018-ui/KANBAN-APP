import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function TextField({
  id,
  label,
  type = 'text',
  icon: Icon,
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  trailing,
}: {
  id: string
  label: string
  type?: string
  icon: LucideIcon
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoComplete?: string
  error?: string
  trailing?: ReactNode
}) {
  return (
    <label className="group block" htmlFor={id}>
      <span className="mb-1.5 block text-[13px] font-semibold text-brand-950">{label}</span>
      <div
        className={`flex items-center gap-3 rounded-xl border bg-brand-50/50 px-3.5 transition-all duration-200 focus-within:bg-white focus-within:ring-4 ${
          error
            ? 'border-danger/70 bg-danger-soft/40 focus-within:border-danger focus-within:ring-danger/15'
            : 'border-line hover:border-brand-300 focus-within:border-brand-500 focus-within:ring-brand-500/15'
        }`}
      >
        <Icon
          className={`h-4 w-4 shrink-0 transition-colors duration-200 ${
            error ? 'text-danger' : 'text-brand-400 group-focus-within:text-brand-600'
          }`}
          aria-hidden="true"
        />
        <input
          id={id}
          type={type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          spellCheck={type === 'email' ? false : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/65 sm:h-12"
        />
        {trailing}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </label>
  )
}
