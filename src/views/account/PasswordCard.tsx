import { zodResolver } from '@hookform/resolvers/zod'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import { useForm } from 'react-hook-form'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { newPassword } from 'src/lib/schemas'
import { authApi } from 'src/services/api'
import PasswordField from 'src/views/auth/PasswordField'
import { z } from 'zod'

const schema = z
  .object({ currentPassword: z.string().min(1, 'Ingresá tu contraseña actual'), newPassword, repeat: z.string() })
  .refine(values => values.repeat === values.newPassword, { path: ['repeat'], message: 'Las contraseñas no coinciden' })

const PasswordCard = () => {
  const { control, handleSubmit, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '', repeat: '' }
  })
  const change = useToastMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => reset(),
    successMessage: 'Contraseña actualizada. Cerramos tus otras sesiones.',
    errorMessage: 'No se pudo cambiar la contraseña'
  })

  return (
    <Card>
      <CardHeader
        title='Cambiar contraseña'
        subheader='Al cambiarla se cierran tus sesiones en otros dispositivos.'
        slotProps={{ title: { component: 'h2' } }}
      />
      <CardContent>
        <Box
          component='form'
          noValidate
          sx={{ display: 'grid', gap: 4 }}
          onSubmit={handleSubmit(({ repeat: _repeat, ...input }) => change.mutate(input))}
        >
          <PasswordField
            name='currentPassword'
            control={control}
            label='Contraseña actual'
            autoComplete='current-password'
          />
          <PasswordField
            name='newPassword'
            control={control}
            label='Contraseña nueva'
            autoComplete='new-password'
            helperText='Al menos 8 caracteres'
          />
          <PasswordField name='repeat' control={control} label='Repetir contraseña' autoComplete='new-password' />
          <Button type='submit' variant='contained' loading={change.isPending} sx={{ justifySelf: 'start' }}>
            Cambiar contraseña
          </Button>
        </Box>
      </CardContent>
    </Card>
  )
}

export default PasswordCard
