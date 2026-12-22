import type { User } from 'src/types'
import { loadDatabase, saveDatabase } from './database'
import { toUser } from './rules'

/** Lucía, Martín, Carla, Diego y Sofía: una persona por cada nivel de acceso. */
const PEOPLE_IDS = [10, 11, 12, 13, 60]

export const getDemoPeople = (): User[] => {
  const db = loadDatabase()
  const isActive = (id: number) => db.users.some(user => user.id === id && user.isActive)

  return db.users
    .filter(({ id, tenantId }) => PEOPLE_IDS.includes(id) && isActive(id) && isActive(tenantId))
    .map(user => toUser(db, user))
}

export const switchDemoPerson = (id: number) => saveDatabase({ ...loadDatabase(), currentUserId: id })
