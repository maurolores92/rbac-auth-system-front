import type { AuditAction, AuthUser, Page, PermissionSlug, User } from 'src/types'
import type { DemoDatabase, DemoRole, DemoUser } from './seed'

export class DemoHttpError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message)
  }
}

/** Lo que recibe cada operación: los datos, quién la pide y con qué parámetros. */
export type Context = {
  db: DemoDatabase
  me: DemoUser
  permissions: PermissionSlug[]
  params: Record<string, unknown>
  body: unknown
  id: number
}

const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export const slugify = (text: string) =>
  normalize(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const matches = (search: unknown, ...values: (string | null)[]) =>
  !search || values.some(value => value && normalize(value).includes(normalize(String(search))))

export const paginate = <T>(items: T[], { page = 0, pageSize = 10 }: Context['params']): Page<T> => {
  const start = Number(page) * Number(pageSize)

  return { items: items.slice(start, start + Number(pageSize)), total: items.length }
}

export const findRole = (db: DemoDatabase, id: number | null) => db.roles.find(role => role.id === id)

const toRoleSummary = (role?: DemoRole) =>
  role ? { id: role.id, name: role.name, slug: role.slug, color: role.color } : null

export const toUser = (db: DemoDatabase, user: DemoUser): User => ({
  id: user.id,
  name: user.name,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  isAdmin: user.isAdmin,
  isActive: user.isActive,
  lastLoginAt: user.lastLoginAt,
  role: toRoleSummary(findRole(db, user.roleId))
})

export const toProfile = ({ db, me, permissions }: Context): AuthUser => ({
  id: me.id,
  name: me.name,
  lastName: me.lastName,
  email: me.email,
  phone: me.phone,
  isAdmin: me.isAdmin,
  tenantId: me.tenantId,
  role: toRoleSummary(findRole(db, me.roleId)),
  permissions
})

export const record = (
  { db, me }: Context,
  action: AuditAction,
  target: string | null = null,
  details: Record<string, unknown> | null = null
) =>
  db.audit.unshift({
    id: db.nextId++,
    tenantId: me.tenantId,
    actorId: me.id,
    actorName: `${me.name} ${me.lastName}`,
    action,
    target,
    details,
    ip: `203.0.113.${me.id}`,
    createdAt: new Date().toISOString()
  })

/** Nadie puede dar, quitar ni administrar permisos que no tiene. */
export const assertCovers = ({ permissions }: Context, required: PermissionSlug[], message: string) => {
  if (!required.every(slug => permissions.includes(slug))) throw new DemoHttpError(403, message)
}

const findTeamUser = ({ db, me, id }: Context) => {
  const user = db.users.find(current => current.id === id && current.tenantId === me.tenantId)
  if (!user) throw new DemoHttpError(404, 'Usuario no encontrado')

  return user
}

/** Persona sobre la que se puede actuar: ni quien administra ni alguien con más permisos. */
export const findManageable = (context: Context, { allowSelf = false } = {}) => {
  const user = findTeamUser(context)
  if (user.id === context.me.id) {
    if (allowSelf) return user
    throw new DemoHttpError(400, 'No podés hacer esto sobre tu propia cuenta')
  }
  if (user.isAdmin) throw new DemoHttpError(400, 'Solo quien administra el equipo puede modificar su cuenta')
  assertCovers(
    context,
    findRole(context.db, user.roleId)?.permissions ?? [],
    'Esta persona tiene permisos que vos no tenés'
  )

  return user
}

export const assertAssignable = (context: Context, roleId: number | null) => {
  if (!roleId) return
  const role = findRole(context.db, roleId)
  if (!role || (role.tenantId === null ? role.slug !== 'usuario' : role.tenantId !== context.me.tenantId)) {
    throw new DemoHttpError(404, 'Rol no encontrado')
  }
  assertCovers(context, role.permissions, 'No podés asignar un rol con permisos que no tenés')
}

export const assertFreeEmail = ({ db }: Context, email: string, exceptId = 0) => {
  if (db.users.some(user => user.id !== exceptId && user.email === email)) {
    throw new DemoHttpError(409, 'Ya existe una cuenta con ese email')
  }
}

export const findOwnRole = ({ db, me, id }: Context) => {
  const role = db.roles.find(current => current.id === id && current.tenantId === me.tenantId)
  if (!role) throw new DemoHttpError(404, 'Rol no encontrado')

  return role
}

export const getFreeSlug = ({ db, me }: Context, name: string, exceptId = 0) => {
  const slug = slugify(name)
  if (!slug) throw new DemoHttpError(400, 'El nombre tiene que incluir letras o números')
  const isTaken = db.roles.some(
    role => role.id !== exceptId && role.slug === slug && (role.tenantId === null || role.tenantId === me.tenantId)
  )
  if (isTaken) throw new DemoHttpError(409, 'Ya existe un rol con ese nombre')

  return slug
}
