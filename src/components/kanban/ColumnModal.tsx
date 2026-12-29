import { Check, Trash2, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { COLUMN_COLOR_KEYS, COLUMN_THEMES } from '../../lib/kanbanMeta'
import type { BoardColumn, ColumnColor, ColumnId } from '../../types'

export function ColumnModal({
  mode,
  initialColumn,
  onClose,
  onSave,
}: {
  mode: 'create' | 'edit'
  initialColumn?: BoardColumn
  onClose: () => void
  onSave: (payload: { label: string; hint: string; color: ColumnColor; isCompleted: boolean }) => void
}) {
  const [label, setLabel] = useState(initialColumn?.label ?? '')
  const [hint, setHint] = useState(initialColumn?.hint ?? '')
  const [color, setColor] = useState<ColumnColor>(initialColumn?.color ?? 'indigo')
  const [isCompleted, setIsCompleted] = useState(Boolean(initialColumn?.isCompleted))

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!label.trim()) return
    onSave({
      label: label.trim().slice(0, 40),
      hint: hint.trim().slice(0, 80) || 'Custom workflow stage',
      color,
      isCompleted,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="column-modal-title"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-brand-950/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="animate-scale-in relative w-full max-w-md overflow-hidden rounded-[26px] border border-brand-200/80 bg-white shadow-card">
        <div
          aria-hidden="true"
          className={`h-1.5 w-full bg-gradient-to-r ${COLUMN_THEMES[color].topBar}`}
        />
        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="column-modal-title" className="font-display text-xl font-bold text-brand-950">
                {mode === 'create' ? 'Create custom column' : 'Rename column'}
              </h2>
              <p className="mt-1 text-xs text-muted">
                {mode === 'create'
                  ? 'Add a new stage tailored to your workflow.'
                  : 'Update the column name, description, or accent color.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-muted transition hover:bg-brand-100 hover:text-brand-700"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block" htmlFor="column-label-input">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-brand-900">
                Column name <span className="text-danger">*</span>
              </span>
              <input
                id="column-label-input"
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                placeholder="e.g. In Review, Backlog, QA"
                maxLength={40}
                autoFocus
                required
                className="h-11 w-full rounded-xl border border-line bg-brand-50/50 px-3.5 text-sm font-semibold text-brand-950 outline-none transition placeholder:font-normal placeholder:text-muted/65 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
              />
            </label>

            <label className="block" htmlFor="column-hint-input">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-brand-900">
                Short description
              </span>
              <input
                id="column-hint-input"
                value={hint}
                onChange={(event) => setHint(event.target.value)}
                placeholder="e.g. Waiting for feedback"
                maxLength={80}
                className="h-11 w-full rounded-xl border border-line bg-brand-50/50 px-3.5 text-sm text-ink outline-none transition placeholder:text-muted/65 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
              />
            </label>

            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-brand-900">
                Accent color
              </span>
              <div className="flex flex-wrap gap-2">
                {COLUMN_COLOR_KEYS.map((key) => {
                  const theme = COLUMN_THEMES[key]
                  const active = color === key
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setColor(key)}
                      title={theme.label}
                      aria-label={theme.label}
                      className={`flex h-9 w-9 items-center justify-center rounded-xl transition ${theme.swatch} ${
                        active ? 'scale-105 ring-4 ring-brand-200' : 'opacity-75 hover:opacity-100'
                      }`}
                    >
                      {active ? <Check className="h-4 w-4 text-white stroke-[3]" /> : null}
                    </button>
                  )
                })}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-brand-100 bg-brand-50/60 px-3.5 py-3">
              <input
                type="checkbox"
                checked={isCompleted}
                onChange={(event) => setIsCompleted(event.target.checked)}
                className="h-4 w-4 rounded border-brand-300 text-brand-600 focus:ring-brand-500"
              />
              <span>
                <span className="block text-xs font-bold text-brand-950">
                  Count as completed stage
                </span>
                <span className="block text-[11px] text-muted">
                  Tasks in this column are counted toward completed stats.
                </span>
              </span>
            </label>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="h-11 flex-1 rounded-xl border border-line bg-white text-sm font-semibold text-muted transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!label.trim()}
                className="btn-gradient h-11 flex-1 rounded-xl text-sm font-semibold text-white shadow-glow-sm disabled:opacity-50"
              >
                {mode === 'create' ? 'Add Column' : 'Save Column'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export function DeleteColumnModal({
  column,
  otherColumns,
  onClose,
  onConfirm,
}: {
  column: BoardColumn
  otherColumns: BoardColumn[]
  onClose: () => void
  onConfirm: (moveToColumnId: ColumnId | null) => void
}) {
  const [action, setAction] = useState<'move' | 'delete'>(
    otherColumns.length > 0 && column.cards.length > 0 ? 'move' : 'delete',
  )
  const [targetId, setTargetId] = useState<ColumnId>(otherColumns[0]?.id ?? '')

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-col-title"
    >
      <div
        className="animate-fade-in fixed inset-0 bg-brand-950/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="animate-scale-in relative w-full max-w-md overflow-hidden rounded-[26px] border border-danger/25 bg-white p-6 shadow-card">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-danger-soft text-danger">
            <Trash2 className="h-5 w-5" />
          </span>
          <div>
            <h2 id="delete-col-title" className="font-display text-lg font-bold text-brand-950">
              Delete “{column.label}”?
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              {column.cards.length > 0
                ? `This column currently holds ${column.cards.length} ${column.cards.length === 1 ? 'task' : 'tasks'}. Choose what to do with them.`
                : 'This column is empty and will be removed from your board.'}
            </p>
          </div>
        </div>

        {column.cards.length > 0 ? (
          <div className="mt-5 space-y-2.5">
            {otherColumns.length > 0 ? (
              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-brand-50/40 p-3 transition hover:border-brand-300">
                <input
                  type="radio"
                  name="delete-col-action"
                  checked={action === 'move'}
                  onChange={() => setAction('move')}
                  className="mt-0.5 text-brand-600 focus:ring-brand-500"
                />
                <div className="flex-1">
                  <span className="block text-xs font-bold text-brand-950">
                    Move tasks to another column
                  </span>
                  {action === 'move' ? (
                    <select
                      value={targetId}
                      onChange={(event) => setTargetId(event.target.value)}
                      className="mt-2 h-9 w-full rounded-lg border border-line bg-white px-2.5 text-xs font-semibold text-brand-900 outline-none focus:border-brand-500"
                    >
                      {otherColumns.map((col) => (
                        <option key={col.id} value={col.id}>
                          {col.label}
                        </option>
                      ))}
                    </select>
                  ) : null}
                </div>
              </label>
            ) : null}

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-danger-soft/30 p-3 transition hover:border-danger/40">
              <input
                type="radio"
                name="delete-col-action"
                checked={action === 'delete'}
                onChange={() => setAction('delete')}
                className="mt-0.5 text-danger focus:ring-danger"
              />
              <div>
                <span className="block text-xs font-bold text-danger">
                  Permanently delete its tasks
                </span>
                <span className="block text-[11px] text-muted">
                  This action cannot be undone.
                </span>
              </div>
            </label>
          </div>
        ) : null}

        <div className="mt-6 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-11 flex-1 rounded-xl border border-line bg-white text-sm font-semibold text-muted transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-900"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(action === 'move' && targetId ? targetId : null)}
            className="h-11 flex-1 rounded-xl bg-danger text-sm font-semibold text-white shadow-sm transition hover:brightness-110"
          >
            Delete Column
          </button>
        </div>
      </div>
    </div>
  )
}
