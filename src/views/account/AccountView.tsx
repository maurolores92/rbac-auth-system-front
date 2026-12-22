import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import PageHeader from 'src/components/PageHeader'
import RoleChip from 'src/components/RoleChip'
import UserAvatar from 'src/components/UserAvatar'
import { useAuth } from 'src/context/AuthContext'
import { getFullName } from 'src/lib/people'
import PasswordCard from './PasswordCard'
import SessionsCard from './SessionsCard'

const AccountView = () => {
  const { user } = useAuth()
  if (!user) return null

  return (
    <>
      <PageHeader title='Mi cuenta' subtitle='Tu contraseña y los dispositivos donde iniciaste sesión.' />
      <Card sx={{ mb: 5, p: 6, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4 }}>
        <UserAvatar user={user} size={56} />
        <Box sx={{ flex: 1, minWidth: 180 }}>
          <Typography variant='h6' component='p'>
            {getFullName(user)}
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>
            {[user.email, user.phone].filter(Boolean).join(' · ')}
          </Typography>
        </Box>
        {user.role ? <RoleChip role={user.role} /> : <Typography>Sin rol</Typography>}
      </Card>
      <Box sx={{ display: 'grid', gap: 5, alignItems: 'start', gridTemplateColumns: { lg: '1fr 1fr' } }}>
        <PasswordCard />
        <SessionsCard />
      </Box>
    </>
  )
}

export default AccountView
