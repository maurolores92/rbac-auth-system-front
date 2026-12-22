import Box from '@mui/material/Box'
import Icon from 'src/@core/components/icon'
import { AUDIT_ACTIONS } from 'src/lib/audit'
import type { AuditAction } from 'src/types'

const ActionLabel = ({ action }: { action: AuditAction }) => {
  const { label, icon, color } = AUDIT_ACTIONS[action]

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, whiteSpace: 'nowrap' }}>
      <Box component='span' sx={{ display: 'flex', color: `${color}.main` }}>
        <Icon icon={icon} fontSize='1.25rem' />
      </Box>
      {label}
    </Box>
  )
}

export default ActionLabel
