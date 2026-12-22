import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import Icon from 'src/@core/components/icon'
import ActionsMenu, { type MenuAction } from 'src/components/ActionsMenu'
import Can from 'src/components/Can'
import ConfirmDialog from 'src/components/ConfirmDialog'
import DataTable from 'src/components/DataTable'
import PageHeader from 'src/components/PageHeader'
import PersonCell from 'src/components/PersonCell'
import QueryError from 'src/components/QueryError'
import RoleChip from 'src/components/RoleChip'
import SearchField from 'src/components/SearchField'
import SelectFilter from 'src/components/SelectFilter'
import StatusChip from 'src/components/StatusChip'
import { useAuth } from 'src/context/AuthContext'
import { usePagedList } from 'src/hooks/usePagedList'
import { usePermission } from 'src/hooks/usePermission'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { formatDateTime, formatRelative } from 'src/lib/dates'
import { getFullName } from 'src/lib/people'
import { getAssignableRoles } from 'src/lib/permissions'
import { rolesQuery } from 'src/queries/access'
import { usersApi, type UserFilters, type UserInput } from 'src/services/api'
import type { User } from 'src/types'
import ResetPasswordDialog from './ResetPasswordDialog'
import UserDialog from './UserDialog'

type DialogState = { type: 'create' } | { type: 'edit' | 'disable' | 'password' | 'delete'; user: User }

const NO_FILTERS: UserFilters = { search: '', roleId: '', isActive: '' }

const UsersView = () => {
  const { user: me } = useAuth()
  const can = usePermission()
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const { data: roles = [] } = useQuery(rolesQuery())
  const { rows, error, refetch, filters, setFilters, pagination } = usePagedList({
    key: 'users',
    fetch: usersApi.list,
    filters: NO_FILTERS
  })

  const closeDialog = () => setDialog(null)
  const save = useToastMutation({
    mutationFn: ({ user, input, password }: { user?: User; input: UserInput; password: string }) =>
      user ? usersApi.update(user.id, input) : usersApi.create({ ...input, password }),
    onSuccess: closeDialog,
    successMessage: 'Usuario guardado',
    errorMessage: 'No se pudo guardar el usuario'
  })
  const setActive = useToastMutation({
    mutationFn: ({ id, isActive }: Pick<User, 'id' | 'isActive'>) => usersApi.setActive(id, isActive),
    onSuccess: closeDialog,
    successMessage: 'Estado actualizado',
    errorMessage: 'No se pudo cambiar el estado'
  })
  const resetPassword = useToastMutation({
    mutationFn: ({ id, password }: { id: number; password: string }) => usersApi.resetPassword(id, password),
    onSuccess: closeDialog,
    successMessage: 'Contraseña restablecida',
    errorMessage: 'No se pudo restablecer la contraseña'
  })
  const remove = useToastMutation({
    mutationFn: usersApi.remove,
    onSuccess: closeDialog,
    successMessage: 'Usuario eliminado',
    errorMessage: 'No se pudo eliminar el usuario'
  })

  const getActions = (user: User): MenuAction[] => {
    const isMe = user.id === me?.id
    // Nadie modifica a quien administra ni a alguien con permisos que no tiene.
    const theirs = roles.find(({ id }) => id === user.role?.id)?.permissions ?? []
    if (!isMe && (user.isAdmin || !theirs.every(can))) return []
    const actions: (MenuAction | false)[] = [
      can('edit-users') && {
        label: 'Editar',
        icon: 'tabler:pencil',
        onClick: () => setDialog({ type: 'edit', user })
      },
      !isMe &&
        can('reset-passwords') && {
          label: 'Restablecer contraseña',
          icon: 'tabler:key',
          onClick: () => setDialog({ type: 'password', user })
        },
      !isMe &&
        can('disable-users') &&
        (user.isActive
          ? { label: 'Desactivar', icon: 'tabler:user-off', onClick: () => setDialog({ type: 'disable', user }) }
          : {
              label: 'Activar',
              icon: 'tabler:user-check',
              onClick: () => setActive.mutate({ id: user.id, isActive: true })
            }),
      !isMe &&
        can('delete-users') && {
          label: 'Eliminar',
          icon: 'tabler:trash',
          onClick: () => setDialog({ type: 'delete', user }),
          danger: true
        }
    ]

    return actions.filter(action => action !== false)
  }

  if (error) return <QueryError error={error} onRetry={refetch} />

  return (
    <>
      <PageHeader
        title='Usuarios'
        subtitle='Las personas de tu equipo y lo que puede hacer cada una.'
        actions={
          <Can permission='create-users'>
            <Button
              variant='contained'
              startIcon={<Icon icon='tabler:plus' />}
              onClick={() => setDialog({ type: 'create' })}
            >
              Nuevo usuario
            </Button>
          </Can>
        }
      />
      <DataTable
        label='Usuarios'
        rows={rows}
        pagination={pagination}
        emptyText='No encontramos usuarios con esos filtros'
        filters={
          <>
            <SearchField label='Buscar por nombre o email' onSearch={search => setFilters({ search })} />
            <SelectFilter
              label='Filtrar por rol'
              allLabel='Todos los roles'
              value={String(filters.roleId)}
              options={roles.map(({ id, name }) => ({ value: String(id), label: name }))}
              onChange={value => setFilters({ roleId: value && Number(value) })}
            />
            <SelectFilter
              label='Filtrar por estado'
              allLabel='Todos los estados'
              value={filters.isActive === '' ? '' : filters.isActive ? 'active' : 'inactive'}
              options={[
                { value: 'active', label: 'Activos' },
                { value: 'inactive', label: 'Inactivos' }
              ]}
              onChange={value => setFilters({ isActive: value && value === 'active' })}
            />
          </>
        }
        columns={[
          {
            header: 'Persona',
            render: user => (
              <PersonCell
                id={user.id}
                name={getFullName(user)}
                secondary={user.email}
                badge={user.id === me?.id && <Chip size='small' color='primary' variant='outlined' label='Vos' />}
              />
            )
          },
          { header: 'Rol', render: ({ role }) => (role ? <RoleChip role={role} /> : 'Sin rol') },
          { header: 'Estado', render: ({ isActive }) => <StatusChip isActive={isActive} /> },
          {
            header: 'Último ingreso',
            render: ({ lastLoginAt }) =>
              lastLoginAt ? (
                <Tooltip describeChild title={formatDateTime(lastLoginAt)}>
                  <span>{formatRelative(lastLoginAt)}</span>
                </Tooltip>
              ) : (
                'Nunca'
              )
          },
          {
            header: 'Acciones',
            align: 'right',
            render: user => <ActionsMenu label={`Acciones de ${getFullName(user)}`} actions={getActions(user)} />
          }
        ]}
      />

      {(dialog?.type === 'create' || dialog?.type === 'edit') && (
        <UserDialog
          user={dialog.type === 'edit' ? dialog.user : undefined}
          roles={getAssignableRoles(roles, me?.permissions)}
          canChangeRole={dialog.type === 'create' || (!dialog.user.isAdmin && dialog.user.id !== me?.id)}
          loading={save.isPending}
          onSubmit={(input, password) =>
            save.mutate({ user: dialog.type === 'edit' ? dialog.user : undefined, input, password })
          }
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'password' && (
        <ResetPasswordDialog
          name={getFullName(dialog.user)}
          loading={resetPassword.isPending}
          onSubmit={password => resetPassword.mutate({ id: dialog.user.id, password })}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'disable' && (
        <ConfirmDialog
          title='¿Desactivar el usuario?'
          description={`${getFullName(dialog.user)} va a quedar afuera en el momento. Podés volver a activarlo cuando quieras.`}
          confirmLabel='Desactivar'
          loading={setActive.isPending}
          onConfirm={() => setActive.mutate({ id: dialog.user.id, isActive: false })}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <ConfirmDialog
          title='¿Eliminar el usuario?'
          description={`${getFullName(dialog.user)} va a perder el acceso. No se puede deshacer.`}
          confirmLabel='Eliminar'
          loading={remove.isPending}
          onConfirm={() => remove.mutate(dialog.user.id)}
          onClose={closeDialog}
        />
      )}
    </>
  )
}

export default UsersView
