import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import type { ReactNode } from 'react'
import UserAvatar from './UserAvatar'

type Props = { id: number; name: string; secondary: string; badge?: ReactNode }

/** Avatar con el nombre y un dato debajo. */
const PersonCell = ({ id, name, secondary, badge }: Props) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
    <UserAvatar user={{ id, name }} size={36} />
    <div>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Typography sx={{ fontWeight: 500 }}>{name}</Typography>
        {badge}
      </Box>
      <Typography variant='body2' sx={{ color: 'text.secondary' }}>
        {secondary}
      </Typography>
    </div>
  </Box>
)

export default PersonCell
