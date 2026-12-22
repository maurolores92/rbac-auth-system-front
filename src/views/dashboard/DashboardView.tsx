import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Skeleton from '@mui/material/Skeleton'
import Typography from '@mui/material/Typography'
import { useQuery } from '@tanstack/react-query'
import Icon from 'src/@core/components/icon'
import Can from 'src/components/Can'
import PageHeader from 'src/components/PageHeader'
import QueryError from 'src/components/QueryError'
import { useAuth } from 'src/context/AuthContext'
import { dashboardQuery } from 'src/queries/access'
import RecentActivity from './RecentActivity'
import RoleDistribution from './RoleDistribution'

const DashboardView = () => {
  const { user } = useAuth()
  const { data, error, refetch } = useQuery(dashboardQuery())

  if (error) return <QueryError error={error} onRetry={refetch} />
  if (!data) return <Skeleton variant='rounded' height={320} aria-label='Cargando panel' />

  const stats = [
    { label: `Personas activas de ${data.users}`, value: data.activeUsers, icon: 'tabler:users', color: 'primary' },
    { label: 'Roles personalizados', value: data.customRoles, icon: 'tabler:shield-lock', color: 'info' },
    { label: 'Sesiones abiertas', value: data.sessions, icon: 'tabler:devices', color: 'success' },
    {
      label: 'Ingresos fallidos en 7 días',
      value: data.failedLogins,
      icon: 'tabler:alert-triangle',
      color: data.failedLogins ? 'warning' : 'success'
    }
  ]

  return (
    <>
      <PageHeader title={`Hola, ${user?.name}`} subtitle='Así están los accesos de tu equipo.' />
      <Box sx={{ mb: 5, display: 'grid', gap: 5, gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}>
        {stats.map(({ label, value, icon, color }) => (
          <Card key={label} sx={{ p: 5, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Box sx={{ display: 'flex', color: `${color}.main` }}>
              <Icon icon={icon} fontSize='1.75rem' />
            </Box>
            <div>
              <Typography variant='h4' component='p' sx={{ fontWeight: 600 }}>
                {value}
              </Typography>
              <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                {label}
              </Typography>
            </div>
          </Card>
        ))}
      </Box>
      <Box
        sx={{
          gap: 5,
          display: 'grid',
          alignItems: 'start',
          gridTemplateColumns: { lg: 'repeat(auto-fit, minmax(400px, 1fr))' }
        }}
      >
        <Can permission='view-audit'>
          <RecentActivity />
        </Can>
        <Can permission='view-roles'>
          <RoleDistribution />
        </Can>
      </Box>
    </>
  )
}

export default DashboardView
