/**
 * El token de acceso vive solo en memoria: no queda en localStorage, donde un script malicioso podría leerlo.
 * Al recargar se pide uno nuevo con la cookie de sesión, que JavaScript no puede ver.
 */
const SESSION_KEY = 'rbac.session'
const DEMO_KEY = 'rbac.demo'

export const SESSION_EXPIRED_EVENT = 'rbac:session-expired'
export const PERMISSIONS_CHANGED_EVENT = 'rbac:permissions-changed'

let accessToken: string | null = null

export const getAccessToken = () => accessToken

export const setAccessToken = (token: string) => {
  accessToken = token
  window.localStorage.setItem(SESSION_KEY, 'true')
}

/** Señal, sin datos sensibles, de que vale la pena intentar recuperar la sesión al abrir la aplicación. */
export const mayHaveSession = () => window.localStorage.getItem(SESSION_KEY) === 'true'

export const isDemoSession = () => typeof window !== 'undefined' && window.sessionStorage.getItem(DEMO_KEY) === 'true'

export const startDemoSession = () => window.sessionStorage.setItem(DEMO_KEY, 'true')

export const clearSession = () => {
  accessToken = null
  window.localStorage.removeItem(SESSION_KEY)
  window.sessionStorage.removeItem(DEMO_KEY)
}
