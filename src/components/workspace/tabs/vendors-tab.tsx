'use client'

// ============================================================
// VOW & VISION — Workspace · Vendors tab
// ============================================================

import {
  Brush,
  Camera,
  CarFront,
  Flower2,
  Music,
  Sparkles,
  Speaker,
  UtensilsCrossed,
  Video,
  type LucideIcon,
} from 'lucide-react'
import { useStore } from '@/lib/store'
import { fmtMoney } from '@/lib/i18n'
import { ASSIGNMENT_STATUS_LABELS, VENDOR_CATEGORY_LABELS } from '@/lib/constants'
import { EmptyState, StatusBadge } from '@/components/brand/lux'
import type { TabProps } from '../types'
import { constLabel, constTone, LOCAL, pickLabel } from '../labels'

const VENDOR_ICONS: Record<string, LucideIcon> = {
  Camera,
  Video,
  UtensilsCrossed,
  Flower2,
  Sparkles,
  Brush,
  Music,
  Speaker,
  CarFront,
}

export function VendorsTab({ data }: TabProps) {
  const lang = useStore((s) => s.lang)
  const vendors = data.vendors

  if (vendors.length === 0) {
    return (
      <EmptyState
        title={pickLabel(LOCAL.emptyVendors, lang)}
        body={pickLabel(LOCAL.emptyVendorsBody, lang)}
      />
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {vendors.map((v) => {
        const catMeta = VENDOR_CATEGORY_LABELS[v.vendorCategory]
        const Icon = (catMeta?.icon && VENDOR_ICONS[catMeta.icon]) || Sparkles
        return (
          <article key={v.id} className="border border-border bg-card p-5 transition-colors hover:border-gold/50">
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-10 w-10 items-center justify-center border border-gold/40 text-gold-deep dark:text-gold-bright">
                <Icon className="h-4.5 w-4.5" />
              </span>
              <StatusBadge
                label={constLabel(ASSIGNMENT_STATUS_LABELS, v.status, lang)}
                tone={constTone(ASSIGNMENT_STATUS_LABELS, v.status)}
              />
            </div>
            <h3 className="mt-4 font-display text-xl font-medium text-foreground">{v.vendorName}</h3>
            <p className="mt-1 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-gold-deep dark:text-gold-bright">
              {constLabel(VENDOR_CATEGORY_LABELS, v.vendorCategory, lang)}
            </p>
            {v.role ? (
              <p className="mt-3 text-sm font-light text-muted-foreground">
                <span className="text-[0.7rem] uppercase tracking-[0.1em]">{pickLabel(LOCAL.role, lang)}: </span>
                {v.role}
              </p>
            ) : null}
            {v.cost != null ? (
              <p className="mt-3 border-t border-border pt-3 text-sm text-foreground">
                <span className="text-[0.7rem] uppercase tracking-[0.1em] text-muted-foreground">
                  {pickLabel(LOCAL.cost, lang)}:{' '}
                </span>
                <span className="font-medium">{fmtMoney(v.cost, lang)}</span>
              </p>
            ) : null}
          </article>
        )
      })}
    </div>
  )
}
