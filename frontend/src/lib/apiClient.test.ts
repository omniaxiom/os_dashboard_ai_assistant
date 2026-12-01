import { describe, expect, it } from 'vitest'
import axios from 'axios'
import { apiPath, resolveApiOrigin } from './apiClient'

describe('apiClient URL normalization', () => {
  it('avoids /api/api duplication when VITE_API_BASE is /api', () => {
    const client = axios.create({ baseURL: resolveApiOrigin('/api') })
    expect(client.getUri({ url: apiPath('auth/login', '/api') })).toBe('/api/auth/login')
    expect(client.getUri({ url: apiPath('/api/auth/login', '/api') })).toBe('/api/auth/login')
  })

  it('avoids /api/api duplication when VITE_API_BASE is an absolute /api URL', () => {
    const base = 'https://example.org/api/'
    const client = axios.create({ baseURL: resolveApiOrigin(base.replace(/\/+$/, '')) })
    expect(client.getUri({ url: apiPath('auth/login', base) })).toBe('https://example.org/api/auth/login')
    expect(client.getUri({ url: '/system' })).toBe('https://example.org/system')
  })
})
