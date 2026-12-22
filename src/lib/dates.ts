const dateFormat = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric' })
const dateTimeFormat = new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium', timeStyle: 'short', hour12: false })
const relativeFormat = new Intl.RelativeTimeFormat('es-AR', { numeric: 'auto' })

const UNITS: [unit: Intl.RelativeTimeFormatUnit, seconds: number][] = [
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60]
]

export const formatDate = (date: string) => dateFormat.format(new Date(date))

export const formatDateTime = (date: string) => dateTimeFormat.format(new Date(date))

/** "hace 2 horas", "ayer". Después de una semana muestra la fecha. */
export const formatRelative = (date: string, now = Date.now()) => {
  const seconds = Math.round((new Date(date).getTime() - now) / 1000)
  if (Math.abs(seconds) > 7 * 86_400) return formatDate(date)

  const match = UNITS.find(([, size]) => Math.abs(seconds) >= size)

  return match ? relativeFormat.format(Math.round(seconds / match[1]), match[0]) : 'recién'
}
