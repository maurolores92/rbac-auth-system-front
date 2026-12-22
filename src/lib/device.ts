// El orden importa: Edge y Opera también dicen "Chrome", y Chrome también dice "Safari".
const BROWSERS: [name: string, pattern: RegExp][] = [
  ['Edge', /Edg/],
  ['Opera', /OPR/],
  ['Firefox', /Firefox|FxiOS/],
  ['Chrome', /Chrome|CriOS/],
  ['Safari', /Safari/]
]
const SYSTEMS: [name: string, pattern: RegExp][] = [
  ['iPhone', /iPhone/],
  ['iPad', /iPad/],
  ['Android', /Android/],
  ['Windows', /Windows/],
  ['macOS', /Mac OS/],
  ['Linux', /Linux/]
]

const find = (options: [string, RegExp][], text: string) => options.find(([, pattern]) => pattern.test(text))?.[0]

/** "Chrome en Windows", a partir del user agent. */
export const describeDevice = (userAgent: string | null) => {
  const browser = find(BROWSERS, userAgent ?? '')
  const system = find(SYSTEMS, userAgent ?? '')

  return {
    name: [browser, system].filter(Boolean).join(' en ') || 'Dispositivo desconocido',
    isMobile: /Mobile|Android|iPhone|iPad/.test(userAgent ?? '')
  }
}
