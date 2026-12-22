import type { PermissionSlug } from 'src/types'

export const PERMISSIONS: Record<PermissionSlug, { name: string; group: string }> = {
  'view-dashboard': { name: 'Ver panel', group: 'Panel' },
  'view-users': { name: 'Ver usuarios', group: 'Usuarios' },
  'create-users': { name: 'Crear usuarios', group: 'Usuarios' },
  'edit-users': { name: 'Editar usuarios', group: 'Usuarios' },
  'disable-users': { name: 'Activar y desactivar usuarios', group: 'Usuarios' },
  'reset-passwords': { name: 'Restablecer contraseñas', group: 'Usuarios' },
  'delete-users': { name: 'Eliminar usuarios', group: 'Usuarios' },
  'view-roles': { name: 'Ver roles', group: 'Roles' },
  'create-roles': { name: 'Crear roles', group: 'Roles' },
  'edit-roles': { name: 'Editar roles y sus permisos', group: 'Roles' },
  'delete-roles': { name: 'Eliminar roles', group: 'Roles' },
  'view-audit': { name: 'Ver auditoría', group: 'Seguridad' },
  'view-teams': { name: 'Ver todos los equipos', group: 'Plataforma' },
  'manage-teams': { name: 'Suspender equipos', group: 'Plataforma' }
}

export const PERMISSION_SLUGS = Object.keys(PERMISSIONS) as PermissionSlug[]

export const isTeamPermission = (slug: PermissionSlug) => PERMISSIONS[slug].group !== 'Plataforma'
