import { zodResolver } from '@hookform/resolvers/zod'
import Typography from '@mui/material/Typography'
import { useForm } from 'react-hook-form'
import FormDialog from 'src/components/FormDialog'
import { newPassword } from 'src/lib/schemas'
import PasswordField from 'src/views/auth/PasswordField'
import { z } from 'zod'

const schema = z.object({ password: newPassword })

type Props = { name: string; loading: boolean; onSubmit: (password: string) => void; onClose: () => void }

const ResetPasswordDialog = ({ name, loading, onSubmit, onClose }: Props) => {
  const { control, handleSubmit } = useForm({ resolver: zodResolver(schema), defaultValues: { password: '' } })

  return (
    <FormDialog
      title='Restablecer contraseña'
      maxWidth='xs'
      loading={loading}
      onClose={onClose}
      onSubmit={handleSubmit(({ password }) => onSubmit(password))}
    >
      <Typography sx={{ color: 'text.secondary' }}>
        Se van a cerrar todas las sesiones de {name}. Pasale la contraseña nueva por un medio seguro.
      </Typography>
      <PasswordField
        name='password'
        control={control}
        label='Contraseña nueva'
        autoComplete='new-password'
        helperText='Al menos 8 caracteres'
        autoFocus
      />
    </FormDialog>
  )
}

export default ResetPasswordDialog
