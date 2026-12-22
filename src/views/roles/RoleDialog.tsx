import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import FormDialog from 'src/components/FormDialog'
import FormField from 'src/components/FormField'
import { requiredText } from 'src/lib/schemas'
import type { RoleInput } from 'src/services/api'
import type { Permission, PermissionSlug, Role } from 'src/types'
import { z } from 'zod'
import ColorPicker, { DEFAULT_COLOR } from './ColorPicker'
import PermissionPicker from './PermissionPicker'

const schema = z.object({
  name: requiredText('Ingresá el nombre del rol', 60),
  color: z.string(),
  permissions: z.array(z.custom<PermissionSlug>())
})

type Props = {
  role?: Role
  permissions: Permission[]
  loading: boolean
  onSubmit: (input: RoleInput) => void
  onClose: () => void
}

const RoleDialog = ({ role, permissions, loading, onSubmit, onClose }: Props) => {
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: role?.name ?? '',
      color: role?.color ?? DEFAULT_COLOR,
      permissions: role?.permissions ?? []
    }
  })

  return (
    <FormDialog
      title={role ? 'Editar rol' : 'Nuevo rol'}
      maxWidth='md'
      loading={loading}
      onClose={onClose}
      onSubmit={handleSubmit(onSubmit)}
    >
      <FormField name='name' control={control} label='Nombre' placeholder='Por ejemplo, Soporte' autoFocus />
      <Controller
        name='color'
        control={control}
        render={({ field: { value, onChange } }) => <ColorPicker value={value} onChange={onChange} />}
      />
      <Controller
        name='permissions'
        control={control}
        render={({ field: { value, onChange } }) => (
          <PermissionPicker permissions={permissions} value={value} onChange={onChange} />
        )}
      />
    </FormDialog>
  )
}

export default RoleDialog
