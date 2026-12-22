import MenuItem from '@mui/material/MenuItem'
import CustomTextField from 'src/@core/components/mui/text-field'

type Props<T extends string> = {
  label: string
  /** Texto de la opción que no filtra. */
  allLabel: string
  value: T | ''
  options: { value: T; label: string }[]
  onChange: (value: T | '') => void
}

const SelectFilter = <T extends string>({ label, allLabel, value, options, onChange }: Props<T>) => (
  <CustomTextField
    select
    value={value}
    onChange={event => onChange(event.target.value as T | '')}
    sx={{
      minWidth: 190,
      flex: { xs: '1 1 190px', sm: '0 0 auto' },
      '& .MuiInputBase-root': { width: '100%' },
      '& .MuiSelect-select.MuiInputBase-input': { pr: 9 }
    }}
    slotProps={{ select: { displayEmpty: true, SelectDisplayProps: { 'aria-label': label } } }}
  >
    <MenuItem value=''>{allLabel}</MenuItem>
    {options.map(option => (
      <MenuItem key={option.value} value={option.value}>
        {option.label}
      </MenuItem>
    ))}
  </CustomTextField>
)

export default SelectFilter
