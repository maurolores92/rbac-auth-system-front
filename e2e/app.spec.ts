import { expect, test } from '@playwright/test'
import { enterDemo, openActions, viewAs } from './helpers'

test.beforeEach(({ page }) => enterDemo(page))

test('crea un usuario, lo busca y lo desactiva', async ({ page }) => {
  await page.getByRole('link', { name: 'Usuarios' }).click()
  await page.getByRole('button', { name: 'Nuevo usuario' }).click()
  const dialog = page.getByRole('dialog', { name: 'Nuevo usuario' })
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await expect(dialog.getByText('Ingresá el nombre')).toBeVisible()

  await dialog.getByLabel('Nombre').fill('Eva')
  await dialog.getByLabel('Apellido').fill('Sanz')
  await dialog.getByLabel('Email').fill('eva@demo.test')
  await dialog.getByLabel('Contraseña', { exact: true }).fill('clave-de-eva')
  await dialog.getByRole('combobox').click()
  await page.getByRole('option', { name: 'Soporte' }).click()
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await expect(dialog).toBeHidden()

  await page.getByRole('searchbox').fill('eva s')
  const rows = page.getByRole('table').getByRole('row')
  await expect(rows).toHaveCount(2)
  await expect(rows.nth(1)).toContainText('Soporte')

  await openActions(page, 'Eva Sanz', 'Desactivar')
  await page.getByRole('dialog').getByRole('button', { name: 'Desactivar' }).click()
  await expect(rows.nth(1)).toContainText('Inactivo')
})

test('filtra y pagina', async ({ page }) => {
  await page.getByRole('link', { name: 'Usuarios' }).click()
  await expect(page.getByText('1–10 de 13')).toBeVisible()
  await page.getByRole('button', { name: 'Página siguiente' }).click()
  await expect(page.getByText('11–13 de 13')).toBeVisible()

  await page.getByRole('combobox', { name: 'Filtrar por estado' }).click()
  await page.getByRole('option', { name: 'Inactivos' }).click()
  await expect(page.getByText('1–1 de 1')).toBeVisible()
  await expect(page.getByText('nicolas.peralta@demo.test')).toBeVisible()
})

test('crea un rol y lo compara con los demás', async ({ page }) => {
  await page.getByRole('link', { name: 'Roles y permisos' }).click()
  await page.getByRole('button', { name: 'Nuevo rol' }).click()
  const dialog = page.getByRole('dialog', { name: 'Nuevo rol' })
  await dialog.getByLabel('Nombre').fill('Ventas')
  await dialog.getByLabel('Editar usuarios').check()
  await expect(dialog.getByLabel('Ver usuarios')).toBeChecked()
  await dialog.getByRole('button', { name: 'Guardar' }).click()

  await expect(page.getByRole('listitem', { name: 'Ventas' })).toContainText('0 personas · 2 permisos')
  await expect(page.getByRole('columnheader', { name: 'Ventas' })).toBeVisible()
})

test('explica por qué no se puede eliminar un rol en uso', async ({ page }) => {
  await page.getByRole('link', { name: 'Roles y permisos' }).click()
  await openActions(page, 'Soporte', 'Eliminar')
  await page.getByRole('dialog').getByRole('button', { name: 'Eliminar' }).click()

  await expect(page.getByText('Hay 2 personas con este rol')).toBeVisible()
})

test('cada rol ve solo sus secciones y acciones', async ({ page }) => {
  await viewAs(page, 'Soporte')
  await expect(page.getByRole('link', { name: 'Auditoría' })).toBeHidden()
  await page.getByRole('link', { name: 'Usuarios' }).click()
  await expect(page.getByRole('button', { name: 'Nuevo usuario' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'Acciones de Bruno Castro' })).toBeVisible()
  // Tienen permisos que Soporte no tiene.
  await expect(page.getByRole('button', { name: 'Acciones de Lucía Ferrari' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'Acciones de Carla Núñez' })).toBeHidden()

  await page.goto('/audit')
  await expect(page.getByRole('heading', { name: 'No tenés acceso a esta sección' })).toBeVisible()
})

test('los cambios quedan en la auditoría', async ({ page }) => {
  await page.getByRole('link', { name: 'Usuarios' }).click()
  await page.getByRole('searchbox').fill('paula')
  await openActions(page, 'Paula Medina', 'Editar')
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('combobox').click()
  await page.getByRole('option', { name: 'Auditoría' }).click()
  await dialog.getByRole('button', { name: 'Guardar' }).click()
  await expect(dialog).toBeHidden()

  await page.getByRole('link', { name: 'Auditoría' }).click()
  await expect(page.getByRole('row').nth(1)).toContainText('Rol: Usuario → Auditoría')
})

test('cierra las sesiones de otros dispositivos', async ({ page }) => {
  await page.getByRole('link', { name: 'Mi cuenta' }).click()
  const sessions = page.getByRole('list', { name: 'Sesiones abiertas' }).getByRole('listitem')
  await expect(sessions).toHaveCount(3)
  await page.getByRole('button', { name: 'Cerrar la sesión de Safari en iPhone' }).click()
  await expect(sessions).toHaveCount(2)
  await page.getByRole('button', { name: 'Cerrar las demás' }).click()
  await expect(sessions).toHaveCount(1)
})

test('el cambio de contraseña exige repetirla', async ({ page }) => {
  await page.goto('/account')
  await page.getByLabel('Contraseña actual', { exact: true }).fill('clave-vieja')
  await page.getByLabel('Contraseña nueva', { exact: true }).fill('clave-nueva')
  await page.getByLabel('Repetir contraseña', { exact: true }).fill('otra-clave')
  await page.getByRole('button', { name: 'Cambiar contraseña' }).click()
  await expect(page.getByText('Las contraseñas no coinciden')).toBeVisible()

  await page.getByLabel('Repetir contraseña', { exact: true }).fill('clave-nueva')
  await page.getByRole('button', { name: 'Cambiar contraseña' }).click()
  await expect(page.getByText('Contraseña actualizada')).toBeVisible()
})

test('superadmin suspende un equipo completo', async ({ page }) => {
  await viewAs(page, 'Superadmin')
  await page.getByRole('link', { name: 'Equipos' }).click()
  await page.getByRole('button', { name: 'Suspender el equipo de Ramiro Paz' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Suspender' }).click()

  await expect(page.getByRole('button', { name: 'Restablecer el equipo de Ramiro Paz' })).toBeVisible()
})

test('funciona en un celular', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.getByRole('button', { name: 'Abrir menú', exact: true }).click()
  await page.getByRole('link', { name: 'Usuarios' }).click()
  await expect(page.getByRole('heading', { name: 'Usuarios' })).toBeVisible()

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})
