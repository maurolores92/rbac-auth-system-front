import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Skeleton from '@mui/material/Skeleton'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import Icon from 'src/@core/components/icon'
import type { MenuAction } from 'src/components/ActionsMenu'
import Can from 'src/components/Can'
import ConfirmDialog from 'src/components/ConfirmDialog'
import PageHeader from 'src/components/PageHeader'
import QueryError from 'src/components/QueryError'
import { useAuth } from 'src/context/AuthContext'
import { usePermission } from 'src/hooks/usePermission'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { permissionsQuery, rolesQuery } from 'src/queries/access'
import { rolesApi, type RoleInput } from 'src/services/api'
import type { Role } from 'src/types'
import PermissionMatrix from './PermissionMatrix'
import RoleCard from './RoleCard'
import RoleDialog from './RoleDialog'

type DialogState = { type: 'create' } | { type: 'edit' | 'delete'; role: Role }

const RolesView = () => {
  const { user } = useAuth()
  const can = usePermission()
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const roles = useQuery(rolesQuery())
  const permissions = useQuery(permissionsQuery())

  const closeDialog = () => setDialog(null)
  const save = useToastMutation({
    mutationFn: ({ id, input }: { id?: number; input: RoleInput }) =>
      id ? rolesApi.update(id, input) : rolesApi.create(input),
    onSuccess: closeDialog,
    successMessage: 'Rol guardado',
    errorMessage: 'No se pudo guardar el rol'
  })
  const remove = useToastMutation({
    mutationFn: rolesApi.remove,
    onSuccess: closeDialog,
    successMessage: 'Rol eliminado',
    errorMessage: 'No se pudo eliminar el rol'
  })

  const getActions = (role: Role): MenuAction[] => {
    // No se tocan los del sistema, el propio ni los que tienen permisos que la persona no tiene.
    if (role.isGlobal || role.id === user?.role?.id || !role.permissions.every(can)) return []
    const actions: (MenuAction | false)[] = [
      can('edit-roles') && {
        label: 'Editar',
        icon: 'tabler:pencil',
        onClick: () => setDialog({ type: 'edit', role })
      },
      can('delete-roles') && {
        label: 'Eliminar',
        icon: 'tabler:trash',
        onClick: () => setDialog({ type: 'delete', role }),
        danger: true
      }
    ]

    return actions.filter(action => action !== false)
  }

  const error = roles.error ?? permissions.error
  if (error) return <QueryError error={error} onRetry={() => Promise.all([roles.refetch(), permissions.refetch()])} />

  return (
    <>
      <PageHeader
        title='Roles y permisos'
        subtitle='Un rol reúne los permisos de quienes hacen el mismo trabajo.'
        actions={
          <Can permission='create-roles'>
            <Button
              variant='contained'
              startIcon={<Icon icon='tabler:plus' />}
              onClick={() => setDialog({ type: 'create' })}
            >
              Nuevo rol
            </Button>
          </Can>
        }
      />
      {roles.data && permissions.data ? (
        <>
          <Box
            component='ul'
            aria-label='Roles'
            sx={{
              m: 0,
              mb: 6,
              p: 0,
              gap: 5,
              display: 'grid',
              listStyle: 'none',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))'
            }}
          >
            {roles.data.map(role => (
              <RoleCard key={role.id} role={role} isMine={role.id === user?.role?.id} actions={getActions(role)} />
            ))}
          </Box>
          <PermissionMatrix roles={roles.data} permissions={permissions.data} />
        </>
      ) : (
        <Skeleton variant='rounded' height={320} aria-label='Cargando roles' />
      )}

      {(dialog?.type === 'create' || dialog?.type === 'edit') && (
        <RoleDialog
          role={dialog.type === 'edit' ? dialog.role : undefined}
          permissions={permissions.data ?? []}
          loading={save.isPending}
          onSubmit={input => save.mutate({ id: dialog.type === 'edit' ? dialog.role.id : undefined, input })}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title='¿Eliminar el rol?'
          description={`Vas a eliminar "${dialog.role.name}". No se puede deshacer.`}
          confirmLabel='Eliminar'
          loading={remove.isPending}
          onConfirm={() => remove.mutate(dialog.role.id)}
          onClose={closeDialog}
        />
      )}
    </>
  )
}

export default RolesView
