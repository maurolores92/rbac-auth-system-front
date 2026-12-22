import Typography from '@mui/material/Typography'
import DataTable from 'src/components/DataTable'
import PageHeader from 'src/components/PageHeader'
import QueryError from 'src/components/QueryError'
import SearchField from 'src/components/SearchField'
import SelectFilter from 'src/components/SelectFilter'
import { usePagedList } from 'src/hooks/usePagedList'
import { AUDIT_ACTIONS, describeDetails } from 'src/lib/audit'
import { formatDateTime } from 'src/lib/dates'
import { auditApi, type AuditFilters } from 'src/services/api'
import type { AuditAction } from 'src/types'
import ActionLabel from './ActionLabel'

const NO_FILTERS: AuditFilters = { search: '', action: '' }
const ACTION_OPTIONS = Object.entries(AUDIT_ACTIONS).map(([value, { label }]) => ({
  value: value as AuditAction,
  label
}))

const AuditView = () => {
  const { rows, error, refetch, filters, setFilters, pagination } = usePagedList({
    key: 'audit',
    fetch: auditApi.list,
    filters: NO_FILTERS
  })

  if (error) return <QueryError error={error} onRetry={refetch} />

  return (
    <>
      <PageHeader title='Auditoría' subtitle='Quién hizo qué, cuándo y desde dónde.' />
      <DataTable
        label='Auditoría'
        rows={rows}
        pagination={pagination}
        emptyText='No hay movimientos con esos filtros'
        filters={
          <>
            <SearchField label='Buscar por persona o elemento' onSearch={search => setFilters({ search })} />
            <SelectFilter
              label='Filtrar por acción'
              allLabel='Todas las acciones'
              value={filters.action}
              options={ACTION_OPTIONS}
              onChange={action => setFilters({ action })}
            />
          </>
        }
        columns={[
          { header: 'Persona', render: ({ actorName }) => actorName },
          { header: 'Acción', render: ({ action }) => <ActionLabel action={action} /> },
          {
            header: 'Detalle',
            render: entry => (
              <>
                {entry.target}
                <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                  {describeDetails(entry)}
                </Typography>
              </>
            )
          },
          { header: 'IP', render: ({ ip }) => ip ?? '—' },
          {
            header: 'Fecha',
            render: ({ createdAt }) => <span style={{ whiteSpace: 'nowrap' }}>{formatDateTime(createdAt)}</span>
          }
        ]}
      />
    </>
  )
}

export default AuditView
