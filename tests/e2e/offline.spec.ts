import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { extname } from 'node:path'
import { key, openWithClock, playToEnd, startButton } from './helpers'

const TYPES: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
}

/** Serves the built app and can publish a new version or go offline. */
class AppServer {
  version = 1
  url = ''
  private server!: Server

  async start() {
    this.server = createServer(async (request, response) => {
      const path = new URL(request.url!, 'http://localhost').pathname.replace('/matheass/', '') || 'index.html'
      try {
        const file = await readFile(`dist/${path}`)
        response.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'text/plain', 'cache-control': 'no-store' })
        response.end(path === 'sw.js' ? `${file}\n// version ${this.version}` : file)
      } catch {
        response.writeHead(404).end()
      }
    })
    await new Promise<void>((resolve) => this.server.listen(0, 'localhost', resolve))
    this.url = `http://localhost:${(this.server.address() as AddressInfo).port}/matheass/`
  }

  async stop() {
    this.server.closeAllConnections()
    if (this.server.listening) await new Promise((resolve) => this.server.close(resolve))
  }
}

const app = test.extend<{ server: AppServer }>({
  server: async ({}, use) => {
    const server = new AppServer()
    await server.start()
    await use(server)
    await server.stop()
  },
  baseURL: async ({ server }, use) => use(server.url),
})

app('a full session works offline and is saved', async ({ page, server }) => {
  await page.goto('./')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await server.stop()

  await openWithClock(page)
  await startButton(page).click()
  await playToEnd(page)
  await page.reload()
  await page.getByRole('button', { name: 'Meine Tiere' }).click()
  await expect(page.locator('.cracking')).toHaveCount(4)
})

app('a new version waits until the session is over', async ({ page, server }) => {
  await page.goto('./')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await startButton(page).click()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.evaluate(() => Object.assign(window, { samePage: true }))

  server.version = 2
  await page.evaluate(async () => {
    const registration = (await navigator.serviceWorker.getRegistration())!
    await registration.update()
  })
  await page.waitForFunction(async () => (await navigator.serviceWorker.getRegistration())?.waiting)
  await page.waitForTimeout(500)
  await key(page, 2).click()
  expect(await page.evaluate(() => 'samePage' in window)).toBe(true)

  await page.getByRole('button', { name: 'Zurück' }).click()
  await page.waitForFunction(() => !('samePage' in window))
  await expect(startButton(page)).toBeEnabled()
  await page.getByRole('button', { name: 'Meine Tiere' }).click()
  await expect(page.locator('.cracking')).toHaveCount(1)
})

app('a session contacts only its own address', async ({ page, server }) => {
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await openWithClock(page)
  await startButton(page).click()
  await playToEnd(page)
  expect(requests.length).toBeGreaterThan(0)
  expect(requests.filter((url) => !url.startsWith(server.url))).toEqual([])
})

app('the app can be installed on the Home Screen', async ({ page, request }) => {
  await page.goto('./')
  const href = await page.locator('link[rel=manifest]').getAttribute('href')
  const manifest = await (await request.get(new URL(href!, page.url()).href)).json()
  expect(manifest).toMatchObject({ name: 'Mathe-Tiere', display: 'standalone', start_url: '/matheass/' })
  const icon = await page.locator('link[rel=apple-touch-icon]').getAttribute('href')
  expect((await request.get(new URL(icon!, page.url()).href)).ok()).toBe(true)
})
