'use client'

import { create } from 'zustand'
import { translate, type DictKey, type Lang } from '@/lib/i18n'

// ============================================================
// VOW & VISION — Global client store
// Hash-based view router (the platform serves a single Next.js
// route; all navigation is client-side via location.hash).
// ============================================================

export interface RouteInfo {
  path: string
  segments: string[]
  query: Record<string, string>
}

export interface ClientSessionInfo {
  id: string
  name: string
}

export interface AdminSessionInfo {
  name: string
  email: string
  role: string
}

function parseHash(): RouteInfo {
  if (typeof window === 'undefined') return { path: '/', segments: [], query: {} }
  let raw = window.location.hash.replace(/^#/, '') || '/'
  // strip leading slash duplicates
  if (!raw.startsWith('/')) raw = '/' + raw
  const [pathPart, queryPart] = raw.split('?')
  const path = pathPart === '' ? '/' : pathPart.replace(/\/+$/, '') || '/'
  const segments = path === '/' ? [] : path.slice(1).split('/').filter(Boolean)
  const query: Record<string, string> = {}
  if (queryPart) {
    for (const pair of queryPart.split('&')) {
      const [k, v] = pair.split('=')
      if (k) query[decodeURIComponent(k)] = decodeURIComponent(v || '')
    }
  }
  return { path, segments, query }
}

interface StoreState {
  route: RouteInfo
  lang: Lang
  hydrated: boolean
  clientSession: ClientSessionInfo | null
  adminSession: AdminSessionInfo | null
  navigate: (path: string, query?: Record<string, string>) => void
  refreshRoute: () => void
  initRouter: () => () => void
  setLang: (lang: Lang) => void
  toggleLang: () => void
  t: (key: DictKey) => string
  setClientSession: (s: ClientSessionInfo | null) => void
  setAdminSession: (s: AdminSessionInfo | null) => void
}

function readLang(): Lang {
  if (typeof window === 'undefined') return 'en'
  const stored = window.localStorage.getItem('vv-lang')
  return stored === 'bn' ? 'bn' : 'en'
}

export const useStore = create<StoreState>((set, get) => ({
  route: { path: '/', segments: [], query: {} },
  lang: 'en',
  hydrated: false,
  clientSession: null,
  adminSession: null,

  navigate: (path, query) => {
    if (typeof window === 'undefined') return
    let hash = path.startsWith('/') ? path : `/${path}`
    if (query && Object.keys(query).length > 0) {
      const qs = Object.entries(query)
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
        .join('&')
      hash += `?${qs}`
    }
    if (window.location.hash === `#${hash}`) {
      set({ route: parseHash() })
    } else {
      window.location.hash = hash
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  },

  refreshRoute: () => set({ route: parseHash() }),

  initRouter: () => {
    const onChange = () => set({ route: parseHash() })
    set({ route: parseHash(), lang: readLang(), hydrated: true })
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  },

  setLang: (lang) => {
    if (typeof window !== 'undefined') window.localStorage.setItem('vv-lang', lang)
    set({ lang })
  },

  toggleLang: () => {
    const next: Lang = get().lang === 'en' ? 'bn' : 'en'
    get().setLang(next)
  },

  t: (key) => translate(key, get().lang),

  setClientSession: (s) => set({ clientSession: s }),
  setAdminSession: (s) => set({ adminSession: s }),
}))

/** Convenience hook returning bound translator. */
export function useT() {
  const lang = useStore((s) => s.lang)
  return (key: DictKey) => translate(key, lang)
}

export function useLoc() {
  const lang = useStore((s) => s.lang)
  return (en: string | null | undefined, bn: string | null | undefined) => {
    if (lang === 'bn') return (bn && bn.trim()) || en || ''
    return en || bn || ''
  }
}
