import axios, { type AxiosInstance } from 'axios'

const ACCESS_TOKEN_KEY = 'access_token'
let memoryToken: string | null = null

export function getAccessToken(): string | null {
  if (typeof window !== 'undefined') {
    try {
      const storage = window.localStorage
      if (storage) {
        const stored = storage.getItem(ACCESS_TOKEN_KEY)
        memoryToken = stored
        return stored
      }
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }
  return memoryToken
}

export function setAccessToken(token: string | null): void {
  memoryToken = token
  if (typeof window !== 'undefined') {
    try {
      const storage = window.localStorage
      if (storage) {
        if (token) {
          storage.setItem(ACCESS_TOKEN_KEY, token)
        } else {
          storage.removeItem(ACCESS_TOKEN_KEY)
        }
      }
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }
}

function readConfiguredApiBase(): string {
  const raw =
    (typeof import.meta !== 'undefined' &&
      (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE) ||
    ''
  const trimmed = raw.trim().replace(/\/+$/, '')
  return trimmed || '/api'
}

export function resolveApiOrigin(apiBase: string = readConfiguredApiBase()): string {
  if (apiBase.startsWith('http://') || apiBase.startsWith('https://')) {
    return apiBase.replace(/\/api$/i, '')
  }
  return ''
}

export function apiPath(path: string, apiBase: string = readConfiguredApiBase()): string {
  const trimmed = path.trim()
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  const base = (apiBase.trim().replace(/\/+$/, '') || '/api')
  const normalized = trimmed.replace(/^\/+/, '')
  const suffix =
    normalized === 'api'
      ? ''
      : normalized.startsWith('api/')
        ? normalized.slice(4)
        : normalized
  return suffix ? `${base}/${suffix}` : base
}

const configuredApiBase = readConfiguredApiBase()

const apiClient: AxiosInstance = axios.create({
  baseURL: resolveApiOrigin(configuredApiBase),
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  if (config.url && config.url.startsWith('/api/') && configuredApiBase !== '/api') {
    config.url = `${configuredApiBase}/${config.url.slice(5)}`
    if (config.url.startsWith('http://') || config.url.startsWith('https://')) {
      config.baseURL = ''
    }
  }
  const token = getAccessToken()
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default apiClient
