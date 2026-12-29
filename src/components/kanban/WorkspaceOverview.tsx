import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock3,
  Layers,
  Plus,
  Sparkles,
} from 'lucide-react'
import {
  COLUMN_THEMES,
  formatRelativeTime,
  formatShortDate,
  getBoardStats,
  getDeadlineState,
  PRIORITY_META,
  PRIORITY_ORDER,
} from '../../lib/kanbanMeta'
import type { BoardData, ColumnId, TaskCard } from '../../types'
import { getActivityIcon } from './ActivityPanel'

export function WorkspaceOverview({
  board,
  userName,
  onOpenBoard,
  onOpenTask,
  onOpenCreateTask,
  onOpenActivity,
}: {
  board: BoardData
  userName: string
  onOpenBoard: (columnFilter?: ColumnId | 'all') => void
  onOpenTask: (columnId: ColumnId, card: TaskCard) => void
  onOpenCreateTask: () => void
  onOpenActivity: () => void
}) {
  const stats = getBoardStats(board)
  const firstName = userName.trim().split(/\s+/)[0] || 'there'

  const upcomingTasks = board.columns
    .filter((col) => !col.isCompleted)
    .flatMap((col) =>
      col.cards
        .filter((card) => Boolean(card.deadline))
        .map((card) => ({ card, column: col, state: getDeadlineState(card.deadline, false) })),
    )
    .sort((a, b) => (a.card.deadline ?? '').localeCompare(b.card.deadline ?? ''))
    .slice(0, 6)

  const recentActivities = board.activities.slice(0, 6)

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Welcome Banner matching AuthShell branding */}
      <div className="animate-fade-up relative mb-7 overflow-hidden rounded-[28px] border border-brand-200/80 bg-gradient-to-br from-white via-brand-50/80 to-purple-100/70 p-6 shadow-card sm:p-8">
        <div
          aria-hidden="true"
          className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-brand-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-1/3 h-40 w-40 rounded-full bg-purple-300/20 blur-3xl"
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200/80 bg-white/90 px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
              Workspace Overview
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">
              Hello, {firstName}.
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              You have <span className="font-bold text-brand-800">{stats.pending} pending</span>{' '}
              {stats.pending === 1 ? 'task' : 'tasks'} across {board.columns.length} workflow columns
              {stats.overdue > 0 ? (
                <>
                  {' '}
                  and <span className="font-bold text-danger">{stats.overdue} overdue</span>
                </>
              ) : (
                ' — everything is right on schedule'
              )}
              .
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onOpenCreateTask}
              className="btn-gradient inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-glow"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              New Task
            </button>
            <button
              type="button"
              onClick={() => onOpenBoard('all')}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-brand-200 bg-white/90 px-5 text-sm font-semibold text-brand-800 shadow-sm transition hover:bg-brand-50"
            >
              Open Board
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="mb-7 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div className="glass-card rounded-2xl border border-brand-200/75 p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Total Tasks</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
              <Layers className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-brand-950">{stats.total}</p>
          <p className="mt-1 text-xs text-muted">Across {board.columns.length} columns</p>
        </div>

        <div className="glass-card rounded-2xl border border-emerald-100 p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Completed</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-success-soft text-success">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-emerald-700">{stats.completed}</p>
          <p className="mt-1 text-xs font-semibold text-emerald-600">
            {stats.completionRate}% completion rate
          </p>
        </div>

        <div className="glass-card rounded-2xl border border-purple-100 p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Pending</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-brand-700">
              <Clock3 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-brand-900">{stats.pending}</p>
          <p className="mt-1 text-xs text-muted">{stats.dueSoon} due within 3 days</p>
        </div>

        <div className="glass-card rounded-2xl border border-rose-100 p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted">Overdue</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-danger-soft text-danger">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <p className={`mt-3 font-display text-3xl font-bold ${stats.overdue > 0 ? 'text-danger' : 'text-brand-950'}`}>
            {stats.overdue}
          </p>
          <p className="mt-1 text-xs text-muted">
            {stats.overdue > 0 ? 'Needs attention soon' : 'All deadlines clear'}
          </p>
        </div>
      </div>

      {/* Main Overview Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Column & Priority Breakdown */}
        <div className="space-y-6 lg:col-span-7">
          <section className="glass-card rounded-[24px] border border-brand-200/75 p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-brand-950">Workflow Columns</h2>
              <button
                type="button"
                onClick={() => onOpenBoard('all')}
                className="text-xs font-bold text-brand-700 transition hover:text-brand-900"
              >
                View board →
              </button>
            </div>
            <div className="mt-5 space-y-4">
              {board.columns.map((col) => {
                const theme = COLUMN_THEMES[col.color]
                const pct = stats.total > 0 ? Math.round((col.cards.length / stats.total) * 100) : 0
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => onOpenBoard(col.id)}
                    className="block w-full rounded-2xl border border-brand-100 bg-white p-3.5 text-left transition hover:border-brand-300 hover:shadow-soft"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-bold text-brand-950">
                        <span className={`h-2.5 w-2.5 rounded-full ${theme.dot}`} />
                        {col.label}
                      </span>
                      <span className="font-semibold text-muted">
                        {col.cards.length} {col.cards.length === 1 ? 'task' : 'tasks'} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-brand-100/80">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${theme.topBar} transition-all duration-500`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="glass-card rounded-[24px] border border-brand-200/75 p-6 shadow-soft">
            <h2 className="font-display text-lg font-bold text-brand-950">Priority Breakdown</h2>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[...PRIORITY_ORDER].reverse().map((level) => {
                const meta = PRIORITY_META[level]
                const count = stats.priorityCounts[level]
                const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0
                return (
                  <div
                    key={level}
                    className="rounded-2xl border border-brand-100 bg-white p-3.5 text-center"
                  >
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${meta.pill}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                      {meta.label}
                    </span>
                    <p className="mt-2 font-display text-2xl font-bold text-brand-950">{count}</p>
                    <p className="text-[11px] text-muted">{pct}% of board</p>
                  </div>
                )
              })}
            </div>
          </section>
        </div>

        {/* Upcoming Deadlines & Recent Activity */}
        <div className="space-y-6 lg:col-span-5">
          <section className="glass-card rounded-[24px] border border-brand-200/75 p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-lg font-bold text-brand-950">
                <Calendar className="h-4 w-4 text-brand-600" />
                Deadlines
              </h2>
              <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                {upcomingTasks.length}
              </span>
            </div>

            {upcomingTasks.length === 0 ? (
              <p className="mt-5 rounded-2xl border border-dashed border-brand-200 bg-brand-50/40 py-8 text-center text-xs text-muted">
                No pending tasks have deadlines yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {upcomingTasks.map(({ card, column, state }) => (
                  <li key={card.id}>
                    <button
                      type="button"
                      onClick={() => onOpenTask(column.id, card)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-brand-100 bg-white p-3 text-left transition hover:border-brand-300 hover:shadow-soft"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-brand-950">{card.title}</p>
                        <p className="mt-0.5 text-[11px] text-muted">{column.label}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          state === 'overdue'
                            ? 'bg-danger-soft text-danger'
                            : state === 'today'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-brand-100 text-brand-700'
                        }`}
                      >
                        {state === 'overdue' ? 'Overdue · ' : state === 'today' ? 'Today' : ''}
                        {state !== 'today' && card.deadline ? formatShortDate(card.deadline) : ''}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="glass-card rounded-[24px] border border-brand-200/75 p-6 shadow-soft">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-brand-950">Recent Activity</h2>
              <button
                type="button"
                onClick={onOpenActivity}
                className="text-xs font-bold text-brand-700 transition hover:text-brand-900"
              >
                See all →
              </button>
            </div>
            {recentActivities.length === 0 ? (
              <p className="mt-5 text-xs text-muted">No recent activity yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {recentActivities.map((item) => {
                  const { icon: Icon, bg } = getActivityIcon(item.kind)
                  return (
                    <li key={item.id} className="flex items-start gap-3">
                      <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${bg}`}>
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold leading-5 text-brand-950">
                          {item.message}
                        </p>
                        <p className="text-[11px] text-muted">
                          {formatRelativeTime(item.timestamp)}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
