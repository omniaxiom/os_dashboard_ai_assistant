import axios, { type AxiosInstance } from 'axios'

const ACCESS_TOKEN_KEY = 'access_token'
let memoryToken: string | null = null

export function getAccessToken(): string | null {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const stored = window.localStorage.getItem(ACCESS_TOKEN_KEY)
      if (stored) return stored
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }
  return memoryToken
}

export function setAccessToken(token: string | null): void {
  memoryToken = token
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      if (token) {
        window.localStorage.setItem(ACCESS_TOKEN_KEY, token)
      } else {
        window.localStorage.removeItem(ACCESS_TOKEN_KEY)
      }
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }
}

export function apiPath(path: string): string {
  const trimmed = path.trim()
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  const normalized = trimmed.replace(/^\/+/, '')
  if (normalized === 'api' || normalized.startsWith('api/')) {
    return `/${normalized}`
  }
  return `/api/${normalized}`
}

const baseURL =
  (typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE) ||
  ''

const apiClient: AxiosInstance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default apiClient
