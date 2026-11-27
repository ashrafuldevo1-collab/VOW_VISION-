import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { ZodSchema } from 'zod'
import { db } from '@/lib/db'
import {
  verifyToken,
  rateLimit,
  clientIp,
  SessionPayload,
  CSRF_HEADER,
  ADMIN_COOKIE,
  CLIENT_COOKIE,
} from '@/lib/auth'

// ============================================================
// Shared API helpers: responses, guards, validation, logging
// ============================================================

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data as object, init)
}

export function bad(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status })
}

export function unauthorized(message = 'Unauthorized') {
  return bad(message, 401)
}

export function forbidden(message = 'Forbidden') {
  return bad(message, 403)
}

// --- Body parsing with zod -------------------------------------

export async function parseBody<T>(req: NextRequest, schema: ZodSchema<T>): Promise<{ data: T } | { error: NextResponse }> {
  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    return { error: bad('Invalid JSON body') }
  }
  const result = schema.safeParse(raw)
  if (!result.success) {
    const first = result.error.issues[0]
    return {
      error: bad(first ? `${first.path.join('.') || 'body'}: ${first.message}` : 'Validation failed', 422, {
        issues: result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      }),
    }
  }
  return { data: result.data }
}

// --- Guards ------------------------------------------------------

export async function getAdminSession(req: NextRequest): Promise<SessionPayload | null> {
  const cookie = req.cookies.get(ADMIN_COOKIE)?.value
  return verifyToken(cookie)
}

export async function requireAdmin(req: NextRequest): Promise<SessionPayload | null> {
  const session = await getAdminSession(req)
  return session ? session : null
}

export async function requireSuperAdmin(req: NextRequest): Promise<SessionPayload | null> {
  const session = await getAdminSession(req)
  if (!session) return null
  if (session.role !== 'SUPER_ADMIN' && session.role !== 'MANAGER') return null
  return session
}

export async function getClientSession(req: NextRequest): Promise<SessionPayload | null> {
  const cookie = req.cookies.get(CLIENT_COOKIE)?.value
  return verifyToken(cookie)
}

/** Same-origin check for state-changing requests (CSRF defense-in-depth). */
export function sameOriginGuard(req: NextRequest): boolean {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return true
  // Require the custom header that browsers attach only via our own fetch calls
  if (req.headers.get(CSRF_HEADER) !== '1') return false
  // If Origin present, ensure same host
  const origin = req.headers.get('origin')
  if (origin) {
    try {
      const o = new URL(origin)
      const host = req.headers.get('host')
      if (host && o.host !== host) return false
    } catch {
      return false
    }
  }
  return true
}

// --- Rate limit helper -------------------------------------------

export function limited(req: NextRequest, bucket: string, limit: number, windowMs: number): NextResponse | null {
  const res = rateLimit(`${bucket}:${clientIp(req)}`, limit, windowMs)
  if (!res.ok) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again shortly.' },
      { status: 429, headers: { 'Retry-After': String(res.retryAfterSec) } }
    )
  }
  return null
}

// --- Activity log -------------------------------------------------

export async function logActivity(actor: string, action: string, entity?: string, entityId?: string, details?: unknown) {
  try {
    await db.activityLog.create({
      data: {
        actor,
        action,
        entity,
        entityId,
        details: details ? JSON.stringify(details).slice(0, 2000) : undefined,
      },
    })
  } catch {
    // logging must never break the request
  }
}

// --- JSON-string field helpers (SQLite stores JSON as String) ----

export function jsonArr<T = string>(value: string | null | undefined, fallback: T[] = []): T[] {
  if (!value) return fallback
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? (parsed as T[]) : fallback
  } catch {
    return fallback
  }
}

export function jsonObj<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

// --- Date helpers --------------------------------------------------

export function toIsoDate(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
