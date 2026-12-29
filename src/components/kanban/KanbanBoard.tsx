import {
  AlertTriangle,
  ArrowUpDown,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Copy,
  GripVertical,
  Inbox,
  Layers,
  MoreHorizontal,
  Pencil,
  Plus,
  SearchX,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react'
import {
  collectAllLabels,
  COLUMN_THEMES,
  formatShortDate,
  getAssigneeInitials,
  getBoardStats,
  getDeadlineState,
  getLabelClass,
  PRIORITY_META,
  PRIORITY_ORDER,
} from '../../lib/kanbanMeta'
import type {
  BoardColumn,
  BoardData,
  BoardSort,
  ColumnId,
  DueFilter,
  TaskCard,
  TaskPriority,
} from '../../types'
import type { BoardFilter } from '../layout/Sidebar'

export function KanbanBoard({
  board,
  searchQuery,
  onClearSearch,
  activeFilter,
  onSelectFilter,
  onQuickAddTask,
  onOpenCreateTask,
  onOpenEditTask,
  onDuplicateTask,
  onDeleteTask,
  onMoveTask,
  onOpenCreateColumn,
  onOpenRenameColumn,
  onOpenDeleteColumn,
}: {
  board: BoardData
  searchQuery: string
  onClearSearch: () => void
  activeFilter: BoardFilter
  onSelectFilter: (filter: BoardFilter) => void
  onQuickAddTask: (columnId: ColumnId, title: string) => void
  onOpenCreateTask: (columnId?: ColumnId) => void
  onOpenEditTask: (columnId: ColumnId, card: TaskCard) => void
  onDuplicateTask: (columnId: ColumnId, cardId: string) => void
  onDeleteTask: (columnId: ColumnId, cardId: string) => void
  onMoveTask: (from: ColumnId, to: ColumnId, cardId: string, beforeId?: string) => void
  onOpenCreateColumn: () => void
  onOpenRenameColumn: (column: BoardColumn) => void
  onOpenDeleteColumn: (column: BoardColumn) => void
}) {
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [overColumn, setOverColumn] = useState<ColumnId | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [openColMenu, setOpenColMenu] = useState<ColumnId | null>(null)

  // Filters & sorting
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all')
  const [dueFilter, setDueFilter] = useState<DueFilter>('all')
  const [labelFilter, setLabelFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<BoardSort>('manual')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const menuContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!menuContainerRef.current?.contains(event.target as Node)) {
        setOpenColMenu(null)
      }
    }
    window.addEventListener('mousedown', onPointerDown)
    return () => window.removeEventListener('mousedown', onPointerDown)
  }, [])

  const stats = useMemo(() => getBoardStats(board), [board])
  const allLabels = useMemo(() => collectAllLabels(board), [board])

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const hasActiveFilters =
    Boolean(normalizedQuery) ||
    priorityFilter !== 'all' ||
    dueFilter !== 'all' ||
    labelFilter !== 'all' ||
    sortBy !== 'manual'

  function clearAllFilters() {
    onClearSearch()
    setPriorityFilter('all')
    setDueFilter('all')
    setLabelFilter('all')
    setSortBy('manual')
    onSelectFilter('all')
  }

  function filterAndSortCards(column: BoardColumn): TaskCard[] {
    let cards = column.cards.filter((card) => {
      if (normalizedQuery) {
        const haystack = [
          card.title,
          card.details,
          card.assignee ?? '',
          ...card.labels,
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(normalizedQuery)) return false
      }
      if (priorityFilter !== 'all' && card.priority !== priorityFilter) return false
      if (labelFilter !== 'all' && !card.labels.some((l) => l === labelFilter)) return false
      if (dueFilter !== 'all') {
        const state = getDeadlineState(card.deadline, Boolean(column.isCompleted))
        if (dueFilter === 'overdue' && state !== 'overdue') return false
        if (dueFilter === 'soon' && state !== 'today' && state !== 'soon') return false
        if (dueFilter === 'scheduled' && !card.deadline) return false
      }
      return true
    })

    if (sortBy === 'priority') {
      cards = [...cards].sort((a, b) => PRIORITY_META[b.priority].rank - PRIORITY_META[a.priority].rank)
    } else if (sortBy === 'deadline') {
      cards = [...cards].sort((a, b) => {
        if (!a.deadline && !b.deadline) return 0
        if (!a.deadline) return 1
        if (!b.deadline) return -1
        return a.deadline.localeCompare(b.deadline)
      })
    } else if (sortBy === 'newest') {
      cards = [...cards].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    } else if (sortBy === 'title') {
      cards = [...cards].sort((a, b) => a.title.localeCompare(b.title))
    }

    return cards
  }

  const visibleColumns = useMemo(
    () => (activeFilter === 'all' ? board.columns : board.columns.filter((c) => c.id === activeFilter)),
    [board.columns, activeFilter],
  )

  function onDrop(event: DragEvent<HTMLElement>, to: ColumnId, beforeId?: string) {
    event.preventDefault()
    const raw = event.dataTransfer.getData('text/plain')
    setOverColumn(null)
    setDraggingId(null)
    if (!raw) return
    const separatorIdx = raw.indexOf('::')
    if (separatorIdx === -1) return
    const from = raw.slice(0, separatorIdx)
    const cardId = raw.slice(separatorIdx + 2)
    if (!cardId || !board.columns.some((c) => c.id === from)) return
    onMoveTask(from, to, cardId, beforeId)
  }

  return (
    <div ref={menuContainerRef} className="mx-auto max-w-[1480px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Header + Stats Cards */}
      <div className="animate-fade-up mb-6 flex flex-col gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200/80 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700 shadow-sm">
              <Layers className="h-3 w-3 text-brand-500" aria-hidden="true" />
              Kanban Board
            </span>
            <h1 className="mt-2.5 font-display text-3xl font-bold tracking-tight text-brand-950 sm:text-[2.15rem]">
              Workspace board
            </h1>
            <p className="mt-1 max-w-xl text-sm leading-6 text-muted">
              Drag cards across columns, click any task to edit full details, or create custom workflow stages.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenCreateColumn}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-brand-200 bg-white px-3.5 text-xs font-bold text-brand-700 shadow-sm transition hover:border-brand-300 hover:bg-brand-50"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              Add Column
            </button>
            <button
              type="button"
              onClick={() => onOpenCreateTask(activeFilter !== 'all' ? activeFilter : undefined)}
              className="btn-gradient inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-bold text-white shadow-glow-sm"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              New Task
            </button>
          </div>
        </div>

        {/* 4 Dashboard Statistics Cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <button
            type="button"
            onClick={clearAllFilters}
            className="glass-card flex items-center gap-3.5 rounded-2xl border border-brand-200/70 p-4 text-left shadow-soft transition hover:-translate-y-0.5 hover:border-brand-300"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 leading-tight">
              <p className="font-display text-2xl font-bold text-brand-950">{stats.total}</p>
              <p className="text-xs font-semibold text-muted">Total tasks</p>
            </div>
          </button>

          <div className="glass-card flex items-center gap-3.5 rounded-2xl border border-emerald-100 p-4 shadow-soft">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 leading-tight">
              <p className="font-display text-2xl font-bold text-emerald-700">{stats.completed}</p>
              <p className="text-xs font-semibold text-muted">
                Completed · {stats.completionRate}%
              </p>
            </div>
          </div>

          <div className="glass-card flex items-center gap-3.5 rounded-2xl border border-purple-100 p-4 shadow-soft">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-brand-700">
              <Clock3 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 leading-tight">
              <p className="font-display text-2xl font-bold text-brand-900">{stats.pending}</p>
              <p className="text-xs font-semibold text-muted">Pending tasks</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDueFilter((curr) => (curr === 'overdue' ? 'all' : 'overdue'))}
            className={`glass-card flex items-center gap-3.5 rounded-2xl border p-4 text-left shadow-soft transition hover:-translate-y-0.5 ${
              dueFilter === 'overdue'
                ? 'border-danger/60 ring-2 ring-danger/20'
                : 'border-rose-100 hover:border-danger/40'
            }`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-danger-soft text-danger">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 leading-tight">
              <p className={`font-display text-2xl font-bold ${stats.overdue > 0 ? 'text-danger' : 'text-brand-950'}`}>
                {stats.overdue}
              </p>
              <p className="text-xs font-semibold text-muted">
                Overdue {dueFilter === 'overdue' ? '(filtered)' : ''}
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Filter, Column Pills & Sort Toolbar */}
      <div className="mb-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Column Filter Pills */}
          <div className="custom-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-brand-100 bg-white/85 p-1.5 shadow-sm backdrop-blur-sm">
            <button
              type="button"
              onClick={() => onSelectFilter('all')}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                activeFilter === 'all'
                  ? 'bg-gradient-to-r from-brand-600 to-purple-600 text-white shadow-glow-sm'
                  : 'text-muted hover:bg-brand-50 hover:text-brand-800'
              }`}
            >
              All
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  activeFilter === 'all' ? 'bg-white/25 text-white' : 'bg-brand-100/80 text-brand-700'
                }`}
              >
                {stats.total}
              </span>
            </button>
            {board.columns.map((col) => {
              const active = activeFilter === col.id
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => onSelectFilter(col.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-r from-brand-600 to-purple-600 text-white shadow-glow-sm'
                      : 'text-muted hover:bg-brand-50 hover:text-brand-800'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-white' : COLUMN_THEMES[col.color].dot}`}
                  />
                  {col.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-white/25 text-white' : 'bg-brand-100/80 text-brand-700'
                    }`}
                  >
                    {col.cards.length}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Right Controls: Filter Toggle & Sort */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen((curr) => !curr)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                filtersOpen || priorityFilter !== 'all' || dueFilter !== 'all' || labelFilter !== 'all'
                  ? 'border-brand-300 bg-brand-100/80 text-brand-800'
                  : 'border-line bg-white text-muted hover:border-brand-300 hover:text-brand-800'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
            </button>

            <div className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-brand-500" />
              <select
                aria-label="Sort tasks"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as BoardSort)}
                className="h-9 appearance-none rounded-xl border border-line bg-white pl-8 pr-7 text-xs font-semibold text-brand-900 outline-none transition hover:border-brand-300 focus:border-brand-500"
              >
                <option value="manual">Manual order</option>
                <option value="priority">Priority (High → Low)</option>
                <option value="deadline">Deadline (Soonest)</option>
                <option value="newest">Newest first</option>
                <option value="title">Title (A → Z)</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-muted" />
            </div>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-brand-200 bg-brand-50 px-3 text-xs font-bold text-brand-700 transition hover:bg-brand-100"
              >
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            ) : null}
          </div>
        </div>

        {/* Expandable Filter Row */}
        {filtersOpen ? (
          <div className="animate-fade-in flex flex-wrap items-center gap-3 rounded-2xl border border-brand-200/75 bg-white/90 p-3.5 shadow-soft backdrop-blur">
            <label className="flex items-center gap-2 text-xs font-semibold text-muted">
              Priority
              <select
                value={priorityFilter}
                onChange={(event) => setPriorityFilter(event.target.value as 'all' | TaskPriority)}
                className="h-8 rounded-lg border border-line bg-brand-50/60 px-2.5 text-xs font-semibold text-brand-900 outline-none focus:border-brand-500"
              >
                <option value="all">All</option>
                {[...PRIORITY_ORDER].reverse().map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_META[p].label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold text-muted">
              Deadline
              <select
                value={dueFilter}
                onChange={(event) => setDueFilter(event.target.value as DueFilter)}
                className="h-8 rounded-lg border border-line bg-brand-50/60 px-2.5 text-xs font-semibold text-brand-900 outline-none focus:border-brand-500"
              >
                <option value="all">Any</option>
                <option value="overdue">Overdue</option>
                <option value="soon">Due within 3 days</option>
                <option value="scheduled">Has deadline</option>
              </select>
            </label>

            <label className="flex items-center gap-2 text-xs font-semibold text-muted">
              Label
              <select
                value={labelFilter}
                onChange={(event) => setLabelFilter(event.target.value)}
                className="h-8 rounded-lg border border-line bg-brand-50/60 px-2.5 text-xs font-semibold text-brand-900 outline-none focus:border-brand-500"
              >
                <option value="all">All labels</option>
                {allLabels.map((lbl) => (
                  <option key={lbl} value={lbl}>
                    {lbl}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : null}
      </div>

      {/* Columns Container — responsive grid for 1-3 cols, smooth horizontal scroll when 4+ */}
      <div
        className={`custom-scrollbar pb-8 ${
          visibleColumns.length === 1
            ? 'grid max-w-xl grid-cols-1 gap-5'
            : visibleColumns.length <= 3
              ? 'grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3'
              : 'flex items-start gap-5 overflow-x-auto'
        }`}
      >
        {visibleColumns.map((column) => {
          const theme = COLUMN_THEMES[column.color]
          const filteredCards = filterAndSortCards(column)
          const isOver = overColumn === column.id
          const draft = drafts[column.id] ?? ''
          const menuOpen = openColMenu === column.id
          const widthClass = visibleColumns.length > 3 ? 'w-[min(100%,21.5rem)] shrink-0' : ''

          return (
            <section
              key={column.id}
              className={`relative flex flex-col overflow-hidden rounded-[24px] border transition-all duration-200 ${widthClass} ${
                isOver
                  ? 'border-brand-400 bg-brand-100/70 shadow-card ring-4 ring-brand-500/15'
                  : 'border-brand-200/70 bg-white/75 shadow-soft backdrop-blur-sm'
              }`}
              onDragOver={(event) => {
                event.preventDefault()
                setOverColumn(column.id)
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                  setOverColumn((current) => (current === column.id ? null : current))
                }
              }}
              onDrop={(event) => onDrop(event, column.id)}
            >
              {/* Accent top strip */}
              <div className={`h-1.5 w-full bg-gradient-to-r ${theme.topBar}`} aria-hidden="true" />

              <div className="flex flex-1 flex-col p-4">
                {/* Column Header */}
                <header className="flex items-start justify-between gap-2 px-0.5">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${theme.dot}`} aria-hidden="true" />
                      <h2 className="truncate text-sm font-bold text-brand-950">{column.label}</h2>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${theme.badge}`}>
                        {hasActiveFilters
                          ? `${filteredCards.length}/${column.cards.length}`
                          : column.cards.length}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate pl-4 text-[11px] font-medium text-muted">
                      {column.hint}
                    </p>
                  </div>

                  {/* Column Actions Menu */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setOpenColMenu(menuOpen ? null : column.id)}
                      className="rounded-lg p-1.5 text-muted transition hover:bg-brand-100 hover:text-brand-700"
                      aria-label={`Column actions for ${column.label}`}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>

                    {menuOpen ? (
                      <div className="animate-scale-in absolute right-0 top-8 z-30 w-44 origin-top-right rounded-xl border border-brand-200/80 bg-white p-1.5 shadow-card">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenColMenu(null)
                            onOpenCreateTask(column.id)
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-brand-950 transition hover:bg-brand-50"
                        >
                          <Plus className="h-3.5 w-3.5 text-brand-600" />
                          Add task here
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOpenColMenu(null)
                            onOpenRenameColumn(column)
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-brand-950 transition hover:bg-brand-50"
                        >
                          <Pencil className="h-3.5 w-3.5 text-brand-600" />
                          Rename column
                        </button>
                        <button
                          type="button"
                          disabled={board.columns.length <= 1}
                          onClick={() => {
                            setOpenColMenu(null)
                            onOpenDeleteColumn(column)
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-danger transition hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete column
                        </button>
                      </div>
                    ) : null}
                  </div>
                </header>

                {/* Inline Quick Add */}
                <form
                  className="mt-4 flex gap-2"
                  onSubmit={(event) => {
                    event.preventDefault()
                    const cleaned = draft.trim()
                    if (!cleaned) return
                    onQuickAddTask(column.id, cleaned)
                    setDrafts((current) => ({ ...current, [column.id]: '' }))
                  }}
                >
                  <label className="sr-only" htmlFor={`quick-add-${column.id}`}>
                    Add a task to {column.label}
                  </label>
                  <input
                    id={`quick-add-${column.id}`}
                    value={draft}
                    onChange={(event) =>
                      setDrafts((current) => ({ ...current, [column.id]: event.target.value }))
                    }
                    placeholder={`Quick add to ${column.label.toLowerCase()}…`}
                    maxLength={140}
                    className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-brand-50/55 px-3 text-xs font-medium text-ink outline-none transition placeholder:text-muted/65 hover:border-brand-300 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-500/15"
                  />
                  <button
                    type="submit"
                    className="btn-gradient inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-glow-sm"
                    aria-label={`Add task to ${column.label}`}
                  >
                    <Plus className="h-4 w-4 stroke-[2.5]" />
                  </button>
                </form>

                {/* Cards List */}
                <ul className="custom-scrollbar mt-4 flex-1 space-y-3 overflow-y-auto pr-0.5">
                  {filteredCards.length === 0 ? (
                    <li className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-200 bg-brand-50/40 px-4 py-8 text-center">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-brand-400 shadow-sm ring-1 ring-brand-100">
                        {hasActiveFilters ? (
                          <SearchX className="h-5 w-5" aria-hidden="true" />
                        ) : (
                          <Inbox className="h-5 w-5" aria-hidden="true" />
                        )}
                      </span>
                      <p className="mt-3 text-xs font-bold text-brand-950">
                        {hasActiveFilters ? 'No matching tasks' : `No tasks in ${column.label}`}
                      </p>
                      <p className="mt-1 text-[11px] text-muted">
                        {hasActiveFilters
                          ? 'Adjust your filters or search query.'
                          : 'Drag a card here or create a new task.'}
                      </p>
                      {!hasActiveFilters ? (
                        <button
                          type="button"
                          onClick={() => onOpenCreateTask(column.id)}
                          className="mt-3 inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-brand-700 shadow-sm ring-1 ring-brand-200/80 transition hover:bg-brand-100"
                        >
                          <Plus className="h-3 w-3" />
                          Create task
                        </button>
                      ) : null}
                    </li>
                  ) : (
                    filteredCards.map((card) => {
                      const pMeta = PRIORITY_META[card.priority]
                      const deadlineState = getDeadlineState(card.deadline, Boolean(column.isCompleted))
                      const isDragging = draggingId === card.id

                      return (
                        <li
                          key={card.id}
                          draggable
                          onDragStart={(event) => {
                            event.dataTransfer.setData('text/plain', `${column.id}::${card.id}`)
                            event.dataTransfer.effectAllowed = 'move'
                            setDraggingId(card.id)
                          }}
                          onDragEnd={() => {
                            setDraggingId(null)
                            setOverColumn(null)
                          }}
                          onDragOver={(event) => event.preventDefault()}
                          onDrop={(event) => {
                            event.stopPropagation()
                            onDrop(event, column.id, card.id)
                          }}
                          className={`group rounded-2xl border bg-white p-4 transition-all duration-200 cursor-grab active:cursor-grabbing ${
                            isDragging
                              ? 'scale-[0.98] border-brand-400 opacity-50 shadow-none ring-2 ring-brand-300'
                              : deadlineState === 'overdue'
                                ? 'border-rose-200/90 shadow-task hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-task-hover'
                                : 'border-line/90 shadow-task hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-task-hover'
                          }`}
                        >
                          {/* Top Row: Priority pill & Actions */}
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${pMeta.pill}`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${pMeta.dot}`} />
                              {pMeta.label}
                            </span>

                            <div className="flex items-center gap-0.5">
                              <span
                                className="rounded-md p-1 text-brand-200 transition group-hover:text-brand-400"
                                aria-hidden="true"
                              >
                                <GripVertical className="h-3.5 w-3.5" />
                              </span>
                              <button
                                type="button"
                                onClick={() => onDuplicateTask(column.id, card.id)}
                                className="rounded-lg p-1.5 text-muted transition hover:bg-brand-100 hover:text-brand-700"
                                aria-label={`Duplicate ${card.title}`}
                                title="Duplicate task"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onOpenEditTask(column.id, card)}
                                className="rounded-lg p-1.5 text-muted transition hover:bg-brand-100 hover:text-brand-700"
                                aria-label={`Edit ${card.title}`}
                                title="Edit task details"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteTask(column.id, card.id)}
                                className="rounded-lg p-1.5 text-muted transition hover:bg-danger-soft hover:text-danger"
                                aria-label={`Delete ${card.title}`}
                                title="Delete task"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Clickable Title & Description -> opens Task Detail modal */}
                          <button
                            type="button"
                            onClick={() => onOpenEditTask(column.id, card)}
                            className="mt-2.5 block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 rounded-lg"
                          >
                            <h3 className="text-[14px] font-bold leading-5 text-brand-950 break-words transition group-hover:text-brand-700">
                              {card.title}
                            </h3>
                            {card.details ? (
                              <p className="mt-1.5 text-xs leading-5 text-muted break-words line-clamp-2">
                                {card.details}
                              </p>
                            ) : null}
                          </button>

                          {/* Labels */}
                          {card.labels.length > 0 ? (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {card.labels.map((label) => (
                                <span
                                  key={label}
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${getLabelClass(label)}`}
                                >
                                  {label}
                                </span>
                              ))}
                            </div>
                          ) : null}

                          {/* Footer: Deadline, Assignee, Move Select */}
                          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-brand-50 pt-3">
                            <div className="flex items-center gap-2">
                              {card.deadline ? (
                                <span
                                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold ${
                                    deadlineState === 'overdue'
                                      ? 'bg-danger-soft text-danger'
                                      : deadlineState === 'today'
                                        ? 'bg-amber-50 text-amber-700'
                                        : deadlineState === 'completed'
                                          ? 'bg-success-soft text-success'
                                          : 'bg-brand-50 text-brand-700'
                                  }`}
                                >
                                  <Calendar className="h-3 w-3" />
                                  {deadlineState === 'overdue'
                                    ? `Overdue · ${formatShortDate(card.deadline)}`
                                    : deadlineState === 'today'
                                      ? 'Today'
                                      : formatShortDate(card.deadline)}
                                </span>
                              ) : null}

                              {card.assignee ? (
                                <span
                                  title={`Assigned to ${card.assignee}`}
                                  className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-[9px] font-bold text-white ring-2 ring-brand-100"
                                >
                                  {getAssigneeInitials(card.assignee)}
                                </span>
                              ) : null}
                            </div>

                            {/* Accessible column move dropdown */}
                            <div className="relative ml-auto">
                              <select
                                aria-label={`Move ${card.title}`}
                                value={column.id}
                                onChange={(event) => onMoveTask(column.id, event.target.value, card.id)}
                                className="h-7 appearance-none rounded-lg border border-line bg-brand-50/70 pl-2 pr-6 text-[11px] font-semibold text-brand-900 outline-none transition hover:border-brand-300 focus:border-brand-500 focus:bg-white"
                              >
                                {board.columns.map((opt) => (
                                  <option key={opt.id} value={opt.id}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 text-brand-500" />
                            </div>
                          </div>
                        </li>
                      )
                    })
                  )}
                </ul>
              </div>
            </section>
          )
        })}

        {/* Add Custom Column ghost button (shown when horizontal scrolling 4+ columns) */}
        {activeFilter === 'all' && visibleColumns.length > 3 ? (
          <button
            type="button"
            onClick={onOpenCreateColumn}
            className="flex h-36 w-[min(100%,18rem)] shrink-0 flex-col items-center justify-center gap-2 rounded-[24px] border-2 border-dashed border-brand-200 bg-white/50 text-sm font-bold text-brand-700 transition hover:border-brand-400 hover:bg-brand-50/80"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-100 text-brand-600">
              <Plus className="h-5 w-5" />
            </span>
            Add custom column
          </button>
        ) : null}
      </div>
    </div>
  )
}
