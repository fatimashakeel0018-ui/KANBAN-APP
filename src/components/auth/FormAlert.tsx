import { AlertCircle, CheckCircle2 } from 'lucide-react'

export function FormAlert({
  tone,
  message,
}: {
  tone: 'error' | 'success'
  message: string
}) {
  const isError = tone === 'error'
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`animate-fade-in flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[13px] font-medium leading-5 ${
        isError
          ? 'border-danger/25 bg-danger-soft text-danger'
          : 'border-success/25 bg-success-soft text-success'
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <p>{message}</p>
    </div>
  )
}
