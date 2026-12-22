import { useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import {
  clearSession,
  isDemoSession,
  mayHaveSession,
  PERMISSIONS_CHANGED_EVENT,
  SESSION_EXPIRED_EVENT,
  setAccessToken,
  startDemoSession
} from 'src/lib/session'
import { authApi, type Credentials, type RegisterInput } from 'src/services/api'
import { endSession, isUnauthorized, refreshSession, type SessionResponse } from 'src/services/http'
import type { AuthUser } from 'src/types'

type AuthContextValue = {
  user: AuthUser | null
  loading: boolean
  login: (credentials: Credentials) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  enterDemo: () => Promise<void>
  /** Vuelve a pedir los datos y permisos de la persona conectada. */
  reloadUser: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  const reloadUser = useCallback(async () => setUser(await authApi.me()), [])

  const closeSession = useCallback(() => {
    clearSession()
    setUser(null)
    queryClient.clear()
  }, [queryClient])

  useEffect(() => {
    const restore = async () => {
      try {
        if (isDemoSession()) await reloadUser()
        else if (mayHaveSession()) setUser(await refreshSession())
      } catch (error) {
        if (isUnauthorized(error)) clearSession()
        else toast.error('No pudimos conectarnos con el servidor. Probá de nuevo en un momento.')
      }
      setLoading(false)
    }

    void restore()
  }, [reloadUser])

  useEffect(() => {
    const handleExpired = () => {
      closeSession()
      toast.error('Tu sesión se cerró. Volvé a ingresar.')
    }
    const handlePermissions = () => void reloadUser().catch(() => undefined)
    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired)
    window.addEventListener(PERMISSIONS_CHANGED_EVENT, handlePermissions)

    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired)
      window.removeEventListener(PERMISSIONS_CHANGED_EVENT, handlePermissions)
    }
  }, [closeSession, reloadUser])

  const value = useMemo<AuthContextValue>(() => {
    const start = ({ accessToken, user: current }: SessionResponse) => {
      setAccessToken(accessToken)
      setUser(current)
    }

    return {
      user,
      loading,
      reloadUser,
      login: async credentials => start(await authApi.login(credentials)),
      register: async input => start(await authApi.register(input)),
      enterDemo: async () => {
        startDemoSession()
        await reloadUser()
      },
      logout: async () => {
        if (!isDemoSession()) {
          try {
            await endSession()
          } catch {
            // Si se ocultara el error, la cookie seguiría sirviendo para entrar.
            toast.error('No pudimos cerrar la sesión. Revisá tu conexión e intentá de nuevo.')

            return
          }
        }
        closeSession()
      }
    }
  }, [user, loading, reloadUser, closeSession])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de <AuthProvider>')

  return context
}
