'use client'

// ============================================================
// VOW & VISION — Client-side API helper
// Attaches the CSRF custom header required by our same-origin
// guard on state-changing requests, and normalizes errors.
// ============================================================

export class ApiError extends Error {
  status: number
  issues?: { path: string; message: string }[]
  constructor(message: string, status: number, issues?: { path: string; message: string }[]) {
    super(message)
    this.status = status
    this.issues = issues
  }
}

export async function api<T = unknown>(
  path: string,
  options: {
    method?: string
    body?: unknown
    signal?: AbortSignal
  } = {}
): Promise<T> {
  const { method = 'GET', body, signal } = options
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (method !== 'GET' && method !== 'HEAD') headers['x-vv-csrf'] = '1'

  const res = await fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
    signal,
  })

  let data: unknown = null
  const contentType = res.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    data = await res.json().catch(() => null)
  }

  if (!res.ok) {
    const err = (data as { error?: string; issues?: { path: string; message: string }[] } | null) || {}
    throw new ApiError(err.error || `Request failed (${res.status})`, res.status, err.issues)
  }

  return data as T
}
