'use client'

// ============================================================
// VOW & VISION — Workspace · Budget tab
// Hand-rolled SVG donut (no chart libs) + items + payments.
// ============================================================

import { useMemo } from 'react'
import { Wallet } from 'lucide-react'
import { useStore, useT } from '@/lib/store'
import { fmtDate, fmtMoney } from '@/lib/i18n'
import {
  BUDGET_CATEGORIES,
  BUDGET_CATEGORY_LABELS,
  BUDGET_ITEM_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from '@/lib/constants'
import { EmptyState, StatBlock, StatusBadge } from '@/components/brand/lux'
import type { TabProps } from '../types'
import { constLabel, constTone } from '../labels'

// Gold / rose / sand / charcoal family — no blue, indigo or purple.
const DONUT_COLORS = [
  'var(--gold)',
  'var(--rose-deep)',
  'var(--gold-bright)',
  'var(--sand)',
  'var(--charcoal)',
  'var(--rose)',
  'var(--gold-soft)',
  'var(--ink)',
]

interface Slice {
  label: string
  amount: number
  color: string
}

function DonutChart({ slices, total, centerLabel, lang }: { slices: Slice[]; total: number; centerLabel: string; lang: string }) {
  const R = 70
  const C = 2 * Math.PI * R
  const segments = useMemo(
    () =>
      slices.map((s, i) => {
        const frac = total > 0 ? s.amount / total : 0
        const len = Math.max(frac * C - 2, 0)
        // Accumulated offset of all preceding slices (no mutable closures).
        const offset =
          slices
            .slice(0, i)
            .reduce((sum, prev) => sum + (total > 0 ? prev.amount / total : 0) * C, 0) + 1
        return { ...s, dasharray: `${len} ${C - len}`, dashoffset: -offset }
      }),
    [slices, total, C]
  )

  return (
    <div className="relative h-56 w-56 shrink-0">
      <svg viewBox="0 0 200 200" className="h-full w-full" role="img" aria-label={centerLabel}>
        <circle cx="100" cy="100" r={R} fill="none" stroke="var(--secondary)" strokeWidth="26" />
        <g transform="rotate(-90 100 100)">
          {segments.map((seg, i) => (
            <circle
              key={i}
              cx="100"
              cy="100"
              r={R}
              fill="none"
              stroke={seg.color}
              strokeWidth="26"
              strokeDasharray={seg.dasharray}
              strokeDashoffset={seg.dashoffset}
            />
          ))}
        </g>
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="kicker text-muted-foreground">{centerLabel}</span>
        <span className="mt-1 font-display text-2xl font-medium text-foreground">
          {fmtMoney(total, lang as 'en' | 'bn')}
        </span>
      </div>
    </div>
  )
}

export function BudgetTab({ data }: TabProps) {
  const t = useT()
  const lang = useStore((s) => s.lang)
  const budget = data.budget

  if (!budget) {
    return (
      <EmptyState
        icon={<Wallet className="h-8 w-8" />}
        title={t('ws.budget')}
        body={t('ws.budgetNote')}
      />
    )
  }

  const estimatedTotal = budget.estimatedTotal ?? budget.items.reduce((s, i) => s + (i.estimatedAmount || 0), 0)

  const byCategory = BUDGET_CATEGORIES.map((cat) => ({
    label: constLabel(BUDGET_CATEGORY_LABELS, cat, lang),
    amount: budget.items
      .filter((i) => i.category === cat)
      .reduce((s, i) => s + (i.estimatedAmount || 0), 0),
  }))
    .concat(
      // Categories outside the canonical list (defensive)
      Array.from(new Set(budget.items.map((i) => i.category)))
        .filter((c) => !(BUDGET_CATEGORIES as readonly string[]).includes(c))
        .map((c) => ({
          label: c,
          amount: budget.items.filter((i) => i.category === c).reduce((s, i) => s + (i.estimatedAmount || 0), 0),
        }))
    )
    .filter((s) => s.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .map((s, i) => ({ ...s, color: DONUT_COLORS[i % DONUT_COLORS.length] }))

  const paidTotal = budget.payments.reduce((s, p) => s + (p.amount || 0), 0)
  const remaining = Math.max(estimatedTotal - paidTotal, 0)

  return (
    <div className="flex flex-col gap-8">
      {/* ---------- Summary ---------- */}
      <section className="grid grid-cols-2 gap-px border border-border bg-border lg:grid-cols-3">
        <div className="bg-card p-5 text-center">
          <StatBlock value={fmtMoney(estimatedTotal, lang)} label={t('ws.estimated')} />
        </div>
        <div className="bg-card p-5 text-center">
          <StatBlock value={fmtMoney(paidTotal, lang)} label={t('ws.paid')} />
        </div>
        <div className="bg-card p-5 text-center">
          <StatBlock value={fmtMoney(remaining, lang)} label={t('ws.remaining')} />
        </div>
      </section>

      {/* ---------- Donut + legend ---------- */}
      <section className="flex flex-col items-start gap-8 border border-border bg-card p-6 md:flex-row md:items-center">
        {byCategory.length > 0 ? (
          <>
            <DonutChart slices={byCategory} total={estimatedTotal} centerLabel={t('ws.estimated')} lang={lang} />
            <ul className="grid w-full gap-x-8 gap-y-2 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              {byCategory.map((s) => (
                <li key={s.label} className="flex items-center gap-3 text-sm">
                  <span className="h-3 w-3 shrink-0 border border-black/10" style={{ backgroundColor: s.color }} aria-hidden />
                  <span className="min-w-0 flex-1 truncate font-light text-foreground">{s.label}</span>
                  <span className="whitespace-nowrap font-medium text-foreground">{fmtMoney(s.amount, lang)}</span>
                  <span className="w-12 text-right text-xs font-light text-muted-foreground">
                    {estimatedTotal > 0 ? `${Math.round((s.amount / estimatedTotal) * 100)}%` : '—'}
                  </span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm font-light text-muted-foreground">{t('ws.budgetNote')}</p>
        )}
      </section>

      {/* ---------- Items table ---------- */}
      <section className="border border-border bg-card">
        <div className="border-b border-border px-5 py-4">
          <p className="kicker text-gold-deep dark:text-gold-bright">{t('ws.budget')}</p>
        </div>
        <div className="max-h-96 overflow-y-auto lux-scroll">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-card">
              <tr className="border-b border-border text-left text-[0.68rem] uppercase lux-tracking text-muted-foreground">
                <th className="px-5 py-3 font-medium">{t('common.category')}</th>
                <th className="px-5 py-3 font-medium">{t('common.name')}</th>
                <th className="px-5 py-3 text-right font-medium">{t('ws.estimated')}</th>
                <th className="px-5 py-3 text-right font-medium">{t('ws.actual')}</th>
                <th className="px-5 py-3 font-medium">{t('common.status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {budget.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-3 font-light text-muted-foreground">
                    {constLabel(BUDGET_CATEGORY_LABELS, item.category, lang)}
                  </td>
                  <td className="px-5 py-3 font-medium text-foreground">{item.description || '—'}</td>
                  <td className="px-5 py-3 text-right font-light">{fmtMoney(item.estimatedAmount, lang)}</td>
                  <td className="px-5 py-3 text-right font-light">
                    {item.actualAmount != null ? fmtMoney(item.actualAmount, lang) : '—'}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge
                      label={constLabel(BUDGET_ITEM_STATUS_LABELS, item.status, lang)}
                      tone={constTone(BUDGET_ITEM_STATUS_LABELS, item.status)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- Payments ---------- */}
      {budget.payments.length > 0 ? (
        <section className="border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <p className="kicker text-gold-deep dark:text-gold-bright">{t('ws.paid')}</p>
          </div>
          <ul className="max-h-96 divide-y divide-border overflow-y-auto lux-scroll">
            {budget.payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-3.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {constLabel(PAYMENT_METHOD_LABELS, p.method, lang)} — {fmtMoney(p.amount, lang)}
                  </p>
                  <p className="mt-0.5 text-xs font-light text-muted-foreground">
                    {p.reference ? `${p.reference} · ` : ''}
                    {fmtDate(p.paidAt, lang, true)}
                    {p.note ? ` · ${p.note}` : ''}
                  </p>
                </div>
                <StatusBadge
                  label={constLabel(BUDGET_ITEM_STATUS_LABELS, 'PAID', lang)}
                  tone={constTone(BUDGET_ITEM_STATUS_LABELS, 'PAID')}
                />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="text-xs font-light italic text-muted-foreground">{t('ws.budgetNote')}</p>
    </div>
  )
}
