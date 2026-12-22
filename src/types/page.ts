import type { NextPage } from 'next'
import type { ReactElement, ReactNode } from 'react'
import type { PermissionSlug } from '.'

/**
 * - `private` (por defecto): requiere sesión.
 * - `guest`: solo sin sesión, como login y registro.
 * - `public`: siempre visible, como las páginas de error.
 */
export type PageAccess = 'private' | 'guest' | 'public'

export type AppPage = NextPage & {
  access?: PageAccess
  /** Permiso necesario para ver la página. */
  permission?: PermissionSlug
  title?: string
  getLayout?: (page: ReactElement) => ReactNode
}
