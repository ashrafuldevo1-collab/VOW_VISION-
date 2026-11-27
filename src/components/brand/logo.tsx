'use client'

import { cn } from '@/lib/utils'

export function LogoMonogram({ className, size = 34 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={cn('text-gold', className)} aria-hidden focusable="false">
      <rect x="6.5" y="6.5" width="27" height="27" transform="rotate(45 20 20)" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <rect x="10" y="10" width="20" height="20" transform="rotate(45 20 20)" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
      <text x="20" y="25.5" textAnchor="middle" fontSize="13" fontFamily="Cormorant Garamond, Georgia, serif" fill="currentColor">
        V
      </text>
    </svg>
  )
}

export function Wordmark({ className, tone = 'dark', compact = false }: { className?: string; tone?: 'dark' | 'light'; compact?: boolean }) {
  return (
    <span
      className={cn(
        'font-display leading-none select-none',
        tone === 'light' ? 'text-ivory' : 'text-foreground',
        className
      )}
    >
      <span className="block text-[1.05rem] font-semibold tracking-[0.28em]">VOW</span>
      {!compact && (
        <span className={cn('block text-[0.62rem] font-light mt-1 lux-tracking', tone === 'light' ? 'text-gold-bright' : 'text-gold-deep dark:text-gold-bright')}>
          &nbsp;VISION
        </span>
      )}
    </span>
  )
}

export function BrandLockup({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <LogoMonogram />
      <Wordmark tone={tone} />
    </span>
  )
}
