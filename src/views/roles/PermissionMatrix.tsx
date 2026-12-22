import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import { Fragment } from 'react'
import Icon from 'src/@core/components/icon'
import { groupPermissions } from 'src/lib/permissions'
import type { Permission, Role } from 'src/types'

/** Compara de un vistazo qué puede hacer cada rol. */
const PermissionMatrix = ({ roles, permissions }: { roles: Role[]; permissions: Permission[] }) => (
  <Card>
    <CardHeader
      title='Comparación de permisos'
      subheader='Qué puede hacer cada rol.'
      slotProps={{ title: { component: 'h2' } }}
    />
    <TableContainer>
      <Table size='small' aria-label='Permisos por rol'>
        <TableHead>
          <TableRow>
            <TableCell>Permiso</TableCell>
            {roles.map(({ id, name }) => (
              <TableCell key={id} align='center'>
                {name}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {groupPermissions(permissions).map(group => (
            <Fragment key={group.name}>
              <TableRow>
                <TableCell
                  component='th'
                  scope='rowgroup'
                  colSpan={roles.length + 1}
                  sx={{ fontWeight: 600, bgcolor: 'action.hover' }}
                >
                  {group.name}
                </TableCell>
              </TableRow>
              {group.permissions.map(({ slug, name }) => (
                <TableRow key={slug} hover>
                  <TableCell component='th' scope='row' sx={{ whiteSpace: 'nowrap' }}>
                    {name}
                  </TableCell>
                  {roles.map(role => {
                    const granted = role.permissions.includes(slug)

                    return (
                      <TableCell key={role.id} align='center' aria-label={granted ? 'Sí' : 'No'}>
                        <Box component='span' sx={{ color: granted ? 'success.main' : 'text.disabled' }}>
                          <Icon icon={granted ? 'tabler:check' : 'tabler:minus'} fontSize='1.125rem' />
                        </Box>
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))}
            </Fragment>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  </Card>
)

export default PermissionMatrix
