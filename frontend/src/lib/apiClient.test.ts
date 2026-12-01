import { describe, expect, it } from 'vitest'
import axios from 'axios'
import { apiPath, getAccessToken, resolveApiOrigin, setAccessToken } from './apiClient'

describe('apiClient URL normalization', () => {
  it('avoids /api/api duplication when VITE_API_BASE is /api', () => {
    const client = axios.create({ baseURL: resolveApiOrigin('/api') })
    expect(client.getUri({ url: apiPath('auth/login', '/api') })).toBe('/api/auth/login')
    expect(client.getUri({ url: apiPath('/api/auth/login', '/api') })).toBe('/api/auth/login')
    expect(client.getUri({ url: apiPath('auth/login', '/api/v1') })).toBe('/api/v1/auth/login')
  })

  it('avoids /api/api duplication when VITE_API_BASE is an absolute /api URL', () => {
    const base = 'https://example.org/api/'
    const client = axios.create({ baseURL: resolveApiOrigin(base.replace(/\/+$/, '')) })
    expect(client.getUri({ url: apiPath('auth/login', base) })).toBe('https://example.org/api/auth/login')
    expect(client.getUri({ url: '/system' })).toBe('https://example.org/system')
  })

  it('falls back to in-memory token when window.localStorage getter throws SecurityError', () => {
    const desc = Object.getOwnPropertyDescriptor(window, 'localStorage')
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new DOMException('Blocked localStorage', 'SecurityError')
      },
    })
    try {
      setAccessToken('mem-token-123')
      expect(getAccessToken()).toBe('mem-token-123')
      setAccessToken(null)
      expect(getAccessToken()).toBeNull()
    } finally {
      if (desc) {
        Object.defineProperty(window, 'localStorage', desc)
      }
    }
  })

  it('treats cleared localStorage as authoritative on logout', () => {
    setAccessToken('session-token-456')
    expect(getAccessToken()).toBe('session-token-456')
    window.localStorage.removeItem('access_token')
    expect(getAccessToken()).toBeNull()
  })
})
