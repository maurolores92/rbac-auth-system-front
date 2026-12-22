import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('src/configs/env', () => ({ API_URL: 'http://api.test', HAS_BACKEND: true }))

const createStorage = () => {
  const data = new Map<string, string>()

  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
    dump: () => JSON.stringify([...data])
  }
}
const localStorage = createStorage()
const dispatchEvent = vi.fn<(event: Event) => void>()
vi.stubGlobal('window', { localStorage, sessionStorage: createStorage(), dispatchEvent })

const { client, http, refreshSession } = await import('src/services/http')
const { clearSession, getAccessToken, setAccessToken } = await import('src/lib/session')

/** API ficticia: acepta un solo token y lo renueva si la cookie sigue siendo válida. */
const createApi = ({ refreshStatus = 200, alwaysReject = false } = {}) => {
  const calls: string[] = []
  let valid = 'token-nuevo-0'
  let refreshes = 0
  client.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
    calls.push(config.url!)
    await new Promise(resolve => setTimeout(resolve, 5))
    const respond = (status: number, data: unknown = null): AxiosResponse => {
      const response = { status, data, config, headers: {}, statusText: '' }
      if (status >= 400) throw new AxiosError('error', undefined, config, null, response)

      return response
    }
    if (config.url === '/auth/refresh') {
      if (!refreshStatus) throw new AxiosError('sin red', AxiosError.ERR_NETWORK, config)
      if (refreshStatus !== 200) return respond(refreshStatus)
      valid = `token-nuevo-${++refreshes}`

      return respond(200, { accessToken: valid, user: { id: 1 } })
    }

    return !alwaysReject && config.headers.Authorization === `Bearer ${valid}` ? respond(200, 'ok') : respond(401)
  }

  return calls
}

beforeEach(() => {
  clearSession()
  dispatchEvent.mockClear()
})

describe('sesión', () => {
  it('renueva el token vencido y repite el pedido sin que se note', async () => {
    const calls = createApi()
    setAccessToken('vencido')

    expect(await http.get('/users')).toBe('ok')
    expect(calls).toEqual(['/users', '/auth/refresh', '/users'])
    expect(dispatchEvent).not.toHaveBeenCalled()
  })

  it('renueva una sola vez aunque fallen varios pedidos juntos', async () => {
    const calls = createApi()
    setAccessToken('vencido')

    expect(await Promise.all([http.get('/a'), http.get('/b'), http.get('/c')])).toEqual(['ok', 'ok', 'ok'])
    expect(calls.filter(url => url === '/auth/refresh')).toHaveLength(1)
  })

  it('comparte la renovación entre quienes la piden a la vez', async () => {
    const calls = createApi()
    await Promise.all([refreshSession(), refreshSession()])

    expect(calls).toEqual(['/auth/refresh'])
  })

  it('cierra la sesión si no se puede renovar', async () => {
    createApi({ refreshStatus: 401 })
    setAccessToken('vencido')

    await expect(http.get('/users')).rejects.toThrow()
    expect(getAccessToken()).toBeNull()
    expect(dispatchEvent.mock.calls[0][0].type).toBe('rbac:session-expired')
  })

  it('no cierra la sesión por un corte de red', async () => {
    createApi({ refreshStatus: 0 })
    setAccessToken('vencido')

    await expect(http.get('/users')).rejects.toThrow('sin red')
    expect(getAccessToken()).toBe('vencido')
    expect(dispatchEvent).not.toHaveBeenCalled()
  })

  it('no entra en un ciclo si la API rechaza también el token nuevo', async () => {
    const calls = createApi({ alwaysReject: true })
    setAccessToken('vencido')

    await expect(http.get('/users')).rejects.toThrow()
    expect(calls).toHaveLength(3)
  })

  it('un inicio de sesión fallido no intenta renovar', async () => {
    const calls = createApi()

    await expect(http.post('/auth/login')).rejects.toThrow()
    expect(calls).toEqual(['/auth/login'])
  })

  it('nunca guarda el token en el navegador', async () => {
    createApi()
    await refreshSession()

    expect(getAccessToken()).toBe('token-nuevo-1')
    expect(localStorage.dump()).not.toContain('token-nuevo')
  })
})
