import { LoaderCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { Logo } from '../brand/Logo'

export function FullscreenState({
  title,
  message,
  children,
  spinning = true,
}: {
  title: string
  message?: string
  children?: ReactNode
  spinning?: boolean
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-brand-50 via-white to-brand-100/80 px-4">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/4 top-1/4 h-80 w-80 -translate-x-1/2 rounded-full bg-brand-300/35 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 h-72 w-72 translate-x-1/2 rounded-full bg-purple-200/45 blur-3xl" />
        <div className="bg-dots absolute inset-0 opacity-70" />
      </div>
      <div className="glass-card relative w-full max-w-md animate-scale-in rounded-[28px] border border-brand-200/70 p-8 text-center shadow-card sm:p-10">
        <div className="mb-7 flex justify-center">
          <Logo to="/login" subtitle="Visual Workspace" />
        </div>
        {spinning ? (
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100/80 text-brand-600 ring-1 ring-brand-200/70">
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
          </div>
        ) : null}
        <h1 className={`${spinning ? 'mt-5' : ''} font-display text-2xl font-bold tracking-tight text-brand-950`}>
          {title}
        </h1>
        {message ? <p className="mt-2.5 text-sm leading-6 text-muted">{message}</p> : null}
        {children ? <div className="mt-7">{children}</div> : null}
      </div>
    </div>
  )
}
