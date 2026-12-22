import { useTheme } from '@mui/material/styles'

const BrandLogo = ({ size = 32 }: { size?: number }) => {
  const { palette } = useTheme()

  return (
    <svg width={size} height={size} viewBox='0 0 32 32' aria-hidden='true'>
      <rect width='32' height='32' rx='8' fill={palette.primary.main} />
      <path d='M16 6l8 3v6.5c0 5-3.3 8.8-8 10.5-4.7-1.7-8-5.5-8-10.5V9z' fill='#fff' fillOpacity='.95' />
      <circle cx='16' cy='14' r='2.5' fill={palette.primary.main} />
      <path d='M14.9 15.5h2.200l.7 4.5h-3.600z' fill={palette.primary.main} />
    </svg>
  )
}

export default BrandLogo
