import { describeDetails } from 'src/lib/audit'
import { formatRelative } from 'src/lib/dates'
import { describeDevice } from 'src/lib/device'
import { getHomeRoute, getSafeReturnUrl } from 'src/lib/navigation'
import { getAssignableRoles, groupPermissions, toggleGroup, togglePermission } from 'src/lib/permissions'
import { getNavItems } from 'src/navigation/vertical'
import type { Permission, PermissionSlug, Role } from 'src/types'
import { describe, expect, it } from 'vitest'

const createPermission = (slug: PermissionSlug, grantable = true): Permission => ({
  slug,
  name: slug,
  group: 'Usuarios',
  grantable
})

describe('getSafeReturnUrl', () => {
  it('acepta rutas internas', () => {
    expect(getSafeReturnUrl('/users?page=2')).toBe('/users?page=2')
  })

  it.each(['https://sitio.malo', '//sitio.malo', '/\\sitio.malo', 'javascript:alert(1)', '/', undefined, ['/users']])(
    'rechaza %s',
    url => {
      expect(getSafeReturnUrl(url)).toBeNull()
    }
  )
})

describe('navegación', () => {
  it('lleva a la primera página disponible', () => {
    expect(getHomeRoute(['view-audit', 'view-users'])).toBe('/users')
    expect(getHomeRoute([])).toBe('/account')
  })

  it('muestra solo las secciones permitidas', () => {
    const titles = getNavItems(permission => permission === 'view-audit').map(({ title }) => title)

    expect(titles).toEqual(['Auditoría', 'Mi cuenta'])
  })
})

describe('selección de permisos', () => {
  const [group] = groupPermissions([
    createPermission('view-users'),
    createPermission('edit-users'),
    createPermission('delete-users', false)
  ])

  it('otorgar un permiso suma el de ver', () => {
    expect(togglePermission([], 'edit-users', group)).toEqual(['view-users', 'edit-users'])
  })

  it('quitar el de ver quita todo el grupo, sin tocar los demás', () => {
    expect(togglePermission(['view-audit', 'view-users', 'edit-users'], 'view-users', group)).toEqual(['view-audit'])
    expect(togglePermission(['view-users', 'edit-users'], 'edit-users', group)).toEqual(['view-users'])
  })

  it('marca todo lo que se puede otorgar, y nada más', () => {
    const all = toggleGroup(['view-users'], group)

    expect(all).toEqual(['view-users', 'edit-users'])
    expect(toggleGroup(all, group)).toEqual([])
  })

  it('no suma el de ver si no se puede otorgar', () => {
    const [limited] = groupPermissions([createPermission('view-users', false), createPermission('edit-users')])

    expect(togglePermission([], 'edit-users', limited)).toEqual(['edit-users'])
  })

  it('ofrece solo los roles que la persona puede dar', () => {
    const createRole = (slug: string, isGlobal: boolean, permissions: PermissionSlug[]): Role => ({
      id: 1,
      name: slug,
      slug,
      color: null,
      isGlobal,
      permissions,
      members: 0
    })
    const roles = [
      createRole('admin', true, []),
      createRole('usuario', true, ['view-users']),
      createRole('lectura', false, ['view-users']),
      createRole('auditoria', false, ['view-audit'])
    ]

    expect(getAssignableRoles(roles, ['view-users']).map(({ slug }) => slug)).toEqual(['usuario', 'lectura'])
  })
})

describe('describeDetails', () => {
  it('resume los cambios', () => {
    expect(
      describeDetails({ action: 'user.updated', details: { fields: ['roleId'], from: null, to: 'Soporte' } })
    ).toBe('Rol: sin rol → Soporte')
    expect(describeDetails({ action: 'user.updated', details: { fields: ['email', 'phone'] } })).toBe(
      'Cambió: email, teléfono'
    )
    expect(describeDetails({ action: 'role.updated', details: { added: ['a', 'b'], removed: ['c'] } })).toBe(
      'Sumó 2 permisos · Quitó 1 permiso'
    )
    expect(describeDetails({ action: 'auth.login', details: null })).toBe('')
  })
})

describe('describeDevice', () => {
  it.each([
    ['Mozilla/5.0 (Windows NT 10.0) Chrome/150.0 Safari/537.36 Edg/150.0', 'Edge en Windows', false],
    ['Mozilla/5.0 (Linux; Android 16) Chrome/150.0 Mobile Safari/537.36', 'Chrome en Android', true],
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) Version/19.0 Safari/604.1', 'Safari en iPhone', true],
    [null, 'Dispositivo desconocido', false]
  ])('%s', (userAgent, name, isMobile) => {
    expect(describeDevice(userAgent)).toEqual({ name, isMobile })
  })
})

describe('formatRelative', () => {
  const now = Date.parse('2026-01-10T12:00:00Z')

  it('usa la unidad más cercana', () => {
    expect(formatRelative('2026-01-10T11:59:40Z', now)).toBe('recién')
    expect(formatRelative('2026-01-10T10:00:00Z', now)).toBe('hace 2 horas')
    expect(formatRelative('2026-01-09T12:00:00Z', now)).toBe('ayer')
  })
})
