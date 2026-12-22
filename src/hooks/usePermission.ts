import { useCallback, useMemo } from 'react'
import { useAuth } from 'src/context/AuthContext'
import type { PermissionSlug } from 'src/types'

/**
 * Devuelve una función que indica si la persona conectada tiene un permiso.
 * Solo decide qué se muestra: quien autoriza cada acción es la API.
 */
export const usePermission = () => {
  const { user } = useAuth()
  const granted = useMemo(() => new Set(user?.permissions), [user])

  return useCallback((permission: PermissionSlug) => granted.has(permission), [granted])
}
