import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ActivityPanel } from '../components/kanban/ActivityPanel'
import { ColumnModal, DeleteColumnModal } from '../components/kanban/ColumnModal'
import { KanbanBoard } from '../components/kanban/KanbanBoard'
import { TaskModal, type TaskFormPayload } from '../components/kanban/TaskModal'
import { WorkspaceOverview } from '../components/kanban/WorkspaceOverview'
import { FormAlert } from '../components/auth/FormAlert'
import { AppHeader } from '../components/layout/AppHeader'
import { Sidebar, type BoardFilter } from '../components/layout/Sidebar'
import { useAuth } from '../context/AuthContext'
import { appendActivity, createActivity, loadBoard, saveBoard } from '../lib/boardStorage'
import { collectAllLabels, getBoardStats } from '../lib/kanbanMeta'
import { displayName } from '../lib/profile'
import type { BoardColumn, BoardData, ColumnColor, ColumnId, DashboardView, TaskCard } from '../types'

function moveCardInBoard(
  columns: BoardColumn[],
  from: ColumnId,
  to: ColumnId,
  cardId: string,
  beforeId?: string,
): { columns: BoardColumn[]; movedCard?: TaskCard; movedBetweenColumns: boolean } {
  const fromCol = columns.find((c) => c.id === from)
  const moving = fromCol?.cards.find((c) => c.id === cardId)
  if (!moving) return { columns, movedBetweenColumns: false }
  if (from === to && beforeId === cardId) return { columns, movedBetweenColumns: false }

  const stripped = columns.map((col) => ({
    ...col,
    cards: col.cards.filter((c) => c.id !== cardId),
  }))

  const updatedCard: TaskCard = { ...moving, updatedAt: new Date().toISOString() }

  const nextColumns = stripped.map((col) => {
    if (col.id !== to) return col
    const nextCards = [...col.cards]
    const index = beforeId ? nextCards.findIndex((c) => c.id === beforeId) : -1
    if (index >= 0) nextCards.splice(index, 0, updatedCard)
    else nextCards.push(updatedCard)
    return { ...col, cards: nextCards }
  })

  return {
    columns: nextColumns,
    movedCard: updatedCard,
    movedBetweenColumns: from !== to,
  }
}

export function BoardPage() {
  const { user, profile } = useAuth()
  const [board, setBoard] = useState<BoardData | null>(null)
  const [boardUserId, setBoardUserId] = useState<string | null>(null)
  const [boardLoading, setBoardLoading] = useState(true)
  const [boardLoadError, setBoardLoadError] = useState<string | null>(null)
  const [boardSaveError, setBoardSaveError] = useState<string | null>(null)
  const [boardSaving, setBoardSaving] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [saveAttempt, setSaveAttempt] = useState(0)
  const saveQueue = useRef<Promise<void>>(Promise.resolve())
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeView, setActiveView] = useState<DashboardView>('board')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<BoardFilter>('all')

  // Task Modal state
  const [taskModal, setTaskModal] = useState<{
    mode: 'create' | 'edit'
    columnId: ColumnId
    card?: TaskCard
  } | null>(null)

  // Column Modal states
  const [columnModal, setColumnModal] = useState<{
    mode: 'create' | 'edit'
    column?: BoardColumn
  } | null>(null)
  const [deletingColumn, setDeletingColumn] = useState<BoardColumn | null>(null)

  const userId = user?.id

  useEffect(() => {
    if (!userId) {
      setBoard(null)
      setBoardUserId(null)
      setBoardLoading(false)
      setBoardSaving(false)
      return
    }

    let cancelled = false
    setBoard(null)
    setBoardUserId(null)
    setBoardLoading(true)
    setBoardSaving(false)
    setBoardLoadError(null)
    setBoardSaveError(null)

    void loadBoard(userId)
      .then((loadedBoard) => {
        if (cancelled) return
        setBoard(loadedBoard)
        setBoardUserId(userId)
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setBoardLoadError(
          error instanceof Error ? error.message : 'Unable to load your board from Supabase.',
        )
      })
      .finally(() => {
        if (!cancelled) setBoardLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [userId, loadAttempt])

  useEffect(() => {
    if (!userId || !board || boardUserId !== userId) return

    let cancelled = false
    const snapshot = board
    setBoardSaving(true)
    setBoardSaveError(null)

    const timeout = window.setTimeout(() => {
      saveQueue.current = saveQueue.current
        .catch(() => undefined)
        .then(() => saveBoard(userId, snapshot))
        .then(
          () => {
            if (!cancelled) setBoardSaving(false)
          },
          (error: unknown) => {
            if (!cancelled) {
              setBoardSaving(false)
              setBoardSaveError(
                error instanceof Error ? error.message : 'Unable to save your board to Supabase.',
              )
            }
          },
        )
    }, 350)

    return () => {
      cancelled = true
      window.clearTimeout(timeout)
    }
  }, [userId, board, boardUserId, saveAttempt])

  const stats = useMemo(
    () =>
      board
        ? getBoardStats(board)
        : {
            total: 0,
            completed: 0,
            pending: 0,
            overdue: 0,
            dueSoon: 0,
            completionRate: 0,
            priorityCounts: { urgent: 0, high: 0, medium: 0, low: 0 },
            unreadNotifications: 0,
          },
    [board],
  )

  const existingLabels = useMemo(() => (board ? collectAllLabels(board) : []), [board])

  const updateBoard = useCallback((updater: (current: BoardData) => BoardData) => {
    setBoard((current) => (current ? updater(current) : current))
  }, [])

  // --- Task Actions ---
  const handleQuickAddTask = useCallback(
    (columnId: ColumnId, title: string) => {
      updateBoard((current) => {
        const now = new Date().toISOString()
        const targetCol = current.columns.find((c) => c.id === columnId)
        const card: TaskCard = {
          id: crypto.randomUUID(),
          title: title.slice(0, 140),
          details: '',
          priority: 'medium',
          labels: [],
          createdAt: now,
          updatedAt: now,
        }
        return {
          ...current,
          columns: current.columns.map((col) =>
            col.id === columnId ? { ...col, cards: [card, ...col.cards] } : col,
          ),
          activities: appendActivity(
            current,
            createActivity(
              'task_created',
              `Created "${card.title}" in ${targetCol?.label ?? 'board'}`,
            ),
          ),
        }
      })
    },
    [updateBoard],
  )

  const handleSaveTaskModal = useCallback(
    (payload: TaskFormPayload) => {
      if (!taskModal) return
      const now = new Date().toISOString()

      if (taskModal.mode === 'create') {
        updateBoard((current) => {
          const targetCol = current.columns.find((c) => c.id === payload.columnId)
          const card: TaskCard = {
            id: crypto.randomUUID(),
            title: payload.title,
            details: payload.details,
            priority: payload.priority,
            deadline: payload.deadline,
            labels: payload.labels,
            assignee: payload.assignee,
            createdAt: now,
            updatedAt: now,
          }
          return {
            ...current,
            columns: current.columns.map((col) =>
              col.id === payload.columnId ? { ...col, cards: [card, ...col.cards] } : col,
            ),
            activities: appendActivity(
              current,
              createActivity(
                'task_created',
                `Created "${card.title}" in ${targetCol?.label ?? 'board'}`,
              ),
            ),
          }
        })
      } else if (taskModal.card) {
        const cardId = taskModal.card.id
        const fromColId = taskModal.columnId
        updateBoard((current) => {
          const withEdits = current.columns.map((col) => ({
            ...col,
            cards: col.cards.map((c) =>
              c.id === cardId
                ? {
                    ...c,
                    title: payload.title,
                    details: payload.details,
                    priority: payload.priority,
                    deadline: payload.deadline,
                    labels: payload.labels,
                    assignee: payload.assignee,
                    updatedAt: now,
                  }
                : c,
            ),
          }))

          const moved = moveCardInBoard(withEdits, fromColId, payload.columnId, cardId)
          const targetCol = current.columns.find((c) => c.id === payload.columnId)
          const msg = moved.movedBetweenColumns
            ? `Updated & moved "${payload.title}" to ${targetCol?.label ?? 'board'}`
            : `Updated "${payload.title}"`

          return {
            ...current,
            columns: moved.columns,
            activities: appendActivity(
              current,
              createActivity(moved.movedBetweenColumns ? 'task_moved' : 'task_updated', msg),
            ),
          }
        })
      }

      setTaskModal(null)
    },
    [taskModal, updateBoard],
  )

  const handleDuplicateTask = useCallback(
    (columnId: ColumnId, cardId: string) => {
      updateBoard((current) => {
        const col = current.columns.find((c) => c.id === columnId)
        const original = col?.cards.find((c) => c.id === cardId)
        if (!col || !original) return current
        const now = new Date().toISOString()
        const copy: TaskCard = {
          ...original,
          id: crypto.randomUUID(),
          title: `${original.title} (Copy)`.slice(0, 140),
          labels: [...original.labels],
          createdAt: now,
          updatedAt: now,
        }
        return {
          ...current,
          columns: current.columns.map((c) => {
            if (c.id !== columnId) return c
            const idx = c.cards.findIndex((item) => item.id === cardId)
            const nextCards = [...c.cards]
            nextCards.splice(idx + 1, 0, copy)
            return { ...c, cards: nextCards }
          }),
          activities: appendActivity(
            current,
            createActivity('task_duplicated', `Duplicated "${original.title}" in ${col.label}`),
          ),
        }
      })
    },
    [updateBoard],
  )

  const handleDeleteTask = useCallback(
    (columnId: ColumnId, cardId: string) => {
      updateBoard((current) => {
        const col = current.columns.find((c) => c.id === columnId)
        const card = col?.cards.find((c) => c.id === cardId)
        if (!card) return current
        return {
          ...current,
          columns: current.columns.map((c) =>
            c.id === columnId ? { ...c, cards: c.cards.filter((item) => item.id !== cardId) } : c,
          ),
          activities: appendActivity(
            current,
            createActivity('task_deleted', `Deleted "${card.title}" from ${col?.label ?? 'board'}`),
          ),
        }
      })
    },
    [updateBoard],
  )

  const handleMoveTask = useCallback(
    (from: ColumnId, to: ColumnId, cardId: string, beforeId?: string) => {
      updateBoard((current) => {
        const result = moveCardInBoard(current.columns, from, to, cardId, beforeId)
        if (!result.movedCard) return current
        const toCol = current.columns.find((c) => c.id === to)
        return {
          ...current,
          columns: result.columns,
          activities: result.movedBetweenColumns
            ? appendActivity(
                current,
                createActivity(
                  'task_moved',
                  `Moved "${result.movedCard.title}" to ${toCol?.label ?? 'another column'}`,
                ),
              )
            : current.activities,
        }
      })
    },
    [updateBoard],
  )

  // --- Column Actions ---
  const handleSaveColumnModal = useCallback(
    (payload: { label: string; hint: string; color: ColumnColor; isCompleted: boolean }) => {
      if (!columnModal) return
      if (columnModal.mode === 'create') {
        const newCol: BoardColumn = {
          id: `col-${crypto.randomUUID().slice(0, 8)}`,
          label: payload.label,
          hint: payload.hint,
          color: payload.color,
          isCompleted: payload.isCompleted,
          cards: [],
        }
        updateBoard((current) => ({
          ...current,
          columns: [...current.columns, newCol],
          activities: appendActivity(
            current,
            createActivity('column_created', `Added custom column "${newCol.label}"`),
          ),
        }))
        setActiveView('board')
      } else if (columnModal.column) {
        const colId = columnModal.column.id
        const oldLabel = columnModal.column.label
        updateBoard((current) => ({
          ...current,
          columns: current.columns.map((col) =>
            col.id === colId
              ? {
                  ...col,
                  label: payload.label,
                  hint: payload.hint,
                  color: payload.color,
                  isCompleted: payload.isCompleted,
                }
              : col,
          ),
          activities: appendActivity(
            current,
            createActivity(
              'column_renamed',
              oldLabel !== payload.label
                ? `Renamed column "${oldLabel}" to "${payload.label}"`
                : `Updated column "${payload.label}"`,
            ),
          ),
        }))
      }
      setColumnModal(null)
    },
    [columnModal, updateBoard],
  )

  const handleConfirmDeleteColumn = useCallback(
    (moveToColumnId: ColumnId | null) => {
      if (!deletingColumn) return
      const colId = deletingColumn.id
      const colLabel = deletingColumn.label
      const cardsToMove = deletingColumn.cards

      updateBoard((current) => {
        if (current.columns.length <= 1) return current
        const nextColumns = current.columns
          .filter((c) => c.id !== colId)
          .map((c) =>
            moveToColumnId && c.id === moveToColumnId
              ? { ...c, cards: [...c.cards, ...cardsToMove] }
              : c,
          )
        const targetLabel = nextColumns.find((c) => c.id === moveToColumnId)?.label
        return {
          ...current,
          columns: nextColumns,
          activities: appendActivity(
            current,
            createActivity(
              'column_deleted',
              moveToColumnId && cardsToMove.length > 0 && targetLabel
                ? `Deleted column "${colLabel}" and moved ${cardsToMove.length} tasks to ${targetLabel}`
                : `Deleted column "${colLabel}"`,
            ),
          ),
        }
      })

      if (activeFilter === colId) setActiveFilter('all')
      setDeletingColumn(null)
    },
    [deletingColumn, activeFilter, updateBoard],
  )

  // --- Notifications / Activity ---
  const handleMarkAllRead = useCallback(() => {
    updateBoard((current) => ({
      ...current,
      activities: current.activities.map((a) => ({ ...a, read: true })),
    }))
  }, [updateBoard])

  const handleClearActivities = useCallback(() => {
    updateBoard((current) => ({ ...current, activities: [] }))
  }, [updateBoard])

  const userName = displayName(user, profile)

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#FBF9FF] via-canvas to-[#F0E9FF]">
      {/* Atmospheric background matching Login & Sign Up screens */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-brand-200/40 blur-[100px]" />
        <div className="absolute bottom-0 left-1/4 h-[24rem] w-[24rem] rounded-full bg-purple-200/35 blur-[100px]" />
        <div className="bg-dots absolute inset-0 opacity-50" />
      </div>

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        activeView={activeView}
        onSelectView={setActiveView}
        columns={board?.columns ?? []}
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
        onAddColumn={() => setColumnModal({ mode: 'create' })}
        stats={{
          total: stats.total,
          completed: stats.completed,
          pending: stats.pending,
          overdue: stats.overdue,
          completionRate: stats.completionRate,
          unreadNotifications: stats.unreadNotifications,
        }}
      />

      <div className="relative min-h-screen lg:pl-[272px]">
        <AppHeader
          searchQuery={searchQuery}
          onSearchChange={(val) => {
            setSearchQuery(val)
            if (val && activeView !== 'board') setActiveView('board')
          }}
          onAddTask={() =>
            setTaskModal({
              mode: 'create',
              columnId:
                activeFilter !== 'all'
                  ? activeFilter
                  : board?.columns[0]?.id ?? 'todo',
            })
          }
          onOpenSidebar={() => setSidebarOpen(true)}
          activities={board?.activities ?? []}
          unreadCount={stats.unreadNotifications}
          onMarkAllRead={handleMarkAllRead}
          onOpenActivityView={() => setActiveView('activity')}
        />

        <main>
          {board ? (
            <div className="mx-auto max-w-[1400px] px-4 pt-4 sm:px-6 lg:px-8">
              {boardSaveError ? (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="flex-1">
                    <FormAlert tone="error" message={boardSaveError} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setSaveAttempt((attempt) => attempt + 1)}
                    className="h-10 shrink-0 rounded-xl border border-brand-200 bg-white px-4 text-xs font-bold text-brand-700 transition hover:bg-brand-50"
                  >
                    Retry sync
                  </button>
                </div>
              ) : (
                <p className="text-right text-xs font-medium text-muted" role="status">
                  {boardSaving ? 'Saving changes to Supabase…' : 'All changes saved to Supabase'}
                </p>
              )}
            </div>
          ) : null}
          {boardLoadError && !board ? (
            <div className="mx-auto max-w-xl px-4 py-10 sm:px-6">
              <FormAlert tone="error" message={boardLoadError} />
              <button
                type="button"
                onClick={() => setLoadAttempt((attempt) => attempt + 1)}
                className="btn-gradient mt-4 h-10 rounded-xl px-4 text-sm font-semibold text-white shadow-glow-sm"
              >
                Retry loading board
              </button>
            </div>
          ) : !board ? (
            <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
              {boardLoading ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-72 animate-pulse rounded-[24px] border border-brand-100 bg-white/70"
                    />
                  ))}
                </div>
              ) : null}
            </div>
          ) : activeView === 'overview' ? (
            <WorkspaceOverview
              board={board}
              userName={userName}
              onOpenBoard={(colFilter = 'all') => {
                setActiveFilter(colFilter)
                setActiveView('board')
              }}
              onOpenTask={(columnId, card) => setTaskModal({ mode: 'edit', columnId, card })}
              onOpenCreateTask={() =>
                setTaskModal({
                  mode: 'create',
                  columnId: board.columns[0]?.id ?? 'todo',
                })
              }
              onOpenActivity={() => setActiveView('activity')}
            />
          ) : activeView === 'activity' ? (
            <ActivityPanel
              activities={board.activities}
              unreadCount={stats.unreadNotifications}
              onMarkAllRead={handleMarkAllRead}
              onClear={handleClearActivities}
            />
          ) : (
            <KanbanBoard
              board={board}
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery('')}
              activeFilter={activeFilter}
              onSelectFilter={setActiveFilter}
              onQuickAddTask={handleQuickAddTask}
              onOpenCreateTask={(columnId) =>
                setTaskModal({
                  mode: 'create',
                  columnId: columnId ?? board.columns[0]?.id ?? 'todo',
                })
              }
              onOpenEditTask={(columnId, card) =>
                setTaskModal({ mode: 'edit', columnId, card })
              }
              onDuplicateTask={handleDuplicateTask}
              onDeleteTask={handleDeleteTask}
              onMoveTask={handleMoveTask}
              onOpenCreateColumn={() => setColumnModal({ mode: 'create' })}
              onOpenRenameColumn={(column) => setColumnModal({ mode: 'edit', column })}
              onOpenDeleteColumn={(column) => setDeletingColumn(column)}
            />
          )}
        </main>
      </div>

      {/* Create / Edit Task Detail Modal */}
      {taskModal && board ? (
        <TaskModal
          mode={taskModal.mode}
          columns={board.columns}
          initialColumnId={taskModal.columnId}
          initialCard={taskModal.card}
          existingLabels={existingLabels}
          onClose={() => setTaskModal(null)}
          onSave={handleSaveTaskModal}
          onDuplicate={
            taskModal.mode === 'edit' && taskModal.card
              ? () => {
                  handleDuplicateTask(taskModal.columnId, taskModal.card!.id)
                  setTaskModal(null)
                }
              : undefined
          }
          onDelete={
            taskModal.mode === 'edit' && taskModal.card
              ? () => {
                  handleDeleteTask(taskModal.columnId, taskModal.card!.id)
                  setTaskModal(null)
                }
              : undefined
          }
        />
      ) : null}

      {/* Create / Rename Column Modal */}
      {columnModal ? (
        <ColumnModal
          mode={columnModal.mode}
          initialColumn={columnModal.column}
          onClose={() => setColumnModal(null)}
          onSave={handleSaveColumnModal}
        />
      ) : null}

      {/* Delete Column Confirmation Modal */}
      {deletingColumn && board ? (
        <DeleteColumnModal
          column={deletingColumn}
          otherColumns={board.columns.filter((c) => c.id !== deletingColumn.id)}
          onClose={() => setDeletingColumn(null)}
          onConfirm={handleConfirmDeleteColumn}
        />
      ) : null}
    </div>
  )
}
