'use client'

// ============================================================
// VOW & VISION — Workspace · Documents tab
// ============================================================

import { Download, FileText, Lock } from 'lucide-react'
import { useStore } from '@/lib/store'
import { fmtDate } from '@/lib/i18n'
import { DOCUMENT_TYPE_LABELS } from '@/lib/constants'
import { EmptyState } from '@/components/brand/lux'
import type { TabProps } from '../types'
import { constLabel, LOCAL, pickLabel } from '../labels'

export function DocumentsTab({ data }: TabProps) {
  const lang = useStore((s) => s.lang)
  const documents = [...data.documents].sort(
    (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
  )

  if (documents.length === 0) {
    return (
      <EmptyState
        icon={<FileText className="h-8 w-8" />}
        title={pickLabel(LOCAL.emptyDocuments, lang)}
        body={pickLabel(LOCAL.emptyDocumentsBody, lang)}
      />
    )
  }

  return (
    <div className="max-h-96 divide-y divide-border overflow-y-auto lux-scroll border border-border bg-card">
      {documents.map((doc) => (
        <div key={doc.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-secondary/40">
          <div className="flex min-w-0 items-center gap-4">
            <span className="inline-flex shrink-0 items-center rounded-full border border-gold/40 bg-gold-soft px-2.5 py-0.5 text-[0.65rem] font-medium uppercase tracking-[0.1em] text-gold-deep dark:bg-gold/10 dark:text-gold-bright">
              {constLabel(DOCUMENT_TYPE_LABELS, doc.type, lang)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">{doc.name}</p>
              <p className="mt-0.5 text-xs font-light text-muted-foreground">{fmtDate(doc.uploadedAt, lang, true)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {doc.isPrivate ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-light text-muted-foreground">
                <Lock className="h-3.5 w-3.5 text-gold" />
                {pickLabel(LOCAL.private, lang)}
              </span>
            ) : null}
            <a
              href={doc.url}
              target="_blank"
              rel="noreferrer"
              download
              aria-label={`${pickLabel(LOCAL.download, lang)} — ${doc.name}`}
              className="inline-flex items-center gap-2 border border-gold/50 px-3 py-2 text-[0.68rem] font-medium uppercase tracking-[0.14em] text-gold-deep transition-colors hover:bg-gold hover:text-primary-foreground dark:text-gold-bright"
            >
              <Download className="h-3.5 w-3.5" />
              {pickLabel(LOCAL.download, lang)}
            </a>
          </div>
        </div>
      ))}
    </div>
  )
}
