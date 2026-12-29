import {
  AlertTriangle,
  Calendar,
  Copy,
  Flag,
  Plus,
  Tag,
  Trash2,
  UserRound,
  X,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import {
  COLUMN_THEMES,
  formatRelativeTime,
  formatShortDate,
  getAssigneeInitials,
  getDeadlineState,
  getLabelClass,
  PRESET_LABELS,
  PRIORITY_META,
  PRIORITY_ORDER,
} from '../../lib/kanbanMeta'
import type { BoardColumn, ColumnId, TaskCard, TaskPriority } from '../../types'

export type TaskFormPayload = {
  title: string
  details: string
  priority: TaskPriority
  deadline?: string
  labels: string[]
  assignee?: string
  columnId: ColumnId
}

export function TaskModal({
  mode,
  columns,
  initialColumnId,
  initialCard,
  existingLabels,
  onClose,
  onSave,
  onDuplicate,
  onDelete,
}: {
  mode: 'create' | 'edit'
  columns: BoardColumn[]
  initialColumnId: ColumnId
  initialCard?: TaskCard
  existingLabels: string[]
  onClose: () => void
  onSave: (payload: TaskFormPayload) => void
  onDuplicate?: () => void
  onDelete?: () => void
}) {
  const [title, setTitle] = useState(initialCard?.title ?? '')
  const [details, setDetails] = useState(initialCard?.details ?? '')
  const [priority, setPriority] = useState<TaskPriority>(initialCard?.priority ?? 'medium')
  const [deadline, setDeadline] = useState(initialCard?.deadline ?? '')
  const [labels, setLabels] = useState<string[]>(initialCard?.labels ?? [])
  const [customLabel, setCustomLabel] = useState('')
  const [assignee, setAssignee] = useState(initialCard?.assignee ?? '')
  const [columnId, setColumnId] = useState<ColumnId>(initialColumnId || columns[0]?.id || 'todo')

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const selectedColumn = columns.find((c) => c.id === columnId)
  const deadlineState = getDeadlineState(deadline || undefined, Boolean(selectedColumn?.isCompleted))
  const labelSuggestions = Array.from(new Set([...PRESET_LABELS, ...existingLabels]))

  function toggleLabel(label: string) {
    setLabels((current) =>
      current.some((l) => l.toLowerCase() === label.toLowerCase())
        ? current.filter((l) => l.toLowerCase() !== label.toLowerCase())
        : [...current, label],
    )
  }

  function handleAddCustomLabel() {
    const cleaned = customLabel.trim().slice(0, 24)
    if (!cleaned) return
    if (!labels.some((l) => l.toLowerCase() === cleaned.toLowerCase())) {
      setLabels((current) => [...current, cleaned])
    }
    setCustomLabel('')
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const cleanedTitle = title.trim()
    if (!cleanedTitle) return
    onSave({
      title: cleanedTitle.slice(0, 140),
      details: details.trim().slice(0, 1000),
      priority,
      deadline: deadline || undefined,
      labels,
      assignee: assignee.trim() || undefined,
      columnId,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-heading"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-brand-950/40 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="animate-scale-in relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border border-brand-200/85 bg-white shadow-card">
        {/* Violet top highlight bar matching AuthShell */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full shrink-0 bg-gradient-to-r from-brand-400 via-brand-600 to-purple-500"
        />

        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-brand-100 px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100/80 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
              {mode === 'create' ? 'New Task' : 'Task Details'}
            </span>
            <h2
              id="task-modal-heading"
              className="mt-1.5 font-display text-xl font-bold tracking-tight text-brand-950 sm:text-2xl"
            >
              {mode === 'create' ? 'Create a new task' : 'Edit task'}
            </h2>
            {mode === 'edit' && initialCard ? (
              <p className="mt-0.5 text-xs text-muted">
                Created {formatRelativeTime(initialCard.createdAt)} · Updated{' '}
                {formatRelativeTime(initialCard.updatedAt)}
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-muted">
                Fill in the details below to organize your work cleanly.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-muted transition hover:bg-brand-100 hover:text-brand-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="custom-scrollbar flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          <div className="space-y-5">
            {/* Title */}
            <label className="block" htmlFor="task-title-input">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-brand-900">
                Task Title <span className="text-danger">*</span>
              </span>
              <input
                id="task-title-input"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Design quarterly roadmap review"
                maxLength={140}
                autoFocus
                required
                className="h-12 w-full rounded-xl border border-line bg-brand-50/50 px-4 text-sm font-semibold text-brand-950 outline-none transition placeholder:font-normal placeholder:text-muted/65 hover:border-brand-300 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
              />
            </label>

            {/* Description */}
            <label className="block" htmlFor="task-details-input">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-brand-900">
                Description
              </span>
              <textarea
                id="task-details-input"
                value={details}
                onChange={(event) => setDetails(event.target.value)}
                placeholder="Add notes, acceptance criteria, or helpful links…"
                maxLength={1000}
                rows={4}
                className="w-full resize-none rounded-xl border border-line bg-brand-50/50 px-4 py-3 text-sm leading-6 text-ink outline-none transition placeholder:text-muted/65 hover:border-brand-300 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
              />
            </label>

            {/* Column & Priority Grid */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Column selector */}
              <div>
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-brand-900">
                  Column / Status
                </span>
                <select
                  aria-label="Column status"
                  value={columnId}
                  onChange={(event) => setColumnId(event.target.value)}
                  className="h-11 w-full rounded-xl border border-line bg-brand-50/50 px-3.5 text-sm font-semibold text-brand-950 outline-none transition hover:border-brand-300 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
                >
                  {columns.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.label}
                      {col.isCompleted ? ' (Completed)' : ''}
                    </option>
                  ))}
                </select>
                {selectedColumn ? (
                  <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted">
                    <span className={`h-2 w-2 rounded-full ${COLUMN_THEMES[selectedColumn.color].dot}`} />
                    {selectedColumn.hint}
                  </p>
                ) : null}
              </div>

              {/* Priority selector */}
              <div>
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-900">
                  <Flag className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                  Priority
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {PRIORITY_ORDER.map((level) => {
                    const meta = PRIORITY_META[level]
                    const active = priority === level
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setPriority(level)}
                        className={`flex h-11 flex-col items-center justify-center rounded-xl border text-[11px] font-bold transition-all ${
                          active
                            ? 'border-brand-500 bg-brand-100 text-brand-800 shadow-sm ring-2 ring-brand-500/15'
                            : 'border-line bg-white text-muted hover:border-brand-300 hover:bg-brand-50'
                        }`}
                      >
                        <span className={`mb-0.5 h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                        {meta.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Deadline & Assignee Grid */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <label className="block" htmlFor="task-deadline-input">
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-900">
                  <Calendar className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                  Deadline
                </span>
                <div className="flex gap-2">
                  <input
                    id="task-deadline-input"
                    type="date"
                    value={deadline}
                    onChange={(event) => setDeadline(event.target.value)}
                    className="h-11 flex-1 rounded-xl border border-line bg-brand-50/50 px-3.5 text-sm font-medium text-ink outline-none transition hover:border-brand-300 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
                  />
                  {deadline ? (
                    <button
                      type="button"
                      onClick={() => setDeadline('')}
                      className="rounded-xl border border-line px-3 text-xs font-semibold text-muted transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
                {deadlineState === 'overdue' ? (
                  <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-danger">
                    <AlertTriangle className="h-3 w-3" />
                    Overdue ({formatShortDate(deadline)})
                  </p>
                ) : deadlineState === 'today' ? (
                  <p className="mt-1.5 text-[11px] font-semibold text-amber-600">Due today</p>
                ) : deadlineState === 'soon' ? (
                  <p className="mt-1.5 text-[11px] font-semibold text-brand-600">
                    Due soon ({formatShortDate(deadline)})
                  </p>
                ) : null}
              </label>

              <label className="block" htmlFor="task-assignee-input">
                <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-900">
                  <UserRound className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                  Assignee
                </span>
                <div className="flex items-center gap-2.5 rounded-xl border border-line bg-brand-50/50 px-3 transition hover:border-brand-300 focus-within:border-brand-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-brand-500/15">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-[10px] font-bold text-white">
                    {getAssigneeInitials(assignee)}
                  </span>
                  <input
                    id="task-assignee-input"
                    value={assignee}
                    onChange={(event) => setAssignee(event.target.value)}
                    placeholder="Assign to a team member…"
                    maxLength={60}
                    className="h-11 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted/65"
                  />
                </div>
              </label>
            </div>

            {/* Labels */}
            <div>
              <span className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-900">
                <Tag className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                Labels
              </span>

              {/* Active / Selected labels + presets */}
              <div className="flex flex-wrap gap-1.5">
                {labelSuggestions.map((label) => {
                  const selected = labels.some((l) => l.toLowerCase() === label.toLowerCase())
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => toggleLabel(label)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                        selected
                          ? 'bg-gradient-to-r from-brand-600 to-purple-600 text-white shadow-sm ring-1 ring-brand-600'
                          : `${getLabelClass(label)} opacity-75 hover:opacity-100`
                      }`}
                    >
                      {label}
                    </button>
                  )
                })}
                {labels
                  .filter(
                    (l) => !labelSuggestions.some((s) => s.toLowerCase() === l.toLowerCase()),
                  )
                  .map((label) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => toggleLabel(label)}
                      className="rounded-full bg-gradient-to-r from-brand-600 to-purple-600 px-3 py-1 text-xs font-semibold text-white shadow-sm"
                    >
                      {label} ×
                    </button>
                  ))}
              </div>

              {/* Custom label input */}
              <div className="mt-3 flex gap-2">
                <input
                  value={customLabel}
                  onChange={(event) => setCustomLabel(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      handleAddCustomLabel()
                    }
                  }}
                  placeholder="Add custom label…"
                  maxLength={24}
                  className="h-10 flex-1 rounded-xl border border-line bg-brand-50/40 px-3 text-xs text-ink outline-none transition placeholder:text-muted/65 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
                />
                <button
                  type="button"
                  onClick={handleAddCustomLabel}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-brand-200 bg-brand-50 px-3.5 text-xs font-bold text-brand-700 transition hover:bg-brand-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div className="mt-7 flex flex-col-reverse gap-3 border-t border-brand-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {mode === 'edit' && onDuplicate ? (
                <button
                  type="button"
                  onClick={onDuplicate}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50/70 px-3.5 text-xs font-bold text-brand-700 transition hover:bg-brand-100"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Duplicate
                </button>
              ) : null}
              {mode === 'edit' && onDelete ? (
                <button
                  type="button"
                  onClick={onDelete}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-danger/25 bg-danger-soft/70 px-3.5 text-xs font-bold text-danger transition hover:bg-danger hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              ) : null}
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="h-11 flex-1 rounded-xl border border-line bg-white px-5 text-sm font-semibold text-muted transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-900 sm:flex-none"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!title.trim()}
                className="btn-gradient h-11 flex-1 rounded-xl px-6 text-sm font-semibold text-white shadow-glow-sm disabled:opacity-50 disabled:shadow-none sm:flex-none"
              >
                {mode === 'create' ? 'Create Task' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
