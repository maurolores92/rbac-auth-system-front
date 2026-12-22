import { getFullName } from 'src/lib/people'
import type { PasswordInput, RoleInput, UserInput } from 'src/services/api'
import type { DashboardSummary, PermissionSlug, Role, Team } from 'src/types'
import { isTeamPermission, PERMISSION_SLUGS, PERMISSIONS } from './catalog'
import {
  assertAssignable,
  assertCovers,
  assertFreeEmail,
  DemoHttpError,
  findManageable,
  findOwnRole,
  findRole,
  getFreeSlug,
  matches,
  paginate,
  record,
  toProfile,
  toUser,
  type Context
} from './rules'
import type { DemoDatabase, DemoRole } from './seed'

type Handler = (context: Context) => unknown
type Route = [method: string, path: RegExp, permissions: PermissionSlug[], handler: Handler]
export type DemoRequest = { method: string; path: string; params?: Record<string, unknown>; body?: unknown }

const WEEK = 7 * 24 * 3_600_000

const toRole = ({ db, me }: Context, role: DemoRole): Role => ({
  id: role.id,
  name: role.name,
  slug: role.slug,
  color: role.color,
  isGlobal: role.tenantId === null,
  permissions: role.permissions,
  members: db.users.filter(user => user.tenantId === me.tenantId && user.roleId === role.id).length
})

const getDashboard: Handler = ({ db, me }): DashboardSummary => {
  const team = db.users.filter(({ tenantId }) => tenantId === me.tenantId)

  return {
    users: team.length,
    activeUsers: team.filter(({ isActive }) => isActive).length,
    customRoles: db.roles.filter(({ tenantId }) => tenantId === me.tenantId).length,
    sessions: db.sessions.length,
    failedLogins: db.audit.filter(
      ({ tenantId, action, createdAt }) =>
        tenantId === me.tenantId && action === 'auth.login-failed' && Date.now() - Date.parse(createdAt) < WEEK
    ).length
  }
}

const findUsers: Handler = ({ db, me, params }) => {
  const users = db.users
    .filter(
      user =>
        user.tenantId === me.tenantId &&
        matches(params.search, getFullName(user), user.email) &&
        (params.roleId === undefined || user.roleId === Number(params.roleId)) &&
        (params.isActive === undefined || String(user.isActive) === String(params.isActive))
    )
    .sort((a, b) => Number(b.isAdmin) - Number(a.isAdmin) || a.name.localeCompare(b.name))

  return paginate(
    users.map(user => toUser(db, user)),
    params
  )
}

const createUser: Handler = context => {
  const { db, me } = context
  const { name, lastName, email, phone, roleId } = context.body as UserInput
  assertFreeEmail(context, email)
  assertAssignable(context, roleId)
  const user = {
    id: db.nextId++,
    tenantId: me.tenantId,
    name,
    lastName,
    email,
    phone,
    roleId,
    isAdmin: false,
    isActive: true,
    lastLoginAt: null,
    createdAt: new Date().toISOString()
  }
  db.users.push(user)
  record(context, 'user.created', getFullName(user), { role: findRole(db, roleId)?.name ?? null })

  return toUser(db, user)
}

const updateUser: Handler = context => {
  const { db, me } = context
  const input = context.body as Partial<UserInput>
  const user = findManageable(context, { allowSelf: true })
  if (input.email) assertFreeEmail(context, input.email, user.id)
  if (input.roleId !== undefined && input.roleId !== user.roleId) {
    if (user.isAdmin) throw new DemoHttpError(400, 'No se puede cambiar el rol de quien administra el equipo')
    if (user.id === me.id) throw new DemoHttpError(400, 'No podés cambiar tu propio rol')
    assertAssignable(context, input.roleId)
  }

  const fields = (Object.keys(input) as (keyof UserInput)[]).filter(field => input[field] !== user[field])
  const from = findRole(db, user.roleId)?.name ?? null
  Object.assign(user, input)
  if (fields.length) {
    const to = findRole(db, user.roleId)?.name ?? null
    record(context, 'user.updated', getFullName(user), fields.includes('roleId') ? { fields, from, to } : { fields })
  }

  return toUser(db, user)
}

const setUserActive: Handler = context => {
  const { isActive } = context.body as { isActive: boolean }
  const user = findManageable(context)
  if (user.isActive !== isActive) {
    user.isActive = isActive
    record(context, isActive ? 'user.enabled' : 'user.disabled', getFullName(user))
  }

  return toUser(context.db, user)
}

const resetPassword: Handler = context => {
  record(context, 'user.password-reset', getFullName(findManageable(context)))
}

const removeUser: Handler = context => {
  const user = findManageable(context)
  context.db.users = context.db.users.filter(({ id }) => id !== user.id)
  record(context, 'user.deleted', getFullName(user), { email: user.email })
}

const findPermissions: Handler = ({ permissions }) =>
  PERMISSION_SLUGS.filter(slug => isTeamPermission(slug) || permissions.includes(slug)).map(slug => ({
    slug,
    ...PERMISSIONS[slug],
    grantable: permissions.includes(slug)
  }))

const findRoles: Handler = context => {
  const { db, me } = context
  const isSuperadmin = findRole(db, me.roleId)?.slug === 'superadmin'

  return db.roles
    .filter(({ tenantId, slug }) => tenantId === me.tenantId || (!tenantId && (isSuperadmin || slug !== 'superadmin')))
    .map(role => toRole(context, role))
}

const createRole: Handler = context => {
  const { name, color, permissions } = context.body as RoleInput
  assertCovers(context, permissions, 'No podés otorgar permisos que no tenés')
  const slug = getFreeSlug(context, name)
  const role = { id: context.db.nextId++, tenantId: context.me.tenantId, name, slug, color, permissions }
  context.db.roles.push(role)
  record(context, 'role.created', name, { permissions })

  return toRole(context, role)
}

const updateRole: Handler = context => {
  const { name, color, permissions } = context.body as RoleInput
  const role = findOwnRole(context)
  if (role.id === context.me.roleId) throw new DemoHttpError(400, 'No podés modificar tu propio rol')
  assertCovers(context, [...role.permissions, ...permissions], 'No podés modificar un rol con permisos que no tenés')
  const slug = getFreeSlug(context, name, role.id)
  const added = permissions.filter(permission => !role.permissions.includes(permission))
  const removed = role.permissions.filter(permission => !permissions.includes(permission))
  Object.assign(role, { name, slug, color, permissions })
  record(context, 'role.updated', name, { added, removed })

  return toRole(context, role)
}

const removeRole: Handler = context => {
  const role = findOwnRole(context)
  assertCovers(context, role.permissions, 'No podés eliminar un rol con permisos que no tenés')
  const { members } = toRole(context, role)
  if (members) {
    const people = members === 1 ? 'Hay 1 persona' : `Hay ${members} personas`
    throw new DemoHttpError(409, `${people} con este rol. Asignales otro antes de eliminarlo.`)
  }
  context.db.roles = context.db.roles.filter(({ id }) => id !== role.id)
  record(context, 'role.deleted', role.name)
}

const findAudit: Handler = ({ db, me, params }) =>
  paginate(
    db.audit.filter(
      ({ tenantId, action, actorName, target }) =>
        tenantId === me.tenantId &&
        (!params.action || params.action === action) &&
        matches(params.search, actorName, target)
    ),
    params
  )

const findTeams: Handler = ({ db, params }) => {
  const teams = db.users
    .filter(user => user.isAdmin && matches(params.search, getFullName(user), user.email))
    .sort((a, b) => b.id - a.id)
    .map((user): Team => ({
      id: user.id,
      owner: getFullName(user),
      email: user.email,
      isActive: user.isActive,
      members: db.users.filter(({ tenantId }) => tenantId === user.id).length,
      createdAt: user.createdAt
    }))

  return paginate(teams, params)
}

const setTeamActive: Handler = context => {
  const { isActive } = context.body as { isActive: boolean }
  if (context.id === context.me.tenantId) throw new DemoHttpError(400, 'No podés suspender tu propio equipo')
  const owner = context.db.users.find(({ id, isAdmin }) => id === context.id && isAdmin)
  if (!owner) throw new DemoHttpError(404, 'Equipo no encontrado')
  owner.isActive = isActive
  record(context, isActive ? 'team.restored' : 'team.suspended', getFullName(owner))
}

const changePassword: Handler = context => {
  const { currentPassword, newPassword } = context.body as PasswordInput
  if (currentPassword === newPassword) throw new DemoHttpError(400, 'La contraseña nueva tiene que ser distinta')
  context.db.sessions = context.db.sessions.filter(({ isCurrent }) => isCurrent)
  record(context, 'auth.password-changed')
}

const revokeSession =
  (sessionId?: string): Handler =>
  context => {
    context.db.sessions = context.db.sessions.filter(
      ({ id, isCurrent }) => isCurrent || (sessionId && id !== sessionId)
    )
    if (sessionId) record(context, 'session.revoked')
  }

const ROUTES: Route[] = [
  ['get', /^\/auth\/me$/, [], toProfile],
  ['put', /^\/auth\/password$/, [], changePassword],
  ['get', /^\/auth\/sessions$/, [], ({ db }) => db.sessions],
  ['delete', /^\/auth\/sessions$/, [], revokeSession()],
  ['get', /^\/dashboard$/, ['view-dashboard'], getDashboard],
  ['get', /^\/users$/, ['view-users'], findUsers],
  ['post', /^\/users$/, ['create-users'], createUser],
  ['put', /^\/users\/(\d+)$/, ['edit-users'], updateUser],
  ['put', /^\/users\/(\d+)\/active$/, ['disable-users'], setUserActive],
  ['put', /^\/users\/(\d+)\/password$/, ['reset-passwords'], resetPassword],
  ['delete', /^\/users\/(\d+)$/, ['delete-users'], removeUser],
  ['get', /^\/permissions$/, ['view-roles'], findPermissions],
  ['get', /^\/roles$/, ['view-roles', 'view-users'], findRoles],
  ['post', /^\/roles$/, ['create-roles'], createRole],
  ['put', /^\/roles\/(\d+)$/, ['edit-roles'], updateRole],
  ['delete', /^\/roles\/(\d+)$/, ['delete-roles'], removeRole],
  ['get', /^\/audit$/, ['view-audit'], findAudit],
  ['get', /^\/teams$/, ['view-teams'], findTeams],
  ['put', /^\/teams\/(\d+)\/active$/, ['manage-teams'], setTeamActive]
]

const SESSION_PATH = /^\/auth\/sessions\/(\w+)$/

/** Responde como la API, con las mismas reglas de permisos y equipos. */
export const handleDemoRequest = (db: DemoDatabase, { method, path, params = {}, body }: DemoRequest): unknown => {
  const me = db.users.find(({ id }) => id === db.currentUserId)
  const owner = db.users.find(({ id }) => id === me?.tenantId)
  if (!me?.isActive || !owner?.isActive) throw new DemoHttpError(401, 'Tenés que iniciar sesión')
  const permissions = findRole(db, me.roleId)?.permissions ?? []
  const context: Context = { db, me, permissions, params, body, id: 0 }

  const sessionId = SESSION_PATH.exec(path)?.[1]
  if (method === 'delete' && sessionId) return revokeSession(sessionId)(context)

  for (const [routeMethod, pattern, allowed, handler] of ROUTES) {
    const match = routeMethod === method ? pattern.exec(path) : null
    if (!match) continue
    // Alcanza con uno de los permisos de la lista.
    if (allowed.length && !allowed.some(slug => permissions.includes(slug))) {
      throw new DemoHttpError(403, 'No tenés permiso para hacer esto')
    }

    return handler({ ...context, id: Number(match[1]) })
  }

  throw new DemoHttpError(404, 'No encontrado')
}
