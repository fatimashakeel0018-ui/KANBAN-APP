import type { ReactNode } from 'react'
import { CheckCircle2, Layers, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import { Logo } from '../brand/Logo'

const highlights = [
  {
    icon: ShieldCheck,
    title: 'Protected by Supabase',
    copy: 'Secure email authentication and session recovery.',
  },
  {
    icon: Layers,
    title: 'Visual Flow Columns',
    copy: 'Drag, organize, and track every task at a glance.',
  },
  {
    icon: Zap,
    title: 'Fast & Focused',
    copy: 'Zero clutter so your priorities stay front and center.',
  },
]

export function AuthShell({
  title,
  subtitle,
  badge,
  showcaseTitle = 'Plan smarter. Move work forward.',
  showcaseCopy = 'A calm, beautifully organized Kanban workspace designed to keep your ideas, active sprints, and finished milestones effortlessly in sync.',
  children,
  footer,
}: {
  title: string
  subtitle: string
  badge?: string
  showcaseTitle?: string
  showcaseCopy?: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#FBF9FF] via-white to-[#F0E9FF]">
      {/* Atmospheric lavender & violet light orbs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-28 -top-24 h-[28rem] w-[28rem] rounded-full bg-brand-300/35 blur-[90px]" />
        <div className="absolute right-[-6%] top-[10%] h-[32rem] w-[32rem] rounded-full bg-purple-200/45 blur-[100px]" />
        <div className="absolute bottom-[-18%] left-[32%] h-[26rem] w-[26rem] rounded-full bg-brand-200/40 blur-[90px]" />
        <div className="bg-dots absolute inset-0 opacity-65" />
      </div>

      {/* Subtle decorative SVG arc */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-full w-full opacity-40"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M-60 660C220 560 410 740 690 540C970 340 1120 460 1500 220"
          stroke="url(#auth-arc)"
          strokeWidth="1.5"
          strokeDasharray="6 8"
        />
        <defs>
          <linearGradient id="auth-arc" x1="0" y1="600" x2="1440" y2="200" gradientUnits="userSpaceOnUse">
            <stop stopColor="#C4B5FD" stopOpacity="0" />
            <stop offset="0.4" stopColor="#8B5CF6" stopOpacity="0.45" />
            <stop offset="0.75" stopColor="#A78BFA" stopOpacity="0.35" />
            <stop offset="1" stopColor="#DDD6FE" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative mx-auto grid min-h-screen w-full max-w-[1220px] items-center gap-12 px-4 py-8 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:px-10 lg:py-12">
        {/* Brand & Creative Productivity Illustration */}
        <section className="hidden lg:block animate-fade-up">
          <Logo subtitle="Visual Workspace" />

          <div className="mt-10 inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-brand-700 shadow-soft backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
            Modern Kanban Productivity
          </div>

          <h2 className="mt-5 max-w-lg font-display text-[2.9rem] font-bold leading-[1.06] tracking-tight text-brand-950">
            {showcaseTitle}
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-7 text-muted">
            {showcaseCopy}
          </p>

          {/* Creative floating Kanban board artwork */}
          <div aria-hidden="true" className="relative mt-9 max-w-[500px] pb-6 pt-3">
            {/* Soft back glow */}
            <div className="absolute -inset-4 rounded-[32px] bg-gradient-to-tr from-brand-300/30 via-purple-100/40 to-white/60 blur-2xl" />

            {/* Main miniature board glass frame */}
            <div className="relative rounded-3xl border border-brand-200/80 bg-white/85 p-4 shadow-card backdrop-blur-md">
              {/* Mini window dots + bar */}
              <div className="mb-4 flex items-center justify-between border-b border-brand-100 pb-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-200" />
                  <span className="h-2.5 w-2.5 rounded-full bg-purple-100" />
                </div>
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[10px] font-semibold text-brand-700 ring-1 ring-brand-200/70">
                  Launch Sprint
                </span>
                <div className="flex -space-x-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-[8px] font-bold text-white ring-2 ring-white">
                    AK
                  </span>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-purple-400 to-brand-600 text-[8px] font-bold text-white ring-2 ring-white">
                    MJ
                  </span>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-100 text-[8px] font-bold text-brand-700 ring-2 ring-white">
                    +3
                  </span>
                </div>
              </div>

              {/* Mini 3 columns */}
              <div className="grid grid-cols-3 gap-2.5">
                {/* To do */}
                <div className="rounded-2xl bg-brand-50/80 p-2.5 ring-1 ring-brand-100">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-brand-900">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                      To do
                    </span>
                    <span className="rounded-full bg-white px-1.5 text-[9px] font-semibold text-brand-600">2</span>
                  </div>
                  <div className="rounded-xl border border-brand-100 bg-white p-2 shadow-sm">
                    <span className="inline-block rounded-md bg-brand-100 px-1.5 py-0.5 text-[8px] font-semibold text-brand-700">
                      Design
                    </span>
                    <div className="mt-1.5 h-2 w-4/5 rounded-full bg-brand-950/80" />
                    <div className="mt-1 h-1.5 w-3/5 rounded-full bg-brand-200" />
                  </div>
                  <div className="mt-2 rounded-xl border border-brand-100 bg-white/90 p-2">
                    <div className="h-2 w-3/4 rounded-full bg-brand-900/60" />
                    <div className="mt-1 h-1.5 w-1/2 rounded-full bg-brand-100" />
                  </div>
                </div>

                {/* In progress */}
                <div className="rounded-2xl bg-purple-50/90 p-2.5 ring-1 ring-brand-200/70">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-brand-900">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
                      Active
                    </span>
                    <span className="rounded-full bg-white px-1.5 text-[9px] font-semibold text-brand-700">1</span>
                  </div>
                  <div className="rounded-xl border border-brand-300/70 bg-white p-2 shadow-soft">
                    <span className="inline-block rounded-md bg-gradient-to-r from-brand-600 to-purple-500 px-1.5 py-0.5 text-[8px] font-semibold text-white">
                      Priority
                    </span>
                    <div className="mt-1.5 h-2 w-5/6 rounded-full bg-brand-950/85" />
                    <div className="mt-1 h-1.5 w-2/3 rounded-full bg-brand-200" />
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-brand-100">
                      <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-brand-600 to-purple-400" />
                    </div>
                  </div>
                </div>

                {/* Done */}
                <div className="rounded-2xl bg-emerald-50/60 p-2.5 ring-1 ring-emerald-100">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-900">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Done
                    </span>
                    <span className="rounded-full bg-white px-1.5 text-[9px] font-semibold text-emerald-700">3</span>
                  </div>
                  <div className="rounded-xl border border-emerald-100 bg-white p-2 shadow-sm">
                    <div className="flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                      <span className="text-[8px] font-semibold text-emerald-700">Shipped</span>
                    </div>
                    <div className="mt-1.5 h-2 w-4/5 rounded-full bg-emerald-950/55" />
                    <div className="mt-1 h-1.5 w-1/2 rounded-full bg-emerald-200/80" />
                  </div>
                  <div className="mt-2 rounded-xl border border-emerald-100 bg-white/80 p-2">
                    <div className="h-2 w-2/3 rounded-full bg-emerald-950/40" />
                  </div>
                </div>
              </div>
            </div>

            {/* Floating toast pill */}
            <div className="animate-float-slow absolute -bottom-1 -left-5 flex items-center gap-2.5 rounded-2xl border border-brand-200/80 bg-white/95 px-3.5 py-2.5 shadow-card backdrop-blur">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-success-soft text-success">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <span className="leading-tight">
                <span className="block text-[11px] font-bold text-brand-950">Task completed</span>
                <span className="block text-[10px] text-muted">Moved to Done · just now</span>
              </span>
            </div>

            {/* Floating progress pill */}
            <div className="animate-float-slower absolute -right-4 -top-2 flex items-center gap-2.5 rounded-2xl border border-brand-200/80 bg-white/95 px-3 py-2 shadow-card backdrop-blur">
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-purple-500 text-[10px] font-bold text-white shadow-glow-sm">
                78%
              </span>
              <span className="leading-tight">
                <span className="block text-[11px] font-bold text-brand-950">Weekly flow</span>
                <span className="block text-[10px] text-brand-600">+14% momentum</span>
              </span>
            </div>
          </div>

          {/* Subtle feature list */}
          <ul className="mt-8 grid grid-cols-3 gap-4 border-t border-brand-200/70 pt-6">
            {highlights.map((item) => (
              <li key={item.title} className="space-y-1.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-brand-600 shadow-soft ring-1 ring-brand-100">
                  <item.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="block text-xs font-bold text-brand-950">{item.title}</span>
                <span className="block text-[11px] leading-4 text-muted">{item.copy}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Auth Glassmorphism Card */}
        <section className="mx-auto w-full max-w-[448px] animate-fade-up" style={{ animationDelay: '70ms' }}>
          <div className="mb-6 flex justify-center lg:hidden">
            <Logo subtitle="Visual Workspace" />
          </div>

          <div className="glass-card relative overflow-hidden rounded-[28px] border border-brand-200/80 p-6 shadow-card sm:p-9">
            {/* Subtle top purple gradient highlight strip */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-400 via-brand-600 to-purple-500"
            />

            {badge ? (
              <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-brand-100/85 px-3 py-1 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-200/70">
                <Sparkles className="h-3 w-3 text-brand-600" aria-hidden="true" />
                {badge}
              </span>
            ) : null}

            <h1 className="font-display text-[1.85rem] font-bold tracking-tight text-brand-950 sm:text-[2rem]">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">{subtitle}</p>

            <div className="mt-7">{children}</div>

            {footer ? (
              <div className="mt-6 border-t border-brand-100 pt-5 text-center text-sm text-muted">
                {footer}
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  )
}
