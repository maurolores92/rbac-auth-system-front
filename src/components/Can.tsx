import type { ReactNode } from 'react'
import { usePermission } from 'src/hooks/usePermission'
import type { PermissionSlug } from 'src/types'

/** Muestra su contenido solo si el usuario tiene el permiso. */
const Can = ({ permission, children }: { permission: PermissionSlug; children: ReactNode }) =>
  usePermission()(permission) ? children : null

export default Can
