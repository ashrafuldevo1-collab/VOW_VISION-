'use client'

// ============================================================
// VOW & VISION — Workspace · Timeline tab (day-of schedule)
// ============================================================

import { useStore } from '@/lib/store'
import { EmptyState, Ornament } from '@/components/brand/lux'
import type { TabProps } from '../types'
import { LOCAL, pickLabel } from '../labels'

export function TimelineTab({ data }: TabProps) {
  const lang = useStore((s) => s.lang)
  const timelines = [...data.timelines].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

  if (timelines.length === 0) {
    return <EmptyState title={pickLabel(LOCAL.emptyTimeline, lang)} body={pickLabel(LOCAL.emptyTimelineBody, lang)} />
  }

  return (
    <div className="flex flex-col gap-10">
      <Ornament className="justify-start" />
      <div className="max-h-[38rem] overflow-y-auto lux-scroll pr-1">
        <ol className="relative ml-3 border-l border-gold/40 pl-8">
          {timelines.map((item) => (
            <li key={item.id} className="relative pb-10 last:pb-0">
              <span
                className="absolute top-1.5 -left-8 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border border-gold bg-gold-soft dark:bg-charcoal"
                aria-hidden
              />
              <span className="inline-block border border-gold/40 bg-gold-soft px-3 py-1 font-display text-lg font-medium text-gold-deep dark:bg-gold/10 dark:text-gold-bright">
                {item.time}
              </span>
              <h3 className="mt-3 font-display text-2xl font-medium text-foreground">
                {lang === 'bn' ? item.titleBn || item.title : item.title || item.titleBn}
              </h3>
              {item.description ? (
                <p className="mt-2 max-w-2xl text-sm font-light leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
