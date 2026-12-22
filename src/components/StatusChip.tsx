import Chip from '@mui/material/Chip'

type Props = { isActive: boolean; labels?: [active: string, inactive: string] }

const StatusChip = ({ isActive, labels = ['Activo', 'Inactivo'] }: Props) => (
  <Chip size='small' variant='outlined' color={isActive ? 'success' : 'default'} label={labels[isActive ? 0 : 1]} />
)

export default StatusChip
