import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { API_URL, HAS_BACKEND } from 'src/configs/env'
import {
  clearSession,
  getAccessToken,
  isDemoSession,
  PERMISSIONS_CHANGED_EVENT,
  SESSION_EXPIRED_EVENT,
  setAccessToken
} from 'src/lib/session'
import type { AuthUser } from 'src/types'

type RequestConfig = InternalAxiosRequestConfig & { isRetry?: boolean }
export type SessionResponse = { accessToken: string; user: AuthUser }

/** Acá un 401 es la respuesta esperada, no una sesión vencida. */
const SESSION_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout']

// `withCredentials` envía la cookie de sesión a la API.
export const client = axios.create({ baseURL: API_URL || undefined, timeout: 30_000, withCredentials: true })

client.interceptors.request.use(async config => {
  const token = getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`

  if (isDemoSession()) {
    // Se descarga solo si alguien entra a la demo.
    const { demoAdapter } = await import('src/demo/adapter')
    config.adapter = demoAdapter
  } else if (!HAS_BACKEND) {
    throw new AxiosError('Falta configurar NEXT_PUBLIC_API_URL', AxiosError.ERR_BAD_OPTION, config)
  }

  return config
})

client.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as RequestConfig | undefined
  const status = error.response?.status
  // Los permisos cambiaron mientras la persona usaba la aplicación.
  if (status === 403) window.dispatchEvent(new Event(PERMISSIONS_CHANGED_EVENT))
  if (status !== 401 || !config || SESSION_PATHS.includes(config.url ?? '')) throw error
  if (config.isRetry || isDemoSession()) return expire(error)

  // Si otro pedido ya renovó el token, alcanza con repetir este.
  if (config.headers.Authorization === `Bearer ${getAccessToken()}`) {
    try {
      await refreshSession()
    } catch (refreshError) {
      // Un corte de red no cierra la sesión.
      if (!isUnauthorized(refreshError)) throw refreshError

      return expire(error)
    }
  }

  return client.request({ ...config, isRetry: true } as RequestConfig)
})

const expire = (error: AxiosError) => {
  clearSession()
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
  throw error
}

let refreshing: Promise<AuthUser> | null = null

/** Pide un token de acceso nuevo. Los pedidos simultáneos comparten la misma renovación. */
export const refreshSession = () => {
  refreshing ??= client
    .post<SessionResponse>('/auth/refresh')
    .then(({ data }) => {
      setAccessToken(data.accessToken)

      return data.user
    })
    .finally(() => {
      refreshing = null
    })

  return refreshing
}

/** Espera la renovación en curso: si terminara después, dejaría la sesión abierta. */
export const endSession = async () => {
  await refreshing?.catch(() => undefined)
  await client.post('/auth/logout')
}

/** Los filtros vacíos no se envían. */
const withoutEmpty = (params: object = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ''))

export const http = {
  get: async <T>(url: string, params?: object) => (await client.get<T>(url, { params: withoutEmpty(params) })).data,
  post: async <T>(url: string, body?: unknown) => (await client.post<T>(url, body)).data,
  put: async <T>(url: string, body?: unknown) => (await client.put<T>(url, body)).data,
  remove: async (url: string) => {
    await client.delete(url)
  }
}

export const isUnauthorized = (error: unknown) => axios.isAxiosError(error) && error.response?.status === 401

/** Mensaje de la API si vino uno legible; si no, el texto de respaldo. */
export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (!axios.isAxiosError<{ message?: string | string[] }>(error)) return fallback
  if (error.response?.status === 429) return 'Hiciste muchos intentos seguidos. Esperá un minuto y probá de nuevo.'
  const message = error.response?.data?.message

  return (Array.isArray(message) ? message[0] : message) || fallback
}
