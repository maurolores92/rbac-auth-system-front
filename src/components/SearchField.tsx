import InputAdornment from '@mui/material/InputAdornment'
import { useRef, useState } from 'react'
import Icon from 'src/@core/components/icon'
import CustomTextField from 'src/@core/components/mui/text-field'

const DELAY_MS = 300

type Props = { label: string; onSearch: (text: string) => void }

/** Buscador que espera a que la persona deje de escribir para no pedir una lista por letra. */
const SearchField = ({ label, onSearch }: Props) => {
  const [text, setText] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const handleChange = (value: string) => {
    setText(value)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => onSearch(value.trim()), DELAY_MS)
  }

  return (
    <CustomTextField
      type='search'
      value={text}
      placeholder={label}
      onChange={event => handleChange(event.target.value)}
      sx={{ flex: '1 1 240px', maxWidth: { sm: 360 }, '& .MuiInputBase-root': { width: '100%' } }}
      slotProps={{
        htmlInput: { 'aria-label': label, maxLength: 100 },
        input: {
          startAdornment: (
            <InputAdornment position='start'>
              <Icon icon='tabler:search' fontSize='1.125rem' />
            </InputAdornment>
          )
        }
      }}
    />
  )
}

export default SearchField
