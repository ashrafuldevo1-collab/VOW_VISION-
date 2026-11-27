'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'
import { forwardRef, type ReactNode } from 'react'

// ============================================================
// VOW & VISION — Luxury design kit (shared across the platform)
// ============================================================

/** Small uppercase gold kicker label with hairlines. */
export function Kicker({ children, className, tone = 'gold' }: { children: ReactNode; className?: string; tone?: 'gold' | 'light' | 'dark' }) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span className={cn('hairline w-8 shrink-0', tone === 'light' && 'opacity-80')} />
      <span
        className={cn(
          'kicker whitespace-nowrap',
          tone === 'gold' && 'text-gold-deep dark:text-gold-bright',
          tone === 'light' && 'text-gold-bright',
          tone === 'dark' && 'text-foreground/80'
        )}
      >
        {children}
      </span>
      <span className={cn('hairline w-8 shrink-0', tone === 'light' && 'opacity-80')} />
    </div>
  )
}

export function SectionHeading({
  kicker,
  title,
  lead,
  align = 'center',
  tone = 'dark',
  className,
  titleClassName,
}: {
  kicker?: string
  title: string
  lead?: string
  align?: 'left' | 'center'
  tone?: 'dark' | 'light'
  className?: string
  titleClassName?: string
}) {
  return (
    <div className={cn('mb-10 md:mb-14', align === 'center' ? 'text-center' : 'text-left', className)}>
      {kicker ? (
        <Kicker className={cn('mb-4', align === 'center' ? 'justify-center' : '')} tone={tone === 'light' ? 'light' : 'gold'}>
          {kicker}
        </Kicker>
      ) : null}
      <h2
        className={cn(
          'font-display text-3xl md:text-4xl lg:text-[2.75rem] leading-[1.15] font-medium',
          tone === 'light' ? 'text-ivory' : 'text-foreground',
          titleClassName
        )}
      >
        {title}
      </h2>
      {lead ? (
        <p
          className={cn(
            'mt-4 max-w-2xl text-[0.95rem] leading-relaxed font-light',
            align === 'center' ? 'mx-auto' : '',
            tone === 'light' ? 'text-ivory/70' : 'text-muted-foreground'
          )}
        >
          {lead}
        </p>
      ) : null}
    </div>
  )
}

/** Scroll-reveal wrapper. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  once = true,
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  once?: boolean
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '-60px' }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

// ---------- Buttons ----------

interface LuxButtonProps extends React.ComponentProps<typeof Button> {
  variantStyle?: 'gold' | 'outline' | 'outlineLight' | 'ghost' | 'dark' | 'danger'
  children: ReactNode
}

export const LuxButton = forwardRef<HTMLButtonElement, LuxButtonProps>(function LuxButton(
  { variantStyle = 'gold', className, children, ...props },
  ref
) {
  return (
    <Button
      ref={ref}
      className={cn(
        'group relative overflow-hidden rounded-none px-7 py-3 h-auto text-[0.72rem] font-medium uppercase lux-tracking transition-all duration-500',
        variantStyle === 'gold' &&
          'bg-primary text-primary-foreground hover:bg-gold-deep shadow-[0_8px_30px_rgba(161,126,53,0.25)] hover:shadow-[0_10px_38px_rgba(161,126,53,0.4)]',
        variantStyle === 'outline' &&
          'border border-gold/60 bg-transparent text-gold-deep dark:text-gold-bright hover:bg-gold hover:text-primary-foreground hover:border-gold',
        variantStyle === 'outlineLight' &&
          'border border-ivory/50 bg-transparent text-ivory hover:bg-ivory hover:text-ink',
        variantStyle === 'ghost' && 'bg-transparent text-foreground hover:bg-secondary',
        variantStyle === 'dark' && 'bg-ink text-ivory hover:bg-charcoal dark:bg-ivory dark:text-ink dark:hover:bg-cream',
        variantStyle === 'danger' && 'bg-destructive text-white hover:bg-destructive/90',
        className
      )}
      {...props}
    >
      {children}
    </Button>
  )
})

// ---------- Ornament ----------

export function Ornament({ className, tone = 'gold' }: { className?: string; tone?: 'gold' | 'light' }) {
  return (
    <div className={cn('flex items-center justify-center gap-2', className)}>
      <span className={cn('hairline w-12', tone === 'light' && 'opacity-70')} />
      <svg width="10" height="10" viewBox="0 0 10 10" className="text-gold" aria-hidden>
        <rect
          x="2.2" y="2.2" width="5.6" height="5.6"
          transform="rotate(45 5 5)"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.9"
        />
      </svg>
      <span className={cn('hairline w-12', tone === 'light' && 'opacity-70')} />
    </div>
  )
}

// ---------- Page hero (interior pages) ----------

export function PageHero({
  image,
  kicker,
  title,
  lead,
  height = 'h-[46vh] min-h-[340px]',
  children,
}: {
  image: string
  kicker?: string
  title: string
  lead?: string
  height?: string
  children?: ReactNode
}) {
  return (
    <section className={cn('relative w-full overflow-hidden', height)}>
      <div className="absolute inset-0" style={{ backgroundImage: `url(${image})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-black/70" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">
        {kicker ? <Kicker tone="light" className="mb-4 justify-center">{kicker}</Kicker> : null}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-4xl md:text-5xl lg:text-6xl font-medium text-ivory max-w-4xl leading-[1.1]"
        >
          {title}
        </motion.h1>
        {lead ? (
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-2xl text-[0.95rem] font-light text-ivory/80 leading-relaxed"
          >
            {lead}
          </motion.p>
        ) : null}
        {children}
      </div>
    </section>
  )
}

// ---------- Status badge ----------

const toneClasses: Record<string, string> = {
  neutral: 'bg-secondary text-secondary-foreground border-border',
  gold: 'bg-gold-soft text-gold-deep border-gold/40 dark:bg-gold/15 dark:text-gold-bright dark:border-gold/30',
  green: 'bg-[#e8efe4] text-[#4a6b41] border-[#c4d4bd] dark:bg-[#2a3127] dark:text-[#a9c9a0] dark:border-[#3d4a37]',
  red: 'bg-[#f7e6e2] text-[#8c3a2b] border-[#e2c4bc] dark:bg-[#33231f] dark:text-[#e0a394] dark:border-[#4a2f28]',
  amber: 'bg-[#f7edd8] text-[#8c6d24] border-[#e2d3ae] dark:bg-[#33291a] dark:text-[#dfc284] dark:border-[#4a3d22]',
}

export function StatusBadge({ label, tone = 'neutral', className }: { label: string; tone?: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[0.68rem] font-medium uppercase tracking-[0.08em]',
        toneClasses[tone] || toneClasses.neutral,
        className
      )}
    >
      {label}
    </span>
  )
}

// ---------- Loading & empty ----------

export function LuxLoader({ className, label }: { className?: string; label?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 py-16', className)}>
      <Loader2 className="h-6 w-6 animate-spin text-gold" />
      {label ? <p className="kicker text-muted-foreground">{label}</p> : null}
    </div>
  )
}

export function EmptyState({ icon, title, body, action }: { icon?: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-border bg-card px-6 py-14 text-center">
      {icon ? <div className="text-gold">{icon}</div> : null}
      <h3 className="font-display text-xl text-foreground">{title}</h3>
      {body ? <p className="max-w-sm text-sm font-light text-muted-foreground">{body}</p> : null}
      {action}
    </div>
  )
}

// ---------- Editorial image frame ----------

export function ImageFrame({
  src,
  alt,
  className,
  imgClassName,
  ratio = 'aspect-[4/5]',
  frame = true,
}: {
  src: string
  alt: string
  className?: string
  imgClassName?: string
  ratio?: string
  frame?: boolean
}) {
  return (
    <div className={cn('relative', className)}>
      {frame ? <div className="absolute -bottom-3 -right-3 h-full w-full border border-gold/40" aria-hidden /> : null}
      <div className={cn('relative overflow-hidden', ratio)}>
        { }
        <img src={src} alt={alt} className={cn('lux-img transition-transform duration-[1400ms] ease-out hover:scale-[1.05]', imgClassName)} loading="lazy" />
      </div>
    </div>
  )
}

// ---------- Field primitives (luxury-styled shadcn wrappers) ----------

export function FieldLabel({ children, required }: { children: ReactNode; required?: boolean }) {
  return (
    <label className="mb-1.5 block text-[0.7rem] font-medium uppercase lux-tracking text-foreground/70">
      {children}
      {required ? <span className="text-gold-deep ml-1">*</span> : null}
    </label>
  )
}

// ---------- Stats ----------

export function StatBlock({ value, label, tone = 'dark' }: { value: string; label: string; tone?: 'dark' | 'light' }) {
  return (
    <div className="text-center">
      <div className={cn('font-display text-4xl md:text-5xl font-medium', tone === 'light' ? 'text-gold-bright' : 'text-gold-deep dark:text-gold-bright')}>
        {value}
      </div>
      <div className={cn('mt-2 kicker', tone === 'light' ? 'text-ivory/60' : 'text-muted-foreground')}>{label}</div>
    </div>
  )
}
