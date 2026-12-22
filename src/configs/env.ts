/**
 * Única puerta de entrada a las variables de entorno.
 * Todo lo que empieza con NEXT_PUBLIC_ viaja al navegador: nunca poner secretos acá.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '')

/** Sin backend configurado, la aplicación funciona solo en modo demo. */
export const HAS_BACKEND = API_URL.length > 0
