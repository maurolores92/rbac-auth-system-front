import type {
  AuditAction,
  AuditEntry,
  AuthUser,
  DashboardSummary,
  Page,
  PageParams,
  Permission,
  PermissionSlug,
  Role,
  Session,
  Team,
  User
} from 'src/types'
import { http, type SessionResponse } from './http'

export type Credentials = { email: string; password: string; remember: boolean }
export type RegisterInput = { name: string; lastName: string; email: string; phone?: string; password: string }
export type PasswordInput = { currentPassword: string; newPassword: string }
export type UserInput = {
  name: string
  lastName: string
  email: string
  phone: string | null
  roleId: number | null
}
export type RoleInput = { name: string; color: string; permissions: PermissionSlug[] }

/** Un filtro vacío (`''`) no se aplica. */
export type UserFilters = { search: string; roleId: number | ''; isActive: boolean | '' }
export type AuditFilters = { search: string; action: AuditAction | '' }
export type TeamFilters = { search: string }

export const authApi = {
  login: (credentials: Credentials) => http.post<SessionResponse>('/auth/login', credentials),
  register: (input: RegisterInput) => http.post<SessionResponse>('/auth/register', input),
  me: () => http.get<AuthUser>('/auth/me'),
  changePassword: (input: PasswordInput) => http.put<void>('/auth/password', input),
  sessions: () => http.get<Session[]>('/auth/sessions'),
  revokeSession: (id: string) => http.remove(`/auth/sessions/${id}`),
  revokeOtherSessions: () => http.remove('/auth/sessions')
}

export const usersApi = {
  list: (params: UserFilters & PageParams) => http.get<Page<User>>('/users', params),
  create: (input: UserInput & { password: string }) => http.post<User>('/users', input),
  update: (id: number, input: Partial<UserInput>) => http.put<User>(`/users/${id}`, input),
  setActive: (id: number, isActive: boolean) => http.put<User>(`/users/${id}/active`, { isActive }),
  resetPassword: (id: number, password: string) => http.put<void>(`/users/${id}/password`, { password }),
  remove: (id: number) => http.remove(`/users/${id}`)
}

export const rolesApi = {
  list: () => http.get<Role[]>('/roles'),
  permissions: () => http.get<Permission[]>('/permissions'),
  create: (input: RoleInput) => http.post<Role>('/roles', input),
  update: (id: number, input: RoleInput) => http.put<Role>(`/roles/${id}`, input),
  remove: (id: number) => http.remove(`/roles/${id}`)
}

export const auditApi = {
  list: (params: AuditFilters & PageParams) => http.get<Page<AuditEntry>>('/audit', params)
}

export const teamsApi = {
  list: (params: TeamFilters & PageParams) => http.get<Page<Team>>('/teams', params),
  setActive: (id: number, isActive: boolean) => http.put<void>(`/teams/${id}/active`, { isActive })
}

export const dashboardApi = { summary: () => http.get<DashboardSummary>('/dashboard') }
