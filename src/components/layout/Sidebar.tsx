import {
  Activity,
  Kanban,
  LayoutDashboard,
  LogOut,
  Plus,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { COLUMN_THEMES } from '../../lib/kanbanMeta'
import { displayEmail, displayName, initials } from '../../lib/profile'
import type { BoardColumn, ColumnId, DashboardView } from '../../types'
import { Logo } from '../brand/Logo'

export type BoardFilter = 'all' | ColumnId

export type SidebarStats = {
  total: number
  completed: number
  pending: number
  overdue: number
  completionRate: number
  unreadNotifications: number
}

export function Sidebar({
  open,
  onClose,
  activeView,
  onSelectView,
  columns,
  activeFilter,
  onSelectFilter,
  onAddColumn,
  stats,
}: {
  open: boolean
  onClose: () => void
  activeView: DashboardView
  onSelectView: (view: DashboardView) => void
  columns: BoardColumn[]
  activeFilter: BoardFilter
  onSelectFilter: (filter: BoardFilter) => void
  onAddColumn: () => void
  stats: SidebarStats
}) {
  const { user, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const nameLabel = displayName(user, profile)
  const email = displayEmail(user, profile)

  async function handleQuickSignOut() {
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch {
      // Surfacing sign-out errors is handled inside header profile popover
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white/95 backdrop-blur-xl">
      {/* Brand header — exact same Logo & wordmark as Login / Sign Up */}
      <div className="flex h-[72px] items-center justify-between border-b border-line/80 px-5">
        <Logo to="/board" subtitle="Visual Workspace" />
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl p-2 text-muted transition hover:bg-brand-100 hover:text-brand-700 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Scrollable Navigation */}
      <div className="custom-scrollbar flex-1 overflow-y-auto px-4 py-5">
        {/* Workspace badge */}
        <div className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-gradient-to-r from-brand-50 to-purple-50/70 px-3.5 py-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-glow-sm">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-brand-950">Personal Workspace</p>
            <p className="truncate text-[11px] font-medium text-brand-600">
              {columns.length} workflow {columns.length === 1 ? 'column' : 'columns'}
            </p>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="mt-6 space-y-1" aria-label="Dashboard views">
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-muted/80">
            Workspace
          </p>
          {(
            [
              { id: 'overview', label: 'Overview', icon: LayoutDashboard, badge: null },
              { id: 'board', label: 'Kanban Board', icon: Kanban, badge: stats.total },
              {
                id: 'activity',
                label: 'Activity',
                icon: Activity,
                badge: stats.unreadNotifications > 0 ? stats.unreadNotifications : null,
                highlight: stats.unreadNotifications > 0,
              },
            ] as const
          ).map((item) => {
            const isActive = activeView === item.id
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id)
                  if (item.id === 'board') onSelectFilter('all')
                  onClose()
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-brand-100 via-brand-100/80 to-purple-50 text-brand-800 shadow-sm ring-1 ring-brand-200/80'
                    : 'text-muted hover:bg-brand-50 hover:text-brand-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive ? 'text-brand-600' : 'text-muted/80 group-hover:text-brand-600'
                    }`}
                    aria-hidden="true"
                  />
                  {item.label}
                </span>
                {item.badge !== null ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      'highlight' in item && item.highlight
                        ? 'bg-brand-600 text-white'
                        : isActive
                          ? 'bg-white text-brand-700 shadow-sm'
                          : 'bg-brand-50 text-muted group-hover:bg-brand-100 group-hover:text-brand-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            )
          })}
        </nav>

        {/* Dynamic Columns List */}
        <div className="mt-6 space-y-1">
          <div className="mb-2 flex items-center justify-between px-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted/80">
              Columns
            </p>
            <button
              type="button"
              onClick={() => {
                onAddColumn()
                onClose()
              }}
              className="inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-bold text-brand-600 transition hover:bg-brand-100 hover:text-brand-800"
              title="Create custom column"
            >
              <Plus className="h-3 w-3" />
              New
            </button>
          </div>

          {columns.map((col) => {
            const theme = COLUMN_THEMES[col.color]
            const isSelected = activeView === 'board' && activeFilter === col.id
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => {
                  onSelectView('board')
                  onSelectFilter(isSelected ? 'all' : col.id)
                  onClose()
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-brand-100/80 text-brand-900 ring-1 ring-brand-200/80'
                    : 'text-muted hover:bg-brand-50 hover:text-brand-900'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${theme.dot}`} aria-hidden="true" />
                  <span className="truncate">{col.label}</span>
                </span>
                <span
                  className={`ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    isSelected
                      ? 'bg-white text-brand-700'
                      : 'bg-brand-50 text-muted group-hover:bg-brand-100 group-hover:text-brand-700'
                  }`}
                >
                  {col.cards.length}
                </span>
              </button>
            )
          })}
        </div>

        {/* Progress Widget */}
        <div className="mt-6">
          <div className="relative overflow-hidden rounded-2xl border border-brand-200/75 bg-gradient-to-br from-brand-50 via-white to-purple-50 p-4 shadow-soft">
            <div
              aria-hidden="true"
              className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-brand-300/25 blur-2xl"
            />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand-950">Task Progress</span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-brand-700 ring-1 ring-brand-200/70">
                  {stats.completionRate}%
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-brand-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-500 via-brand-600 to-purple-500 transition-all duration-500 ease-out"
                  style={{ width: `${stats.completionRate}%` }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium text-muted">
                <span>
                  {stats.completed}/{stats.total} done
                </span>
                {stats.overdue > 0 ? (
                  <span className="font-bold text-danger">{stats.overdue} overdue</span>
                ) : (
                  <span className="text-emerald-600">On track</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info & Account Chip */}
      <div className="space-y-3 border-t border-line/80 p-4">
        <div className="flex items-center gap-2 rounded-xl bg-brand-50/70 px-3 py-2 text-[11px] font-medium text-muted">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden="true" />
          <span className="leading-4">Synced with your Supabase account</span>
        </div>

        <div className="flex items-center gap-2.5 rounded-2xl border border-line/80 bg-white p-2.5 shadow-sm">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-bold text-white shadow-glow-sm">
            {initials(nameLabel)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-brand-950">{nameLabel}</p>
            <p className="truncate text-[11px] text-muted">{email}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleQuickSignOut()}
            className="rounded-lg p-1.5 text-muted transition hover:bg-danger-soft hover:text-danger"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-[272px] lg:border-r lg:border-line/85 lg:shadow-[4px_0_24px_-12px_rgba(91,33,182,0.08)]">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div
            className="animate-fade-in fixed inset-0 bg-brand-950/35 backdrop-blur-sm"
            onClick={onClose}
          />
          <aside className="fixed inset-y-0 left-0 w-[284px] max-w-[85vw] shadow-card">
            {sidebarContent}
          </aside>
        </div>
      ) : null}
    </>
  )
}
