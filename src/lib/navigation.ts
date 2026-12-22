import type { PermissionSlug } from 'src/types'

const HOME_BY_PERMISSION: [permission: PermissionSlug, path: string][] = [
  ['view-dashboard', '/dashboard'],
  ['view-users', '/users'],
  ['view-roles', '/roles'],
  ['view-audit', '/audit'],
  ['view-teams', '/teams']
]

/** Primera página a la que la persona puede entrar. Su cuenta está siempre disponible. */
export const getHomeRoute = (permissions: PermissionSlug[] = []) =>
  HOME_BY_PERMISSION.find(([permission]) => permissions.includes(permission))?.[1] ?? '/account'

/** Acepta solo rutas internas, para que `returnUrl` no sirva para redirigir a otro sitio. */
export const getSafeReturnUrl = (returnUrl: unknown): string | null => {
  if (typeof returnUrl !== 'string' || !/^\/[^/\\]/.test(returnUrl)) return null

  return returnUrl
}
