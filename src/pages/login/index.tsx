import { zodResolver } from '@hookform/resolvers/zod'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import MuiLink from '@mui/material/Link'
import Typography from '@mui/material/Typography'
import Link from 'next/link'
import { Controller, useForm } from 'react-hook-form'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import FormAlert from 'src/components/FormAlert'
import FormField from 'src/components/FormField'
import { HAS_BACKEND } from 'src/configs/env'
import { useAuth } from 'src/context/AuthContext'
import { email } from 'src/lib/schemas'
import { getErrorMessage } from 'src/services/http'
import type { AppPage } from 'src/types/page'
import AuthLayout from 'src/views/auth/AuthLayout'
import DemoButton from 'src/views/auth/DemoButton'
import PasswordField from 'src/views/auth/PasswordField'
import { z } from 'zod'

const schema = z.object({
  email,
  password: z.string().min(1, 'Ingresá tu contraseña'),
  remember: z.boolean()
})

const LoginPage: AppPage = () => {
  const { login } = useAuth()
  const { control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', remember: false }
  })

  const onSubmit = handleSubmit(async values => {
    try {
      await login(values)
    } catch (error) {
      setError('root', { message: getErrorMessage(error, 'No pudimos iniciar sesión. Intentá de nuevo.') })
    }
  })

  return (
    <AuthLayout
      illustration='login'
      title='Te damos la bienvenida'
      subtitle={
        HAS_BACKEND
          ? 'Ingresá para administrar los accesos de tu equipo.'
          : 'Explorá la aplicación con datos de ejemplo.'
      }
    >
      {HAS_BACKEND && (
        <>
          <Box component='form' noValidate onSubmit={onSubmit} sx={{ display: 'grid', gap: 4 }}>
            <FormAlert message={formState.errors.root?.message} />
            <FormField name='email' control={control} label='Email' type='email' autoComplete='email' />
            <PasswordField name='password' control={control} label='Contraseña' autoComplete='current-password' />
            <Controller
              name='remember'
              control={control}
              render={({ field: { value, ...field } }) => (
                <FormControlLabel
                  label='Mantener la sesión 30 días'
                  control={<Checkbox {...field} checked={value} />}
                />
              )}
            />
            <Button fullWidth type='submit' variant='contained' loading={formState.isSubmitting}>
              Iniciar sesión
            </Button>
          </Box>
          <Typography sx={{ mt: 4, textAlign: 'center', color: 'text.secondary' }}>
            ¿No tenés cuenta?{' '}
            <MuiLink component={Link} href='/register'>
              Creá una
            </MuiLink>
          </Typography>
        </>
      )}
      <DemoButton />
    </AuthLayout>
  )
}

LoginPage.access = 'guest'
LoginPage.title = 'Iniciar sesión'
LoginPage.getLayout = page => <BlankLayout>{page}</BlankLayout>

export default LoginPage
