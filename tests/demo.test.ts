import { handleDemoRequest } from 'src/demo/router'
import { DemoHttpError } from 'src/demo/rules'
import { createSeed, type DemoDatabase } from 'src/demo/seed'
import type { AuditEntry, AuthUser, Page, Permission, Role, Team, User } from 'src/types'
import { beforeEach, describe, expect, it } from 'vitest'

const [LUCIA, MARTIN, CARLA, DIEGO, PAULA] = [10, 11, 12, 13, 14]
const [ADMIN, MEMBER, SUPPORT, AUDITOR] = [2, 3, 4, 5]
const SOFIA = 60

let db: DemoDatabase
beforeEach(() => void (db = createSeed()))

const send = <T>(as: number, method: string, path: string, body?: unknown, params?: Record<string, unknown>) => {
  db.currentUserId = as

  return handleDemoRequest(db, { method, path, body, params }) as T
}
const getStatus = (...args: Parameters<typeof send>) => {
  try {
    send(...args)

    return 200
  } catch (error) {
    if (error instanceof DemoHttpError) return error.status
    throw error
  }
}

const person = { name: 'Eva', lastName: 'Sanz', email: 'eva@demo.test', phone: null, roleId: MEMBER }
const role = { name: 'Lectura', color: '#000000', permissions: ['view-users'] }

describe('demo', () => {
  it('cada persona ve solo lo que su rol permite', () => {
    expect(getStatus(CARLA, 'get', '/audit')).toBe(200)
    expect(getStatus(MARTIN, 'get', '/audit')).toBe(403)
    expect(getStatus(MARTIN, 'post', '/users', person)).toBe(403)
    expect(getStatus(LUCIA, 'get', '/teams')).toBe(403)
    expect(getStatus(SOFIA, 'get', '/teams')).toBe(200)
  })

  it('cada equipo ve solo sus datos', () => {
    expect(send<Page<User>>(LUCIA, 'get', '/users').total).toBe(13)
    expect(send<Page<User>>(SOFIA, 'get', '/users').total).toBe(1)
    expect(getStatus(LUCIA, 'put', '/users/30', { name: 'X' })).toBe(404)
  })

  it('busca, filtra y pagina', () => {
    const find = (params: Record<string, unknown>) => send<Page<User>>(LUCIA, 'get', '/users', undefined, params)

    expect(find({ search: 'martín s' }).items.map(({ id }) => id)).toEqual([MARTIN])
    expect(find({ search: 'NUNEZ' }).items.map(({ id }) => id)).toEqual([CARLA])
    expect(find({ isActive: false }).total).toBe(1)
    expect(find({ roleId: SUPPORT }).total).toBe(2)
    expect(find({ page: 1, pageSize: 10 }).items).toHaveLength(3)
  })

  it('nadie otorga permisos que no tiene', () => {
    expect(getStatus(DIEGO, 'post', '/users', { ...person, roleId: AUDITOR })).toBe(403)
    expect(getStatus(DIEGO, 'post', '/users', { ...person, roleId: ADMIN })).toBe(404)
    expect(getStatus(DIEGO, 'post', '/users', person)).toBe(200)
    expect(getStatus(MARTIN, 'put', `/users/${CARLA}/password`, { password: 'x' })).toBe(403)
    expect(getStatus(MARTIN, 'put', `/users/${PAULA}/password`, { password: 'x' })).toBe(200)
  })

  it('protege la cuenta propia y la de quien administra', () => {
    expect(getStatus(DIEGO, 'put', `/users/${LUCIA}`, { name: 'X' })).toBe(400)
    expect(getStatus(DIEGO, 'put', `/users/${DIEGO}`, { roleId: MEMBER })).toBe(400)
    expect(getStatus(LUCIA, 'delete', `/users/${LUCIA}`)).toBe(400)
  })

  it('un cambio en un rol se aplica en el momento', () => {
    send(LUCIA, 'put', `/roles/${SUPPORT}`, { ...role, name: 'Soporte' })

    expect(send<AuthUser>(MARTIN, 'get', '/auth/me').permissions).toEqual(['view-users'])
    expect(getStatus(MARTIN, 'get', '/dashboard')).toBe(403)
  })

  it('un rol con personas no se elimina', () => {
    expect(getStatus(LUCIA, 'delete', `/roles/${AUDITOR}`)).toBe(409)
    const { id } = send<Role>(LUCIA, 'post', '/roles', role)
    expect(getStatus(LUCIA, 'post', '/roles', { ...role, name: 'LECTURA' })).toBe(409)
    expect(getStatus(LUCIA, 'delete', `/roles/${id}`)).toBe(200)
    expect(getStatus(LUCIA, 'delete', `/roles/${MEMBER}`)).toBe(404)
  })

  it('indica qué permisos puede otorgar cada quien', () => {
    const catalog = send<Permission[]>(CARLA, 'get', '/permissions')

    expect(catalog.find(({ slug }) => slug === 'view-audit')?.grantable).toBe(true)
    expect(catalog.find(({ slug }) => slug === 'edit-roles')?.grantable).toBe(false)
    expect(catalog.some(({ group }) => group === 'Plataforma')).toBe(false)
  })

  it('registra los cambios en la auditoría', () => {
    send(LUCIA, 'put', `/users/${PAULA}`, { roleId: SUPPORT })
    const { items } = send<Page<AuditEntry>>(LUCIA, 'get', '/audit')

    expect(items[0]).toMatchObject({
      actorName: 'Lucía Ferrari',
      action: 'user.updated',
      target: 'Paula Medina',
      details: { from: 'Usuario', to: 'Soporte' }
    })
  })

  it('desactivar a alguien o suspender su equipo lo deja afuera', () => {
    send(LUCIA, 'put', `/users/${MARTIN}/active`, { isActive: false })
    expect(getStatus(MARTIN, 'get', '/users')).toBe(401)

    send(SOFIA, 'put', `/teams/${LUCIA}/active`, { isActive: false })
    expect(getStatus(CARLA, 'get', '/users')).toBe(401)
    expect(getStatus(SOFIA, 'put', `/teams/${SOFIA}/active`, { isActive: false })).toBe(400)
    const { items } = send<Page<Team>>(SOFIA, 'get', '/teams', undefined, { search: 'lucía' })
    expect(items).toMatchObject([{ members: 13, isActive: false }])
  })

  it('cierra una sesión o todas las demás', () => {
    send(LUCIA, 'delete', '/auth/sessions/celular')
    expect(db.sessions).toHaveLength(2)
    send(LUCIA, 'delete', '/auth/sessions')
    expect(db.sessions).toHaveLength(1)
  })
})
