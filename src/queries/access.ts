import { queryOptions } from '@tanstack/react-query'
import { auditApi, authApi, dashboardApi, rolesApi } from 'src/services/api'

export const rolesQuery = () => queryOptions({ queryKey: ['roles'], queryFn: rolesApi.list })

export const permissionsQuery = () => queryOptions({ queryKey: ['permissions'], queryFn: rolesApi.permissions })

export const sessionsQuery = () => queryOptions({ queryKey: ['sessions'], queryFn: authApi.sessions })

export const dashboardQuery = () => queryOptions({ queryKey: ['dashboard'], queryFn: dashboardApi.summary })

export const recentActivityQuery = () =>
  queryOptions({
    queryKey: ['audit', 'recent'],
    queryFn: () => auditApi.list({ search: '', action: '', page: 0, pageSize: 6 })
  })
