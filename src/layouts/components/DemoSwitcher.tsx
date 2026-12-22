import Button from '@mui/material/Button'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Tooltip from '@mui/material/Tooltip'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import Icon from 'src/@core/components/icon'
import { useAuth } from 'src/context/AuthContext'
import { getFullName } from 'src/lib/people'
import type { User } from 'src/types'

/** En la demo permite probar la aplicación con los permisos de distintas personas. */
const DemoSwitcher = () => {
  const { user, reloadUser } = useAuth()
  const queryClient = useQueryClient()
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [people, setPeople] = useState<User[]>([])

  const open = async (target: HTMLElement) => {
    const { getDemoPeople } = await import('src/demo/people')
    setPeople(getDemoPeople())
    setAnchorEl(target)
  }

  const change = async (id: number) => {
    const { switchDemoPerson } = await import('src/demo/people')
    switchDemoPerson(id)
    setAnchorEl(null)
    await reloadUser()
    await queryClient.resetQueries()
  }

  return (
    <>
      <Tooltip describeChild title='Modo demo: probá la aplicación con distintos permisos'>
        <Button
          size='small'
          color='warning'
          variant='outlined'
          aria-haspopup='true'
          aria-expanded={Boolean(anchorEl)}
          endIcon={<Icon icon='tabler:chevron-down' />}
          onClick={event => void open(event.currentTarget)}
        >
          Ver como: {user?.role?.name ?? 'Sin rol'}
        </Button>
      </Tooltip>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        {people.map(person => (
          <MenuItem key={person.id} selected={person.id === user?.id} onClick={() => void change(person.id)}>
            <ListItemText primary={person.role?.name ?? 'Sin rol'} secondary={getFullName(person)} />
          </MenuItem>
        ))}
      </Menu>
    </>
  )
}

export default DemoSwitcher
