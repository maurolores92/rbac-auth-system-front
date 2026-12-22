import { zodResolver } from '@hookform/resolvers/zod'
import Box from '@mui/material/Box'
import MenuItem from '@mui/material/MenuItem'
import { useForm } from 'react-hook-form'
import FormDialog from 'src/components/FormDialog'
import FormField from 'src/components/FormField'
import { email, newPassword, phone, requiredText } from 'src/lib/schemas'
import type { UserInput } from 'src/services/api'
import type { RoleSummary, User } from 'src/types'
import PasswordField from 'src/views/auth/PasswordField'
import { z } from 'zod'

const editSchema = z.object({
  name: requiredText('Ingresá el nombre'),
  lastName: requiredText('Ingresá el apellido'),
  email,
  phone,
  roleId: z.string(),
  password: z.string()
})
const createSchema = editSchema.extend({ password: newPassword })

type Props = {
  user?: User
  /** Roles que se le pueden dar. */
  roles: RoleSummary[]
  /** Nadie cambia su propio rol ni el de quien administra. */
  canChangeRole: boolean
  loading: boolean
  onSubmit: (input: UserInput, password: string) => void
  onClose: () => void
}

const UserDialog = ({ user, roles, canChangeRole, loading, onSubmit, onClose }: Props) => {
  const current = user?.role
  const options = current && !roles.some(({ id }) => id === current.id) ? [current, ...roles] : roles
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(user ? editSchema : createSchema),
    defaultValues: {
      name: user?.name ?? '',
      lastName: user?.lastName ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      roleId: current ? String(current.id) : '',
      password: ''
    }
  })

  return (
    <FormDialog
      title={user ? 'Editar usuario' : 'Nuevo usuario'}
      loading={loading}
      onClose={onClose}
      onSubmit={handleSubmit(({ password, roleId, ...values }) =>
        onSubmit({ ...values, phone: values.phone || null, roleId: Number(roleId) || null }, password)
      )}
    >
      <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { sm: '1fr 1fr' } }}>
        <FormField name='name' control={control} label='Nombre' autoFocus />
        <FormField name='lastName' control={control} label='Apellido' />
        <FormField name='email' control={control} label='Email' type='email' />
        <FormField name='phone' control={control} label='Teléfono (opcional)' type='tel' />
      </Box>
      {!user && (
        <PasswordField
          name='password'
          control={control}
          label='Contraseña'
          autoComplete='new-password'
          helperText='Al menos 8 caracteres. La persona la puede cambiar desde su cuenta.'
        />
      )}
      <FormField
        select
        name='roleId'
        control={control}
        label='Rol'
        disabled={!canChangeRole}
        helperText='Sin un rol puede entrar, pero no ve ninguna sección.'
        slotProps={{ select: { displayEmpty: true } }}
      >
        <MenuItem value=''>Sin rol</MenuItem>
        {options.map(role => (
          <MenuItem key={role.id} value={String(role.id)}>
            {role.name}
          </MenuItem>
        ))}
      </FormField>
    </FormDialog>
  )
}

export default UserDialog
