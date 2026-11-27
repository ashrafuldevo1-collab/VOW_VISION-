import 'server-only'
import { createHmac, timingSafeEqual } from 'crypto'
import bcrypt from 'bcryptjs'

// ============================================================
// VOW & VISION — Auth utilities
// Stateless signed-token sessions (HMAC-SHA256) in HTTP-only cookies.
// Passwords hashed with bcrypt (bcryptjs) — production-ready.
// ============================================================

const SECRET =
  process.env.AUTH_SECRET ||
  'vv-dev-secret-change-me-in-production-3f9d2c1b7a6e4d5f8c0b2a9e7d1f4c3b'

export const ADMIN_COOKIE = 'vv_session'
export const CLIENT_COOKIE = 'vv_client'
export const CSRF_HEADER = 'x-vv-csrf'

export interface SessionPayload {
  sub: string // admin id or client id
  role: string // SUPER_ADMIN | MANAGER | COORDINATOR | CLIENT
  name: string
  email?: string
  exp: number
}

function b64url(buf: Buffer | string): string {
  return Buffer.from(buf).toString('base64url')
}

export function signToken(payload: Omit<SessionPayload, 'exp'>, ttlMs = 1000 * 60 * 60 * 24 * 7): string {
  const body: SessionPayload = { ...payload, exp: Date.now() + ttlMs }
  const data = b64url(JSON.stringify(body))
  const sig = createHmac('sha256', SECRET).update(data).digest('base64url')
  return `${data}.${sig}`
}

export function verifyToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [data, sig] = parts
  const expected = createHmac('sha256', SECRET).update(data).digest('base64url')
  try {
    const a = Buffer.from(sig)
    const b = Buffer.from(expected)
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString()) as SessionPayload
    if (!payload.exp || payload.exp < Date.now()) return null
    return payload
  } catch {
    return null
  }
}

// --- Passwords -------------------------------------------------

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12)
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}

// --- Cookie builders (for route handlers) ----------------------

export function sessionCookie(token: string): string {
  const secure = process.env.NODE_ENV === 'production' ? ' Secure;' : ''
  return `${ADMIN_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax;${secure} Max-Age=${60 * 60 * 24 * 7}`
}

export function clientCookie(token: string): string {
  const secure = process.env.NODE_ENV === 'production' ? ' Secure;' : ''
  return `${CLIENT_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax;${secure} Max-Age=${60 * 60 * 24 * 30}`
}

export function clearCookie(name: string): string {
  return `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
}

// --- Rate limiting (in-memory sliding window) -------------------

const buckets = new Map<string, number[]>()

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfterSec: number } {
  const now = Date.now()
  const arr = (buckets.get(key) || []).filter((t) => now - t < windowMs)
  if (arr.length >= limit) {
    const retryAfterSec = Math.ceil((windowMs - (now - arr[0])) / 1000)
    return { ok: false, retryAfterSec }
  }
  arr.push(now)
  buckets.set(key, arr)
  if (buckets.size > 5000) {
    // opportunistically prune
    for (const [k, v] of buckets) {
      if (v.every((t) => now - t >= windowMs)) buckets.delete(k)
    }
  }
  return { ok: true, retryAfterSec: 0 }
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim()
  return req.headers.get('x-real-ip') || 'local'
}
