import { Check, Circle } from 'lucide-react'
import { passwordRules } from '../../lib/validation'

const labels = [
  ['length', '8+ characters'],
  ['upper', 'Uppercase letter'],
  ['lower', 'Lowercase letter'],
  ['number', 'One number'],
] as const

export function PasswordChecklist({ password }: { password: string }) {
  const rules = passwordRules(password)

  return (
    <ul
      className="grid grid-cols-2 gap-2 rounded-xl border border-brand-100 bg-brand-50/70 p-3"
      aria-label="Password requirements"
    >
      {labels.map(([key, label]) => {
        const met = rules[key]
        return (
          <li
            key={key}
            className={`flex items-center gap-2 text-xs font-medium transition-colors duration-200 ${
              met ? 'text-success' : 'text-muted'
            }`}
          >
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors duration-200 ${
                met ? 'bg-success/15 text-success' : 'text-brand-300'
              }`}
            >
              {met ? (
                <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
              ) : (
                <Circle className="h-2.5 w-2.5" aria-hidden="true" />
              )}
            </span>
            {label}
          </li>
        )
      })}
    </ul>
  )
}
