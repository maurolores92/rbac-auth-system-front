import type { NavLink } from 'src/@core/layouts/types'
import type { PermissionSlug } from 'src/types'

const NAV_ITEMS: (NavLink & { permission: PermissionSlug })[] = [
  { title: 'Panel', icon: 'tabler:smart-home', path: '/dashboard', permission: 'view-dashboard' },
  { title: 'Usuarios', icon: 'tabler:users', path: '/users', permission: 'view-users' },
  { title: 'Roles y permisos', icon: 'tabler:shield-lock', path: '/roles', permission: 'view-roles' },
  { title: 'Auditoría', icon: 'tabler:history', path: '/audit', permission: 'view-audit' },
  { title: 'Equipos', icon: 'tabler:building', path: '/teams', permission: 'view-teams' }
]

/** Páginas del menú que la persona puede ver. */
export const getNavItems = (can: (permission: PermissionSlug) => boolean): NavLink[] => [
  ...NAV_ITEMS.filter(({ permission }) => can(permission)),
  { title: 'Mi cuenta', icon: 'tabler:user-circle', path: '/account' }
]
