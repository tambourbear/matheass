import { expect, test } from '@playwright/test'
import { DAMAGED_KEY_PREFIX, STORAGE_KEY } from '../../src/storage'
import { key, openWithClock, playToEnd, progressWith, screenName, seedProgress, startButton, step } from './helpers'

const FORBIDDEN = /sekunde|minute|langsam|schnell|zeit|falsch|fehler|❌|✗|⏱|⏰|💔/i

test('the start screen has one large start button and no notice', async ({ page }) => {
  await page.goto('./')
  const box = (await startButton(page).boundingBox())!
  expect(Math.min(box.width, box.height)).toBeGreaterThan(200)
  await expect(page.locator('.notice')).toHaveCount(0)
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
})

test('practice works with a notice when nothing can be saved', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('blocked', 'QuotaExceededError')
    }
  })
  await openWithClock(page)
  await expect(page.locator('.notice')).toContainText('Für Erwachsene')
  await startButton(page).click()
  await step(page)
  await step(page)
})

test('a new trio is shown with dots before an addition', async ({ page }) => {
  await openWithClock(page)
  await startButton(page).click()
  await expect(page.locator('#app')).toHaveClass('introduction')
  await expect(page.locator('.first .dot')).toHaveCount(1)
  await expect(page.locator('.second .dot')).toHaveCount(1)
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.locator('.equation')).toHaveText('1 + 1 = ?')
})

for (const [name, size] of Object.entries({
  'iPad mini portrait': { width: 744, height: 1133 },
  'iPad mini landscape in Safari': { width: 1133, height: 660 },
  'iPad Pro landscape': { width: 1366, height: 1024 },
})) {
  test(`everything fits: ${name}`, async ({ page }) => {
    await page.setViewportSize(size)
    await openWithClock(page)
    await startButton(page).click()

    const expectVisible = async (selector: string) => {
      for (const element of await page.locator(selector).all()) {
        const box = (await element.boundingBox())!
        expect(box.x).toBeGreaterThanOrEqual(0)
        expect(box.y).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width).toBeLessThanOrEqual(size.width)
        expect(box.y + box.height).toBeLessThanOrEqual(size.height)
      }
    }
    await expectVisible('.creature, .trio, button')
    await page.getByRole('button', { name: 'Weiter' }).click()
    await expect(page.locator('.key')).toHaveCount(11)
    await expectVisible('.creature, .equation, .key')
    for (const element of await page.locator('.key').all()) {
      const box = (await element.boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(60)
      expect(box.height).toBeGreaterThanOrEqual(60)
    }
    await page.clock.runFor(1000)
    await key(page, 0).click()
    await expect(page.locator('#app')).toHaveClass('help')
    await expectVisible('.trio, .equation, .key')
  })
}

test('rotating keeps the question', async ({ page }) => {
  await openWithClock(page)
  await startButton(page).click()
  await page.getByRole('button', { name: 'Weiter' }).click()
  const before = await page.locator('.equation').textContent()
  await page.setViewportSize({ width: 744, height: 1133 })
  await expect(page.locator('.equation')).toHaveText(before!)
  await expect(page.locator('.key')).toHaveCount(11)
})

test('a mistake shows the trio and continues after the right number', async ({ page }) => {
  await openWithClock(page)
  await startButton(page).click()
  await step(page, { wrong: true })
  await expect(page.locator('#app')).toHaveClass('help')
  await expect(page.locator('.dot')).toHaveCount(2)
  await expect(page.locator('.equation')).toHaveText('1 + 1 = 2')
  await key(page, 5).click()
  await expect(page.locator('#app')).toHaveClass('help')
  await key(page, 2).click()
  await expect(page.locator('#app')).not.toHaveClass('help')
})

test('progress is saved after every answer', async ({ page }) => {
  await openWithClock(page)
  await startButton(page).click()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.clock.runFor(1000)
  await key(page, 2).click()
  await page.reload()
  await page.getByRole('button', { name: 'Meine Tiere' }).click()
  await expect(page.locator('.cracking')).toHaveCount(1)
})

test('damaged progress is kept and the app starts', async ({ page }) => {
  await page.addInitScript(([name]) => localStorage.setItem(name!, 'broken'), [STORAGE_KEY])
  await page.goto('./')
  await expect(startButton(page)).toBeVisible()
  const copies = await page.evaluate(
    (prefix) => Object.keys(localStorage).filter((name) => name.startsWith(prefix)).map((name) => localStorage[name]),
    DAMAGED_KEY_PREFIX,
  )
  expect(copies).toEqual(['broken'])
})

test('the collection shows all creatures, their numbers and the hatched count', async ({ page }) => {
  await seedProgress(page, progressWith('hatched', 'hatched', 'grown', 'cracking'))
  await page.goto('./')
  await page.getByRole('button', { name: 'Meine Tiere' }).click()
  await expect(page.locator('.card')).toHaveCount(25)
  await expect(page.locator('.count')).toContainText('3 / 25')
  await expect(page.locator('.hatched')).toHaveCount(2)
  await expect(page.locator('.grown')).toHaveCount(1)
  await expect(page.locator('.cracking')).toHaveCount(1)
  await expect(page.locator('.egg')).toHaveCount(21)
  await expect(page.locator('.card').nth(1)).toContainText('1 · 2 · 3')
})

test('a full session ends with the creatures that changed', async ({ page }) => {
  await openWithClock(page)
  await startButton(page).click()
  await playToEnd(page)
  await expect(page.getByRole('heading')).toHaveText('Super!')
  await expect(page.locator('.cracking')).toHaveCount(4)
  await page.getByRole('button', { name: 'Fertig' }).click()
  await expect(startButton(page)).toBeVisible()
})

test('a session without changes ends kindly', async ({ page }) => {
  await seedProgress(page, progressWith(...Array<'grown'>(25).fill('grown')))
  await openWithClock(page)
  await startButton(page).click()
  await playToEnd(page)
  await expect(page.getByRole('heading')).toHaveText('Toll geübt!')
  await expect(page.locator('.creature')).toHaveCount(1)
})

test('leaving a session returns to the start and stays there', async ({ page }) => {
  await openWithClock(page)
  await startButton(page).click()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await page.clock.runFor(1000)
  await key(page, 2).click()
  await page.getByRole('button', { name: 'Zurück' }).click()
  await page.clock.runFor(5000)
  expect(await screenName(page)).toBe('start')
})

test('no screen mentions speed or failure', async ({ page }, info) => {
  await seedProgress(page, progressWith('grown', 'hatched', 'cracking'))
  await openWithClock(page)
  const check = async (name: string) => {
    expect(await page.locator('body').innerText()).not.toMatch(FORBIDDEN)
    await page.clock.runFor(1500)
    await page.screenshot({ path: `test-results/screens/${name}-${info.project.name || 'ipad'}.png` })
  }
  await check('1-start')
  await page.getByRole('button', { name: 'Meine Tiere' }).click()
  await check('2-collection')
  await page.getByRole('button', { name: 'Zurück' }).click()
  await startButton(page).click()
  await check('3-question')
  await step(page, { thinkMs: 20_000 })
  await step(page)
  await check('4-introduction')
  await step(page, { wrong: true })
  await check('5-help')
  await page.locator('.highlight').click()
  await playToEnd(page)
  await check('6-closing')
})
