import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import Icon from 'src/@core/components/icon'
import { AUDIT_ACTIONS } from 'src/lib/audit'
import { formatRelative } from 'src/lib/dates'
import { recentActivityQuery } from 'src/queries/access'

const RecentActivity = () => {
  const { data } = useQuery(recentActivityQuery())

  return (
    <Card>
      <CardHeader
        title='Actividad reciente'
        slotProps={{ title: { component: 'h2' } }}
        action={
          <Button component={Link} href='/audit' size='small'>
            Ver todo
          </Button>
        }
      />
      <List aria-label='Actividad reciente' sx={{ pt: 0, pb: 3 }}>
        {data?.items.map(({ id, action, actorName, target, createdAt }) => {
          const { label, icon, color } = AUDIT_ACTIONS[action]

          return (
            <ListItem key={id} sx={{ px: 6 }}>
              <ListItemIcon>
                <Box component='span' sx={{ display: 'flex', color: `${color}.main` }}>
                  <Icon icon={icon} />
                </Box>
              </ListItemIcon>
              <ListItemText
                primary={target ? `${label}: ${target}` : label}
                secondary={`${actorName} · ${formatRelative(createdAt)}`}
              />
            </ListItem>
          )
        })}
      </List>
    </Card>
  )
}

export default RecentActivity
