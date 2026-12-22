import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import Icon from 'src/@core/components/icon'
import ActionsMenu, { type MenuAction } from 'src/components/ActionsMenu'
import type { Role } from 'src/types'

const RoleCard = ({ role, isMine, actions }: { role: Role; isMine: boolean; actions: MenuAction[] }) => (
  <Card component='li' aria-label={role.name} sx={{ p: 5, display: 'flex', flexDirection: 'column', gap: 4 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
      <Box
        sx={{ p: 2, display: 'flex', borderRadius: 1, color: '#fff', bgcolor: role.color ?? 'text.disabled' }}
        aria-hidden
      >
        <Icon icon='tabler:shield-lock' fontSize='1.25rem' />
      </Box>
      <Typography variant='h6' component='h2' sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
        {role.name}
      </Typography>
      <ActionsMenu label={`Acciones de ${role.name}`} actions={actions} />
    </Box>
    <Typography variant='body2' sx={{ color: 'text.secondary' }}>
      {role.members} {role.members === 1 ? 'persona' : 'personas'} · {role.permissions.length}{' '}
      {role.permissions.length === 1 ? 'permiso' : 'permisos'}
    </Typography>
    <Box sx={{ display: 'flex', gap: 2 }}>
      <Chip
        size='small'
        variant='outlined'
        color={role.isGlobal ? 'primary' : 'default'}
        label={role.isGlobal ? 'Del sistema' : 'Personalizado'}
      />
      {isMine && <Chip size='small' variant='outlined' color='success' label='Tu rol' />}
    </Box>
  </Card>
)

export default RoleCard
