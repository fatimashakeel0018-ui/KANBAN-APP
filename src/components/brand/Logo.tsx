import { Link } from 'react-router-dom'

export function LogoMark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 via-brand-700 to-brand-900 shadow-glow-sm ring-1 ring-white/25 transition duration-300 group-hover:scale-[1.04] group-hover:shadow-glow ${className}`}
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        className="h-[72%] w-[72%]"
        aria-hidden="true"
      >
        {/* Subtle inner top sheen */}
        <path
          d="M9 10C9 8.34315 10.3431 7 12 7C13.6569 7 15 8.34315 15 10V30C15 31.6569 13.6569 33 12 33C10.3431 33 9 31.6569 9 30V10Z"
          fill="#FFFFFF"
        />
        {/* Dynamic forward-flow chevron forming the K + Kanban progression */}
        <path
          d="M17.8 19.6L26.1 10.4C27.1 9.3 28.9 9.2 30 10.2C31.1 11.2 31.2 13 30.2 14.1L24.1 20.8L30.3 25.9C31.5 26.8 31.7 28.6 30.7 29.8C29.7 31 28 31.1 26.8 30.2L18.2 23.1C17 22.1 16.8 20.7 17.8 19.6Z"
          fill="#FFFFFF"
          fillOpacity="0.96"
        />
        {/* Lavender spark node at the tip of forward progress */}
        <circle cx="28.9" cy="12.2" r="2.35" fill="#DDD6FE" />
      </svg>
    </span>
  )
}

export function Logo({
  to = '/login',
  compact = false,
  subtitle,
  variant = 'default',
}: {
  to?: string
  compact?: boolean
  subtitle?: string
  variant?: 'default' | 'inverted'
}) {
  const titleColor = variant === 'inverted' ? 'text-white' : 'text-brand-950'
  const subColor = variant === 'inverted' ? 'text-brand-200' : 'text-muted'

  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60 focus-visible:ring-offset-2 rounded-2xl"
    >
      <LogoMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className={`whitespace-nowrap font-display text-[1.15rem] font-bold tracking-tight ${titleColor}`}>
            Kanban <span className={variant === 'inverted' ? 'text-brand-200' : 'text-brand-600'}>App</span>
          </span>
          {subtitle ? (
            <span className={`mt-1 text-[11px] font-medium tracking-wide ${subColor}`}>
              {subtitle}
            </span>
          ) : null}
        </span>
      )}
    </Link>
  )
}
