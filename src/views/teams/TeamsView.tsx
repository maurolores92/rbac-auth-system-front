import Button from '@mui/material/Button'
import { useState } from 'react'
import ConfirmDialog from 'src/components/ConfirmDialog'
import DataTable from 'src/components/DataTable'
import PageHeader from 'src/components/PageHeader'
import PersonCell from 'src/components/PersonCell'
import QueryError from 'src/components/QueryError'
import SearchField from 'src/components/SearchField'
import StatusChip from 'src/components/StatusChip'
import { useAuth } from 'src/context/AuthContext'
import { usePagedList } from 'src/hooks/usePagedList'
import { usePermission } from 'src/hooks/usePermission'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { formatDate } from 'src/lib/dates'
import { teamsApi } from 'src/services/api'
import type { Team } from 'src/types'

const NO_FILTERS = { search: '' }

const TeamsView = () => {
  const { user } = useAuth()
  const can = usePermission()
  const [suspending, setSuspending] = useState<Team | null>(null)
  const { rows, error, refetch, setFilters, pagination } = usePagedList({
    key: 'teams',
    fetch: teamsApi.list,
    filters: NO_FILTERS
  })
  const setActive = useToastMutation({
    mutationFn: ({ id, isActive }: Pick<Team, 'id' | 'isActive'>) => teamsApi.setActive(id, isActive),
    onSuccess: () => setSuspending(null),
    successMessage: 'Equipo actualizado',
    errorMessage: 'No se pudo actualizar el equipo'
  })

  if (error) return <QueryError error={error} onRetry={refetch} />

  return (
    <>
      <PageHeader title='Equipos' subtitle='Todas las cuentas de la plataforma. Cada equipo ve solo sus datos.' />
      <DataTable
        label='Equipos'
        rows={rows}
        pagination={pagination}
        emptyText='No encontramos equipos'
        filters={<SearchField label='Buscar por nombre o email' onSearch={search => setFilters({ search })} />}
        columns={[
          {
            header: 'Quien administra',
            render: ({ id, owner, email }) => <PersonCell id={id} name={owner} secondary={email} />
          },
          { header: 'Personas', render: ({ members }) => members },
          { header: 'Desde', render: ({ createdAt }) => formatDate(createdAt) },
          {
            header: 'Estado',
            render: ({ isActive }) => <StatusChip isActive={isActive} labels={['Activo', 'Suspendido']} />
          },
          {
            header: 'Acciones',
            align: 'right',
            render: team =>
              can('manage-teams') && team.id !== user?.tenantId ? (
                <Button
                  size='small'
                  color={team.isActive ? 'error' : 'primary'}
                  aria-label={`${team.isActive ? 'Suspender' : 'Restablecer'} el equipo de ${team.owner}`}
                  onClick={() =>
                    team.isActive ? setSuspending(team) : setActive.mutate({ id: team.id, isActive: true })
                  }
                >
                  {team.isActive ? 'Suspender' : 'Restablecer'}
                </Button>
              ) : null
          }
        ]}
      />
      {suspending && (
        <ConfirmDialog
          title='¿Suspender el equipo?'
          description={`Nadie del equipo de ${suspending.owner} va a poder entrar. Sus datos se conservan.`}
          confirmLabel='Suspender'
          loading={setActive.isPending}
          onConfirm={() => setActive.mutate({ id: suspending.id, isActive: false })}
          onClose={() => setSuspending(null)}
        />
      )}
    </>
  )
}

export default TeamsView
