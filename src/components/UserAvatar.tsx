import Avatar from '@mui/material/Avatar'
import { getAvatarColor, getInitials } from 'src/lib/people'

type Props = { user: { id: number; name: string; lastName?: string | null }; size?: number }

/** Decorativo: siempre va junto al nombre de la persona. */
const UserAvatar = ({ user, size = 28 }: Props) => (
  <Avatar
    aria-hidden
    sx={{ width: size, height: size, fontSize: size * 0.4, bgcolor: getAvatarColor(user.id), color: '#fff' }}
  >
    {getInitials(user)}
  </Avatar>
)

export default UserAvatar
