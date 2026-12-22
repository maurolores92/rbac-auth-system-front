import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import LinearProgress from '@mui/material/LinearProgress'
import Typography from '@mui/material/Typography'
import { useQuery } from '@tanstack/react-query'
import { rolesQuery } from 'src/queries/access'

const RoleDistribution = () => {
  const { data: roles = [] } = useQuery(rolesQuery())
  const used = roles.filter(({ members }) => members > 0).sort((a, b) => b.members - a.members)
  const max = used[0]?.members ?? 1

  return (
    <Card>
      <CardHeader title='Personas por rol' slotProps={{ title: { component: 'h2' } }} />
      <CardContent sx={{ pt: 0, display: 'grid', gap: 4 }}>
        {used.map(({ id, name, color, members }) => (
          <div key={id}>
            <Box sx={{ mb: 1.5, display: 'flex', justifyContent: 'space-between', gap: 3 }}>
              <Typography noWrap>{name}</Typography>
              <Typography sx={{ color: 'text.secondary' }}>{members}</Typography>
            </Box>
            <LinearProgress
              variant='determinate'
              value={(members / max) * 100}
              aria-label={`Personas con el rol ${name}`}
              sx={{
                height: 8,
                borderRadius: 4,
                bgcolor: 'action.hover',
                '& .MuiLinearProgress-bar': { bgcolor: color ?? 'text.disabled' }
              }}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

export default RoleDistribution
