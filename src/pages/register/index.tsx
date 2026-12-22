import { zodResolver } from '@hookform/resolvers/zod'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import MuiLink from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import FormAlert from 'src/components/FormAlert'
import FormField from 'src/components/FormField'
import { HAS_BACKEND } from 'src/configs/env'
import { useAuth } from 'src/context/AuthContext'
import { email, newPassword, phone, requiredText } from 'src/lib/schemas'
import { getErrorMessage } from 'src/services/http'
import type { AppPage } from 'src/types/page'
import AuthLayout from 'src/views/auth/AuthLayout'
import DemoButton from 'src/views/auth/DemoButton'
import PasswordField from 'src/views/auth/PasswordField'
import { z } from 'zod'

const schema = z.object({
  name: requiredText('Ingresá tu nombre'),
  lastName: requiredText('Ingresá tu apellido'),
  email,
  phone,
  password: newPassword
})

const RegisterPage: AppPage = () => {
  const { register } = useAuth()
  const { control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', lastName: '', email: '', phone: '', password: '' }
  })

  const onSubmit = handleSubmit(async values => {
    try {
      await register({ ...values, phone: values.phone || undefined })
    } catch (error) {
      setError('root', { message: getErrorMessage(error, 'No pudimos crear la cuenta. Intentá de nuevo.') })
    }
  })

  return (
    <AuthLayout
      illustration='register'
      title='Creá tu cuenta'
      subtitle='Vas a administrar un equipo nuevo, con sus usuarios y roles.'
    >
      {HAS_BACKEND ? (
        <Box component='form' noValidate onSubmit={onSubmit} sx={{ display: 'grid', gap: 4 }}>
          <FormAlert message={formState.errors.root?.message} />
          <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { sm: '1fr 1fr' } }}>
            <FormField name='name' control={control} label='Nombre' autoComplete='given-name' />
            <FormField name='lastName' control={control} label='Apellido' autoComplete='family-name' />
          </Box>
          <FormField name='email' control={control} label='Email' type='email' autoComplete='email' />
          <FormField name='phone' control={control} label='Teléfono (opcional)' type='tel' autoComplete='tel' />
          <PasswordField
            name='password'
            control={control}
            label='Contraseña'
            autoComplete='new-password'
            helperText='Al menos 8 caracteres'
          />
          <Button fullWidth type='submit' variant='contained' loading={formState.isSubmitting}>
            Crear cuenta
          </Button>
        </Box>
      ) : (
        <Alert severity='info'>El registro necesita un backend configurado. Podés usar la demo.</Alert>
      )}
      <Typography sx={{ mt: 4, textAlign: 'center', color: 'text.secondary' }}>
        ¿Ya tenés cuenta?{' '}
        <MuiLink component={Link} href='/login'>
          Iniciá sesión
        </MuiLink>
      </Typography>
      <DemoButton />
    </AuthLayout>
  )
}

RegisterPage.access = 'guest'
RegisterPage.title = 'Crear cuenta'
RegisterPage.getLayout = page => <BlankLayout>{page}</BlankLayout>

export default RegisterPage
