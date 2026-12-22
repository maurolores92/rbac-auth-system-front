import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Chip from '@mui/material/Chip'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Skeleton from '@mui/material/Skeleton'
import { useQuery } from '@tanstack/react-query'
import Icon from 'src/@core/components/icon'
import QueryError from 'src/components/QueryError'
import { useToastMutation } from 'src/hooks/useToastMutation'
import { formatRelative } from 'src/lib/dates'
import { describeDevice } from 'src/lib/device'
import { sessionsQuery } from 'src/queries/access'
import { authApi } from 'src/services/api'

const SessionsCard = () => {
  const { data: sessions, error, refetch } = useQuery(sessionsQuery())
  const revoke = useToastMutation({
    mutationFn: authApi.revokeSession,
    successMessage: 'Sesión cerrada',
    errorMessage: 'No se pudo cerrar la sesión'
  })
  const revokeOthers = useToastMutation({
    mutationFn: authApi.revokeOtherSessions,
    successMessage: 'Cerramos tus otras sesiones',
    errorMessage: 'No se pudieron cerrar las sesiones'
  })

  if (error) return <QueryError error={error} onRetry={refetch} />

  return (
    <Card>
      <CardHeader
        title='Sesiones abiertas'
        subheader='Si no reconocés alguna, cerrala y cambiá tu contraseña.'
        slotProps={{ title: { component: 'h2' } }}
        action={
          sessions &&
          sessions.length > 1 && (
            <Button size='small' color='error' loading={revokeOthers.isPending} onClick={() => revokeOthers.mutate()}>
              Cerrar las demás
            </Button>
          )
        }
      />
      {sessions ? (
        <List aria-label='Sesiones abiertas' sx={{ pt: 0, pb: 3 }}>
          {sessions.map(({ id, ip, userAgent, lastUsedAt, isCurrent }) => {
            const { name, isMobile } = describeDevice(userAgent)

            return (
              <ListItem
                key={id}
                sx={{ px: 6 }}
                secondaryAction={
                  isCurrent ? (
                    <Chip size='small' color='success' variant='outlined' label='Esta sesión' />
                  ) : (
                    <Button
                      size='small'
                      aria-label={`Cerrar la sesión de ${name}`}
                      disabled={revoke.isPending}
                      onClick={() => revoke.mutate(id)}
                    >
                      Cerrar
                    </Button>
                  )
                }
              >
                <ListItemIcon>
                  <Icon icon={isMobile ? 'tabler:device-mobile' : 'tabler:device-desktop'} fontSize='1.5rem' />
                </ListItemIcon>
                <ListItemText
                  primary={name}
                  secondary={[ip, `Activa ${formatRelative(lastUsedAt)}`].filter(Boolean).join(' · ')}
                />
              </ListItem>
            )
          })}
        </List>
      ) : (
        <Skeleton variant='rounded' height={120} sx={{ m: 6, mt: 0 }} aria-label='Cargando sesiones' />
      )}
    </Card>
  )
}

export default SessionsCard
