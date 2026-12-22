import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Typography from '@mui/material/Typography'
import { groupPermissions, toggleGroup, togglePermission } from 'src/lib/permissions'
import type { Permission, PermissionSlug } from 'src/types'

type Props = { permissions: Permission[]; value: PermissionSlug[]; onChange: (value: PermissionSlug[]) => void }

const PermissionPicker = ({ permissions, value, onChange }: Props) => (
  <Box sx={{ display: 'grid', gap: 4 }}>
    {groupPermissions(permissions).map(group => {
      const grantable = group.permissions.filter(permission => permission.grantable)
      const selected = grantable.filter(({ slug }) => value.includes(slug)).length

      return (
        <Box
          key={group.name}
          component='fieldset'
          sx={{ m: 0, px: 4, py: 2, minWidth: 0, border: 1, borderColor: 'divider', borderRadius: 1 }}
        >
          <Typography component='legend' variant='body2' sx={{ px: 1, color: 'text.secondary' }}>
            {group.name}
          </Typography>
          {group.permissions.length > 1 && (
            <FormControlLabel
              label='Todos'
              control={
                <Checkbox
                  disabled={!grantable.length}
                  checked={selected > 0 && selected === grantable.length}
                  indeterminate={selected > 0 && selected < grantable.length}
                  onChange={() => onChange(toggleGroup(value, group))}
                  slotProps={{ input: { 'aria-label': `Todos los permisos de ${group.name}` } }}
                />
              }
            />
          )}
          <Box sx={{ display: 'grid', gridTemplateColumns: { sm: '1fr 1fr' } }}>
            {group.permissions.map(({ slug, name, grantable: enabled }) => (
              <FormControlLabel
                key={slug}
                label={name}
                disabled={!enabled}
                control={
                  <Checkbox
                    checked={value.includes(slug)}
                    onChange={() => onChange(togglePermission(value, slug, group))}
                  />
                }
              />
            ))}
          </Box>
        </Box>
      )
    })}
  </Box>
)

export default PermissionPicker
