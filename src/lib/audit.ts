import type { AuditAction, AuditEntry } from 'src/types'

type Appearance = { label: string; icon: string; color: 'success' | 'info' | 'warning' | 'error' }

export const AUDIT_ACTIONS: Record<AuditAction, Appearance> = {
  'auth.registered': { label: 'Creó su cuenta', icon: 'tabler:user-star', color: 'success' },
  'auth.login': { label: 'Inició sesión', icon: 'tabler:login', color: 'info' },
  'auth.login-failed': { label: 'Ingreso fallido', icon: 'tabler:alert-triangle', color: 'warning' },
  'auth.password-changed': { label: 'Cambió su contraseña', icon: 'tabler:key', color: 'info' },
  'session.revoked': { label: 'Cerró una sesión', icon: 'tabler:device-desktop-off', color: 'info' },
  'session.token-reused': { label: 'Sesión cerrada por seguridad', icon: 'tabler:shield-x', color: 'error' },
  'user.created': { label: 'Creó un usuario', icon: 'tabler:user-plus', color: 'success' },
  'user.updated': { label: 'Editó un usuario', icon: 'tabler:user-edit', color: 'info' },
  'user.enabled': { label: 'Activó un usuario', icon: 'tabler:user-check', color: 'success' },
  'user.disabled': { label: 'Desactivó un usuario', icon: 'tabler:user-off', color: 'warning' },
  'user.password-reset': { label: 'Restableció una contraseña', icon: 'tabler:key', color: 'warning' },
  'user.deleted': { label: 'Eliminó un usuario', icon: 'tabler:user-minus', color: 'error' },
  'role.created': { label: 'Creó un rol', icon: 'tabler:shield-plus', color: 'success' },
  'role.updated': { label: 'Editó un rol', icon: 'tabler:shield-cog', color: 'info' },
  'role.deleted': { label: 'Eliminó un rol', icon: 'tabler:shield-minus', color: 'error' },
  'team.suspended': { label: 'Suspendió un equipo', icon: 'tabler:building', color: 'error' },
  'team.restored': { label: 'Restableció un equipo', icon: 'tabler:building', color: 'success' }
}

const FIELDS: Record<string, string> = {
  name: 'nombre',
  lastName: 'apellido',
  email: 'email',
  phone: 'teléfono',
  roleId: 'rol'
}

const toList = (value: unknown) => (Array.isArray(value) ? value.map(String) : [])
const countPermissions = (total: number) => `${total} ${total === 1 ? 'permiso' : 'permisos'}`

/** Resume en una frase qué cambió. */
export const describeDetails = ({ action, details }: Pick<AuditEntry, 'action' | 'details'>): string => {
  if (!details) return ''
  switch (action) {
    case 'user.created':
      return `Rol: ${details.role ?? 'sin rol'}`
    case 'user.updated':
      return 'to' in details
        ? `Rol: ${details.from ?? 'sin rol'} → ${details.to ?? 'sin rol'}`
        : `Cambió: ${toList(details.fields)
            .map(field => FIELDS[field] ?? field)
            .join(', ')}`
    case 'user.deleted':
      return String(details.email ?? '')
    case 'role.created':
      return countPermissions(toList(details.permissions).length)
    case 'role.updated': {
      const [added, removed] = [toList(details.added).length, toList(details.removed).length]

      return [added && `Sumó ${countPermissions(added)}`, removed && `Quitó ${countPermissions(removed)}`]
        .filter(Boolean)
        .join(' · ')
    }
    default:
      return ''
  }
}
