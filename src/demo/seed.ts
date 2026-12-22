import type { AuditAction, AuditEntry, PermissionSlug, Session } from 'src/types'
import { isTeamPermission, PERMISSION_SLUGS } from './catalog'

export type DemoUser = {
  id: number
  tenantId: number
  name: string
  lastName: string
  email: string
  phone: string | null
  roleId: number | null
  isAdmin: boolean
  isActive: boolean
  lastLoginAt: string | null
  createdAt: string
}

export type DemoRole = {
  id: number
  /** `null` en los roles globales. */
  tenantId: number | null
  name: string
  slug: string
  color: string
  permissions: PermissionSlug[]
}

export type DemoDatabase = {
  currentUserId: number
  nextId: number
  users: DemoUser[]
  roles: DemoRole[]
  audit: (AuditEntry & { tenantId: number })[]
  sessions: Session[]
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const SUPERADMIN = 1
const ADMIN = 2
const MEMBER = 3
const SUPPORT = 4
const AUDITOR = 5
const PEOPLE = 6

const TEAM = 10
const PLATFORM = 60

type Person = [name: string, lastName: string, roleId: number | null, lastLogin: number | null, isActive?: boolean]

const TEAM_PEOPLE: Person[] = [
  ['Lucía', 'Ferrari', ADMIN, 5 * MINUTE],
  ['Martín', 'Sosa', SUPPORT, 40 * MINUTE],
  ['Carla', 'Núñez', AUDITOR, 3 * HOUR],
  ['Diego', 'Acosta', PEOPLE, 5 * HOUR],
  ['Paula', 'Medina', MEMBER, DAY],
  ['Bruno', 'Castro', MEMBER, 2 * DAY],
  ['Elena', 'Vega', MEMBER, 3 * DAY],
  ['Tomás', 'Ibarra', SUPPORT, 26 * HOUR],
  ['Julieta', 'Ramos', MEMBER, 6 * DAY],
  ['Nicolás', 'Peralta', MEMBER, 24 * DAY, false],
  ['Valeria', 'Molina', MEMBER, 4 * DAY],
  ['Hernán', 'Quiroga', null, null],
  ['Agustina', 'Luna', MEMBER, 30 * HOUR]
]

const OTHER_TEAMS: [name: string, lastName: string, domain: string, members: number, isActive: boolean][] = [
  ['Ramiro', 'Paz', 'norte.test', 4, true],
  ['Florencia', 'Gil', 'andina.test', 2, true],
  ['Esteban', 'Rojas', 'delsur.test', 3, false]
]

const toEmail = (name: string, lastName: string, domain: string) =>
  `${name}.${lastName}`.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().concat('@', domain)

export const createSeed = (now = Date.now()): DemoDatabase => {
  const ago = (milliseconds: number) => new Date(now - milliseconds).toISOString()

  const createUser = (
    id: number,
    tenantId: number,
    [name, lastName, roleId, login, isActive = true]: Person,
    domain: string
  ) => ({
    id,
    tenantId,
    name,
    lastName,
    email: toEmail(name, lastName, domain),
    phone: null,
    roleId,
    isAdmin: id === tenantId,
    isActive,
    lastLoginAt: login === null ? null : ago(login),
    createdAt: ago((120 - id) * DAY)
  })

  const users: DemoUser[] = [
    ...TEAM_PEOPLE.map((person, index) => createUser(TEAM + index, TEAM, person, 'demo.test')),
    ...OTHER_TEAMS.flatMap(([name, lastName, domain, members, isActive], team) => {
      const owner = 30 + team * 10

      return Array.from({ length: members }, (_, index) =>
        createUser(
          owner + index,
          owner,
          index ? [`Persona ${index}`, 'Ejemplo', MEMBER, DAY] : [name, lastName, ADMIN, 2 * DAY, isActive],
          domain
        )
      )
    }),
    createUser(PLATFORM, PLATFORM, ['Sofía', 'Ríos', SUPERADMIN, HOUR], 'plataforma.test')
  ]

  const roles: DemoRole[] = [
    {
      id: SUPERADMIN,
      tenantId: null,
      name: 'Superadmin',
      slug: 'superadmin',
      color: '#EA5455',
      permissions: PERMISSION_SLUGS
    },
    {
      id: ADMIN,
      tenantId: null,
      name: 'Admin',
      slug: 'admin',
      color: '#7367F0',
      permissions: PERMISSION_SLUGS.filter(isTeamPermission)
    },
    {
      id: MEMBER,
      tenantId: null,
      name: 'Usuario',
      slug: 'usuario',
      color: '#1E9E5A',
      permissions: ['view-dashboard', 'view-users', 'view-roles']
    },
    {
      id: SUPPORT,
      tenantId: TEAM,
      name: 'Soporte',
      slug: 'soporte',
      color: '#0E7490',
      permissions: ['view-dashboard', 'view-users', 'edit-users', 'disable-users', 'reset-passwords', 'view-roles']
    },
    {
      id: AUDITOR,
      tenantId: TEAM,
      name: 'Auditoría',
      slug: 'auditoria',
      color: '#B45309',
      permissions: ['view-dashboard', 'view-users', 'view-roles', 'view-audit']
    },
    {
      id: PEOPLE,
      tenantId: TEAM,
      name: 'Recursos humanos',
      slug: 'recursos-humanos',
      color: '#BE185D',
      permissions: ['view-dashboard', 'view-users', 'create-users', 'edit-users', 'disable-users', 'view-roles']
    }
  ]

  const lucia = users[0]
  const martin = users[1]
  const diego = users[3]
  type Log = [actor: DemoUser, age: number, action: AuditAction, target?: string, details?: Record<string, unknown>]
  const logs: Log[] = [
    [lucia, 5 * MINUTE, 'auth.login'],
    [martin, 40 * MINUTE, 'auth.login'],
    [martin, 70 * MINUTE, 'user.password-reset', 'Elena Vega'],
    [diego, 5 * HOUR, 'user.created', 'Hernán Quiroga', { role: null }],
    [users[2], 7 * HOUR, 'auth.login-failed'],
    [lucia, 20 * HOUR, 'role.updated', 'Soporte', { added: ['reset-passwords'], removed: ['delete-users'] }],
    [diego, 23 * HOUR, 'user.updated', 'Tomás Ibarra', { fields: ['roleId'], from: 'Usuario', to: 'Soporte' }],
    [users[5], 2 * DAY, 'auth.login-failed'],
    [users[5], 2 * DAY + MINUTE, 'auth.login-failed'],
    [lucia, 3 * DAY, 'user.disabled', 'Nicolás Peralta'],
    [lucia, 4 * DAY, 'role.created', 'Recursos humanos', { permissions: roles[5].permissions }],
    [lucia, 5 * DAY, 'auth.password-changed'],
    [lucia, 6 * DAY, 'session.revoked'],
    [diego, 6 * DAY + HOUR, 'user.updated', 'Julieta Ramos', { fields: ['email', 'phone'] }]
  ]

  return {
    currentUserId: TEAM,
    nextId: 1000,
    users,
    roles,
    audit: logs.map(([actor, age, action, target, details], index) => ({
      id: 100 - index,
      tenantId: actor.tenantId,
      actorId: actor.id,
      actorName: `${actor.name} ${actor.lastName}`,
      action,
      target: target ?? null,
      details: details ?? null,
      // Rango reservado para documentación: no son direcciones reales.
      ip: `203.0.113.${actor.id}`,
      createdAt: ago(age)
    })),
    sessions: [
      {
        id: 'actual',
        ip: '203.0.113.10',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/150.0 Safari/537.36',
        createdAt: ago(DAY),
        lastUsedAt: ago(0),
        isCurrent: true
      },
      {
        id: 'celular',
        ip: '203.0.113.87',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Version/19.0 Mobile Safari/604.1',
        createdAt: ago(9 * DAY),
        lastUsedAt: ago(4 * HOUR),
        isCurrent: false
      },
      {
        id: 'notebook',
        ip: '198.51.100.24',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_0) Gecko/20100101 Firefox/146.0',
        createdAt: ago(20 * DAY),
        lastUsedAt: ago(3 * DAY),
        isCurrent: false
      }
    ]
  }
}
