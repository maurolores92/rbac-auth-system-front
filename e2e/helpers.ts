import { expect, type Page } from '@playwright/test'
import { handleDemoRequest } from 'src/demo/router'
import { DemoHttpError } from 'src/demo/rules'
import { createSeed } from 'src/demo/seed'

export const enterDemo = async (page: Page) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Probar la demo' }).click()
  await expect(page.getByRole('heading', { name: 'Hola, Lucía' })).toBeVisible()
}

/** Cambia de persona en la demo, para ver la aplicación con otros permisos. */
export const viewAs = async (page: Page, role: string) => {
  await page.getByRole('button', { name: /^Ver como/ }).click()
  await page.getByRole('menuitem', { name: role }).click()
  await expect(page.getByRole('button', { name: `Ver como: ${role}` })).toBeVisible()
}

export const openActions = async (page: Page, name: string, action: string) => {
  await page.getByRole('button', { name: `Acciones de ${name}` }).click()
  await page.getByRole('menuitem', { name: action }).click()
}

type ApiCall = { method: string; path: string; authorization?: string }

/**
 * API ficticia con las reglas de la demo. Reproduce la sesión real: un token de acceso que puede
 * vencer y una cookie que lo renueva, representada por `hasCookie`.
 */
export const mockApi = async (page: Page) => {
  const db = createSeed()
  const calls: ApiCall[] = []
  const state = { hasCookie: false, token: 0, failLogout: false }

  await page.route('http://api.test/**', async route => {
    const request = route.request()
    const url = new URL(request.url())
    const headers = {
      'access-control-allow-origin': 'http://localhost:3100',
      'access-control-allow-credentials': 'true',
      'access-control-allow-headers': 'authorization,content-type',
      'access-control-allow-methods': 'GET,POST,PUT,DELETE'
    }
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })

    const method = request.method().toLowerCase()
    const path = url.pathname.replace('/api', '')
    const { authorization } = request.headers()
    calls.push({ method, path, authorization })
    const start = () => {
      state.hasCookie = true
      const user = handleDemoRequest(db, { method: 'get', path: '/auth/me' })

      return route.fulfill({ headers, json: { accessToken: `token-${++state.token}`, user } })
    }
    const fail = (status: number, message: string) => route.fulfill({ status, headers, json: { message } })

    if (path === '/auth/login') {
      const { password } = request.postDataJSON() as { password: string }

      return password === 'clave-de-prueba' ? start() : fail(401, 'El email o la contraseña no son correctos')
    }
    if (path === '/auth/refresh') return state.hasCookie ? start() : fail(401, 'Tenés que iniciar sesión')
    if (path === '/auth/logout') {
      if (state.failLogout) return route.abort()
      state.hasCookie = false

      return route.fulfill({ status: 204, headers })
    }
    if (authorization !== `Bearer token-${state.token}`) return fail(401, 'Tenés que iniciar sesión')

    try {
      const params = Object.fromEntries(url.searchParams)
      const json = handleDemoRequest(db, { method, path, params, body: request.postDataJSON() ?? undefined }) ?? null

      return route.fulfill({ headers, json })
    } catch (error) {
      if (error instanceof DemoHttpError) return fail(error.status, error.message)
      throw error
    }
  })

  return { calls, state, db }
}

export const login = async (page: Page, password = 'clave-de-prueba') => {
  await page.goto('/login')
  await page.getByLabel('Email').fill('lucia.ferrari@demo.test')
  await page.getByLabel('Contraseña', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Iniciar sesión' }).click()
}
