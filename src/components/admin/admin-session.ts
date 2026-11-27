// ============================================================
// VOW & VISION — Admin session verification cache
// Keeps /api/admin/me results across client-side route changes
// (the hash router remounts AdminApp on every navigation).
// ============================================================

import { api } from '@/lib/client-api'
import type { AdminInfo } from './admin-types'

let state: 'unknown' | 'ok' | 'fail' = 'unknown'
let inflight: Promise<boolean> | null = null

export function ensureAdminSession(setAdminSession: (s: AdminInfo | null) => void): Promise<boolean> {
  if (state === 'ok') return Promise.resolve(true)
  if (state === 'fail') state = 'unknown'
  if (!inflight) {
    inflight = api<{ admin: AdminInfo }>('/api/admin/me')
      .then((res) => {
        setAdminSession(res.admin)
        state = 'ok'
        return true
      })
      .catch(() => {
        setAdminSession(null)
        state = 'fail'
        return false
      })
      .then((ok) => {
        inflight = null
        return ok
      })
  }
  return inflight
}

export function markAdminSessionOk(): void {
  state = 'ok'
  inflight = null
}

export function resetAdminSession(): void {
  state = 'unknown'
  inflight = null
}
