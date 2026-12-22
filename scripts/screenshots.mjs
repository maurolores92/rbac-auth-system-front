/**
 * Regenera las capturas del README usando el modo demo.
 * Uso: `npm run build && npm start` en una terminal y `npm run screenshots` en otra.
 */
import { chromium } from '@playwright/test'

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000'
const OUTPUT = process.env.OUTPUT ?? 'docs'

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome' })

const capture = async (mode, viewport, { login, pages }) => {
  const context = await browser.newContext({ viewport, locale: 'es-AR', reducedMotion: 'reduce' })
  await context.addInitScript(value => {
    localStorage.setItem(
      'settings',
      JSON.stringify({
        mode: value,
        themeColor: 'primary',
        skin: 'default',
        direction: 'ltr',
        contentWidth: 'full',
        navCollapsed: false,
        appBarBlur: true,
        verticalNavToggleType: 'accordion'
      })
    )
  }, mode)
  const page = await context.newPage()
  page.on('console', message => message.type() === 'error' && console.log(`[${mode}] ${message.text()}`))
  page.on('pageerror', error => console.log(`[${mode}] ${error.message}`))

  const shot = async name => {
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(500)
    await page.screenshot({ path: `${OUTPUT}/${name}.png` })
  }

  await page.goto(`${BASE_URL}/login`)
  if (login) await shot(login)
  await page.getByRole('button', { name: 'Probar la demo' }).click()
  await page.getByRole('heading', { name: 'Hola, Lucía' }).waitFor()
  for (const [path, name, prepare] of pages) {
    await page.goto(`${BASE_URL}${path}`)
    await page.getByRole('heading', { level: 1 }).waitFor()
    await prepare?.(page)
    await shot(name)
  }
  await context.close()
}

const openRoleDialog = async page => {
  await page.getByRole('button', { name: 'Acciones de Soporte' }).click()
  await page.getByRole('menuitem', { name: 'Editar' }).click()
  await page.getByRole('dialog').waitFor()
}

const desktop = { width: 1440, height: 860 }
await Promise.all([
  capture('light', desktop, {
    login: 'login',
    pages: [
      ['/dashboard', 'panel'],
      ['/users', 'usuarios'],
      ['/roles', 'roles'],
      ['/roles', 'rol', openRoleDialog],
      ['/account', 'cuenta']
    ]
  }),
  capture('dark', desktop, { pages: [['/audit', 'auditoria']] }),
  capture('dark', { width: 390, height: 800 }, { pages: [['/dashboard', 'movil']] })
])
await browser.close()
