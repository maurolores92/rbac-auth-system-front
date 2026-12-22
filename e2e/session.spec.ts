import { expect, test } from '@playwright/test'
import { login, mockApi } from './helpers'

const home = { name: 'Hola, Lucía' }

test('recupera la sesión al recargar sin guardar el token en el navegador', async ({ page }) => {
  await mockApi(page)
  await login(page)
  await expect(page.getByRole('heading', home)).toBeVisible()

  const stored = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]))
  expect(stored).not.toContain('token-')
  await page.reload()
  await expect(page.getByRole('heading', home)).toBeVisible()
})

test('un token vencido se renueva sin que la persona lo note', async ({ page }) => {
  const { state, calls } = await mockApi(page)
  await login(page)
  await expect(page.getByRole('heading', home)).toBeVisible()

  state.token += 100
  await page.getByRole('link', { name: 'Usuarios' }).click()
  await expect(page.getByText('martin.sosa@demo.test')).toBeVisible()
  expect(calls.filter(({ path }) => path === '/auth/refresh')).toHaveLength(1)
})

test('una sesión cerrada desde otro lado lleva al login y después vuelve a la misma página', async ({ page }) => {
  const { state } = await mockApi(page)
  await login(page)
  await expect(page.getByRole('heading', home)).toBeVisible()

  state.hasCookie = false
  state.token += 100
  await page.getByRole('link', { name: 'Auditoría' }).click()
  await expect(page.getByText('Tu sesión se cerró')).toBeVisible()
  await page.getByLabel('Email').fill('lucia.ferrari@demo.test')
  await page.getByLabel('Contraseña', { exact: true }).fill('clave-de-prueba')
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
  await expect(page).toHaveURL('/audit')
})

test('avisa si los datos no son correctos', async ({ page }) => {
  await mockApi(page)
  await login(page, 'incorrecta')

  await expect(page.getByRole('alert').filter({ hasText: 'El email o la contraseña no son correctos' })).toBeVisible()
})

test('cerrar sesión invalida la cookie, y si falla lo avisa', async ({ page }) => {
  const { state } = await mockApi(page)
  await login(page)
  const logout = async () => {
    await page.getByRole('button', { name: 'Abrir menú de usuario' }).click()
    await page.getByRole('menuitem', { name: 'Cerrar sesión' }).click()
  }
  state.failLogout = true
  await logout()
  await expect(page.getByText('No pudimos cerrar la sesión')).toBeVisible()
  await expect(page.getByRole('heading', home)).toBeVisible()

  state.failLogout = false
  await logout()
  await expect(page).toHaveURL(/\/login/)
  expect(state.hasCookie).toBe(false)
})

test('quitar un permiso se nota sin volver a ingresar', async ({ page }) => {
  const { db, calls } = await mockApi(page)
  db.currentUserId = 12
  await login(page)
  await expect(page.getByText('Desactivó un usuario').or(page.getByText('Ingreso fallido')).first()).toBeVisible()

  db.roles.find(({ slug }) => slug === 'auditoria')!.permissions = ['view-users']
  await page.getByRole('link', { name: 'Auditoría' }).click()
  await expect(page.getByRole('heading', { name: 'No tenés acceso a esta sección' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Auditoría' })).toBeHidden()
  expect(calls.filter(({ path }) => path === '/auth/me')).toHaveLength(1)
})

test('no redirige a otros sitios después de ingresar', async ({ page }) => {
  await mockApi(page)
  await page.goto('/login?returnUrl=//sitio.malo')
  await page.getByLabel('Email').fill('lucia.ferrari@demo.test')
  await page.getByLabel('Contraseña', { exact: true }).fill('clave-de-prueba')
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()

  await expect(page).toHaveURL('/dashboard')
})

test('envía los encabezados de seguridad', async ({ request }) => {
  const headers = (await request.get('/login')).headers()

  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['x-powered-by']).toBeUndefined()
})
