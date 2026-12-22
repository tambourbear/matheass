import { expect, type Page } from '@playwright/test'
import { TRIOS } from '../../src/facts'
import type { Progress, Stage } from '../../src/progress'

export const DAY = '2026-03-02'

/** Progress with the given stages for the easiest trios, all facts known. */
export function progressWith(...stages: Stage[]): Progress {
  const progress: Progress = { facts: {}, trios: {} }
  stages.forEach((stage, i) => {
    const trio = TRIOS[i]!
    progress.trios[trio.id] = { stage, hatchedDay: DAY }
    for (const fact of trio.facts) progress.facts[fact.id] = { last: 'quick', quickDay: DAY }
  })
  return progress
}

export async function seedProgress(page: Page, progress: Progress): Promise<void> {
  const text = JSON.stringify({ version: 1, ...progress })
  await page.addInitScript((value) => {
    if (!localStorage.getItem('matheass.progress')) localStorage.setItem('matheass.progress', value)
  }, text)
}

/** Opens the app with a clock that only moves when the test says so. */
export async function openWithClock(page: Page): Promise<void> {
  await page.clock.install({ time: new Date(`${DAY}T10:00:00`) })
  await page.goto('./')
  await page.clock.pauseAt(new Date(`${DAY}T10:01:00`))
}

export const startButton = (page: Page) => page.getByRole('button', { name: 'Los geht’s' })
export const key = (page: Page, value: number) => page.getByRole('button', { name: String(value), exact: true })
export const screenName = (page: Page) => page.locator('#app').getAttribute('class')

export async function solution(page: Page): Promise<number> {
  const text = (await page.locator('.equation').textContent())!
  const [, left, op, right] = /(\d+) ([+−]) (\d+) =/.exec(text)!
  return op === '+' ? Number(left) + Number(right) : Number(left) - Number(right)
}

/** Handles one screen of a running session. */
export async function step(page: Page, { wrong = false, thinkMs = 1000 } = {}): Promise<void> {
  if ((await screenName(page)) === 'introduction') await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.locator('#app')).toHaveClass('question')
  await page.clock.runFor(thinkMs)
  const answer = await solution(page)
  await key(page, wrong ? 0 : answer).click()
  if (wrong) return
  await page.clock.runFor(2000)
}

export async function playToEnd(page: Page, thinkMs = 8000): Promise<void> {
  for (let i = 0; i < 60 && (await screenName(page)) !== 'closing'; i++) await step(page, { thinkMs })
  await expect(page.locator('#app')).toHaveClass('closing')
}
