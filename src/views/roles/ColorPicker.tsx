import Box from '@mui/material/Box'
import FormLabel from '@mui/material/FormLabel'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import Icon from 'src/@core/components/icon'

const COLORS: [hex: string, name: string][] = [
  ['#7367F0', 'Violeta'],
  ['#0E7490', 'Celeste'],
  ['#1E9E5A', 'Verde'],
  ['#B45309', 'Ámbar'],
  ['#C2410C', 'Naranja'],
  ['#BE185D', 'Rosa'],
  ['#475569', 'Gris']
]

export const DEFAULT_COLOR = COLORS[0][0]

const Swatch = ({ color, checked = false }: { color: string; checked?: boolean }) => (
  <Box
    sx={{
      width: 28,
      height: 28,
      display: 'grid',
      placeItems: 'center',
      borderRadius: '50%',
      bgcolor: color,
      color: '#fff'
    }}
  >
    {checked && <Icon icon='tabler:check' fontSize='1rem' />}
  </Box>
)

const ColorPicker = ({ value, onChange }: { value: string; onChange: (color: string) => void }) => {
  const isPreset = COLORS.some(([hex]) => hex.toLowerCase() === value.toLowerCase())
  const options = isPreset ? COLORS : [[value, 'Actual'], ...COLORS]

  return (
    <div>
      <FormLabel id='role-color'>Color</FormLabel>
      <RadioGroup row aria-labelledby='role-color' value={value} onChange={(_event, color) => onChange(color)}>
        {options.map(([hex, name]) => (
          <Radio
            key={hex}
            value={hex}
            icon={<Swatch color={hex} />}
            checkedIcon={<Swatch color={hex} checked />}
            slotProps={{ input: { 'aria-label': name } }}
          />
        ))}
      </RadioGroup>
    </div>
  )
}

export default ColorPicker
