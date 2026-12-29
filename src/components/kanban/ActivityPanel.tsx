import {
  Activity,
  ArrowRightLeft,
  CheckCheck,
  Columns3,
  Copy,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { formatRelativeTime } from '../../lib/kanbanMeta'
import type { ActivityItem, ActivityKind } from '../../types'

export function getActivityIcon(kind: ActivityKind) {
  switch (kind) {
    case 'task_created':
      return { icon: Plus, bg: 'bg-brand-100 text-brand-700' }
    case 'task_moved':
      return { icon: ArrowRightLeft, bg: 'bg-purple-100 text-brand-800' }
    case 'task_updated':
      return { icon: Pencil, bg: 'bg-indigo-100 text-indigo-700' }
    case 'task_duplicated':
      return { icon: Copy, bg: 'bg-sky-100 text-sky-700' }
    case 'task_deleted':
    case 'column_deleted':
      return { icon: Trash2, bg: 'bg-danger-soft text-danger' }
    case 'column_created':
    case 'column_renamed':
      return { icon: Columns3, bg: 'bg-emerald-50 text-emerald-700' }
  }
}

export function ActivityPanel({
  activities,
  unreadCount,
  onMarkAllRead,
  onClear,
}: {
  activities: ActivityItem[]
  unreadCount: number
  onMarkAllRead: () => void
  onClear: () => void
}) {
  const [filter, setFilter] = useState<'all' | 'tasks' | 'columns'>('all')

  const filtered = activities.filter((item) => {
    if (filter === 'tasks') return item.kind.startsWith('task_')
    if (filter === 'columns') return item.kind.startsWith('column_')
    return true
  })

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="animate-fade-up mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200/80 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700 shadow-sm">
            <Activity className="h-3 w-3 text-brand-500" aria-hidden="true" />
            Activity Log
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-brand-950">
            Recent activity
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Every task creation, move, edit, duplication, and column update is logged automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {unreadCount > 0 ? (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-brand-200 bg-white px-3 text-xs font-bold text-brand-700 shadow-sm transition hover:bg-brand-50"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark all read
            </button>
          ) : null}
          {activities.length > 0 ? (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-xs font-semibold text-muted transition hover:border-danger/40 hover:bg-danger-soft hover:text-danger"
            >
              Clear history
            </button>
          ) : null}
        </div>
      </div>

      {/* Filter pills */}
      <div className="mb-5 inline-flex items-center gap-1 rounded-2xl border border-brand-100 bg-white/85 p-1.5 shadow-sm">
        {(
          [
            ['all', 'All Events'],
            ['tasks', 'Tasks'],
            ['columns', 'Columns'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === id
                ? 'bg-gradient-to-r from-brand-600 to-purple-600 text-white shadow-glow-sm'
                : 'text-muted hover:bg-brand-50 hover:text-brand-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Timeline Card */}
      <div className="glass-card overflow-hidden rounded-[26px] border border-brand-200/75 shadow-soft">
        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-500">
              <Activity className="h-6 w-6" />
            </span>
            <p className="mt-4 text-sm font-bold text-brand-950">No activity recorded yet</p>
            <p className="mt-1 text-xs text-muted">
              Actions you take on the Kanban board will appear here in real time.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-brand-100/80">
            {filtered.map((item) => {
              const { icon: Icon, bg } = getActivityIcon(item.kind)
              return (
                <li
                  key={item.id}
                  className={`flex items-center gap-4 px-5 py-4 transition hover:bg-brand-50/60 sm:px-6 ${
                    !item.read ? 'bg-brand-50/35' : ''
                  }`}
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${bg}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-brand-950 break-words">
                      {item.message}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {formatRelativeTime(item.timestamp)}
                    </p>
                  </div>
                  {!item.read ? (
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand-600 ring-4 ring-brand-100"
                      title="Unread"
                    />
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
