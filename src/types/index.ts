export type PermissionSlug =
  | 'view-dashboard'
  | 'view-users'
  | 'create-users'
  | 'edit-users'
  | 'disable-users'
  | 'reset-passwords'
  | 'delete-users'
  | 'view-roles'
  | 'create-roles'
  | 'edit-roles'
  | 'delete-roles'
  | 'view-audit'
  | 'view-teams'
  | 'manage-teams'

/** `grantable` indica si la persona conectada lo tiene y, por eso, puede otorgarlo. */
export type Permission = { slug: PermissionSlug; name: string; group: string; grantable: boolean }

export type RoleSummary = { id: number; name: string; slug: string; color: string | null }

export type Role = RoleSummary & {
  /** Los globales vienen con el sistema y no se modifican. */
  isGlobal: boolean
  permissions: PermissionSlug[]
  members: number
}

export type AuthUser = {
  id: number
  name: string
  lastName: string
  email: string
  phone: string | null
  role: RoleSummary | null
  /** Administra su equipo. */
  isAdmin: boolean
  tenantId: number
  permissions: PermissionSlug[]
}

export type User = {
  id: number
  name: string
  lastName: string
  email: string
  phone: string | null
  isAdmin: boolean
  isActive: boolean
  role?: RoleSummary | null
  lastLoginAt: string | null
}

export type AuditAction =
  | 'auth.registered'
  | 'auth.login'
  | 'auth.login-failed'
  | 'auth.password-changed'
  | 'session.revoked'
  | 'session.token-reused'
  | 'user.created'
  | 'user.updated'
  | 'user.enabled'
  | 'user.disabled'
  | 'user.password-reset'
  | 'user.deleted'
  | 'role.created'
  | 'role.updated'
  | 'role.deleted'
  | 'team.suspended'
  | 'team.restored'

export type AuditEntry = {
  id: number
  /** `null` si la cuenta ya no existe; el nombre se conserva. */
  actorId: number | null
  actorName: string
  action: AuditAction
  target: string | null
  details: Record<string, unknown> | null
  ip: string | null
  createdAt: string
}

export type Team = {
  id: number
  owner: string
  email: string
  isActive: boolean
  members: number
  createdAt: string
}

export type Session = {
  id: string
  ip: string | null
  userAgent: string | null
  createdAt: string
  lastUsedAt: string
  isCurrent: boolean
}

export type DashboardSummary = {
  users: number
  activeUsers: number
  customRoles: number
  sessions: number
  failedLogins: number
}

export type Page<T> = { items: T[]; total: number }
export type PageParams = { page: number; pageSize: number }
