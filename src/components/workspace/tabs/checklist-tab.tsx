'use client'

// ============================================================
// VOW & VISION — Workspace · Checklist tab
// Client may only cycle task status (optimistic updates).
// ============================================================

import { useState } from 'react'
import { toast } from 'sonner'
import { CalendarDays, Check, User } from 'lucide-react'
import { useStore, useT } from '@/lib/store'
import { api } from '@/lib/client-api'
import { fmtDate } from '@/lib/i18n'
import { TASK_CATEGORIES, TASK_STATUS_LABELS } from '@/lib/constants'
import { Progress } from '@/components/ui/progress'
import { EmptyState } from '@/components/brand/lux'
import { cn } from '@/lib/utils'
import type { TabProps, TaskItem } from '../types'
import { constLabel, enumLabel, LOCAL, pickLabel } from '../labels'

function nextStatus(status: string): string {
  if (status === 'PENDING') return 'IN_PROGRESS'
  if (status === 'IN_PROGRESS') return 'COMPLETED'
  return 'PENDING'
}

export function ChecklistTab({ data, updateCache }: TabProps) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const [busyId, setBusyId] = useState<string | null>(null)
  const tasks = data.tasks

  const done = tasks.filter((x) => x.status === 'COMPLETED').length
  const total = tasks.length
  const pct = total > 0 ? Math.round((done / total) * 100) : 0

  const toggleTask = async (task: TaskItem) => {
    if (busyId) return
    const next = nextStatus(task.status)
    setBusyId(task.id)
    updateCache((p) => ({
      ...p,
      tasks: p.tasks.map((x) => (x.id === task.id ? { ...x, status: next } : x)),
    }))
    try {
      await api(`/api/workspace/tasks/${task.id}`, { method: 'PATCH', body: { status: next } })
      toast.success(`${task.title} — ${constLabel(TASK_STATUS_LABELS, next, lang)}`)
    } catch {
      updateCache((p) => ({
        ...p,
        tasks: p.tasks.map((x) => (x.id === task.id ? { ...x, status: task.status } : x)),
      }))
      toast.error(t('common.error'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* ---------- Progress header ---------- */}
      <div className="border border-border bg-card p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="kicker text-gold-deep dark:text-gold-bright">{t('ws.progress')}</p>
            <p className="mt-2 font-display text-3xl font-medium text-foreground">
              {done} / {total}
            </p>
          </div>
          <p className="text-xs font-light italic text-muted-foreground">{pickLabel(LOCAL.onlyStatusEditable, lang)}</p>
        </div>
        <Progress value={pct} className="mt-4 h-1.5 rounded-none bg-secondary" aria-label={t('ws.progress')} />
      </div>

      {tasks.length === 0 ? (
        <EmptyState title={pickLabel(LOCAL.emptyTasks, lang)} body={pickLabel(LOCAL.emptyTasksBody, lang)} />
      ) : (
        <div className="max-h-96 space-y-8 overflow-y-auto lux-scroll pr-1">
          {TASK_CATEGORIES.map((category) => {
            const group = tasks.filter((x) => x.category === category)
            if (group.length === 0) return null
            return (
              <section key={category}>
                <div className="mb-3 flex items-center gap-3">
                  <span className="inline-flex items-center rounded-full border border-gold/40 bg-gold-soft px-3 py-0.5 text-[0.68rem] font-medium uppercase tracking-[0.12em] text-gold-deep dark:bg-gold/10 dark:text-gold-bright">
                    {enumLabel(category)}
                  </span>
                  <span className="hairline flex-1" />
                  <span className="text-xs font-light text-muted-foreground">
                    {group.filter((x) => x.status === 'COMPLETED').length}/{group.length}
                  </span>
                </div>
                <ul className="divide-y divide-border border border-border bg-card">
                  {group
                    .slice()
                    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                    .map((task) => {
                      const completed = task.status === 'COMPLETED'
                      const inProgress = task.status === 'IN_PROGRESS'
                      return (
                        <li key={task.id} className="flex items-start gap-4 px-4 py-3.5 md:px-5">
                          <button
                            type="button"
                            onClick={() => void toggleTask(task)}
                            disabled={busyId === task.id}
                            aria-label={`${task.title} — ${constLabel(TASK_STATUS_LABELS, task.status, lang)}`}
                            className={cn(
                              'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border transition-colors duration-300',
                              completed
                                ? 'border-gold bg-gold text-primary-foreground'
                                : inProgress
                                  ? 'border-gold text-gold'
                                  : 'border-border text-muted-foreground/40 hover:border-gold'
                            )}
                          >
                            {inProgress ? <span className="h-2 w-2 rounded-full bg-gold" /> : <Check className="h-3.5 w-3.5" />}
                          </button>
                          <div className="min-w-0 flex-1">
                            <p
                              className={cn(
                                'text-sm font-medium text-foreground',
                                completed && 'text-muted-foreground line-through decoration-gold/60'
                              )}
                            >
                              {task.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.72rem] font-light text-muted-foreground">
                              <span className="inline-flex items-center gap-1.5">
                                <CalendarDays className="h-3 w-3 text-gold/70" />
                                {task.dueDate ? fmtDate(task.dueDate, lang) : pickLabel(LOCAL.noDueDate, lang)}
                              </span>
                              {task.assignee ? (
                                <span className="inline-flex items-center gap-1.5">
                                  <User className="h-3 w-3 text-gold/70" />
                                  {task.assignee}
                                </span>
                              ) : null}
                            </div>
                          </div>
                          <span
                            className={cn(
                              'whitespace-nowrap text-[0.68rem] font-medium uppercase tracking-[0.1em]',
                              completed ? 'text-[#4a6b41] dark:text-[#a9c9a0]' : inProgress ? 'text-gold-deep dark:text-gold-bright' : 'text-muted-foreground'
                            )}
                          >
                            {constLabel(TASK_STATUS_LABELS, task.status, lang)}
                          </span>
                        </li>
                      )
                    })}
                </ul>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
