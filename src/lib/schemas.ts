import { z } from 'zod'

/** Mismas reglas que la API, para avisar antes de enviar. */
export const requiredText = (message: string, max = 100) =>
  z.string().trim().min(1, message).max(max, `Usá ${max} caracteres como máximo`)

export const email = z.string().trim().pipe(z.email('Ingresá un email válido'))

export const phone = z.string().trim().max(40, 'Usá 40 caracteres como máximo')

export const newPassword = z.string().min(8, 'Usá al menos 8 caracteres').max(72, 'Usá 72 caracteres como máximo')
