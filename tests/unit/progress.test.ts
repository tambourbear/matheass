import { describe, expect, test } from 'vitest'
import { FACTS, TRIOS } from '../../src/facts'
import {
  daysBetween, emptyProgress, hatchedCount, localDay, recordAnswer, stageOf, type Progress,
} from '../../src/progress'

const trio = TRIOS.find((t) => t.id === '2-7-9')!
const fact = (id: string) => FACTS.find((f) => f.id === id)!

function tap(
  progress: Progress,
  id: string,
  { correct = true, ms = 1000, day = '2026-03-02', missedBefore = false } = {},
) {
  const answer = fact(id).answer
  return recordAnswer(progress, fact(id), { tap: correct ? answer : answer - 1, elapsedMs: ms, day, missedBefore })
}
const recallAll = (progress: Progress, day?: string) => trio.facts.map((f) => tap(progress, f.id, { day }))

describe('quick recall', () => {
  test.each([
    ['fast and correct', { ms: 1000 }, 'quick'],
    ['exactly 3 seconds', { ms: 3000 }, 'quick'],
    ['correct but slow', { ms: 8000 }, 'slow'],
    ['fast but wrong', { correct: false }, 'wrong'],
    ['fast after help in this session', { missedBefore: true }, 'slow'],
  ])('%s', (_name, options, expected) => {
    expect(tap(emptyProgress(), '9-2', options).result).toBe(expected)
  })
})

describe('creature stages', () => {
  test('an egg stays an egg after a wrong answer', () => {
    const progress = emptyProgress()
    expect(tap(progress, '2+7', { correct: false }).newStage).toBeUndefined()
    expect(stageOf(progress, trio)).toBe('egg')
  })

  test('an egg cracks with the first success, even a slow one', () => {
    expect(tap(emptyProgress(), '2+7', { ms: 10_000 }).newStage).toBe('cracking')
  })

  test('a creature hatches only when all facts are recalled quickly', () => {
    const progress = emptyProgress()
    for (const id of ['2+7', '7+2', '9-7']) tap(progress, id)
    expect(tap(progress, '9-2', { ms: 5000 }).newStage).toBeUndefined()
    expect(tap(progress, '9-2').newStage).toBe('hatched')
    expect(hatchedCount(progress)).toBe(1)
  })

  test('a fact missed since its quick recall delays hatching', () => {
    const progress = emptyProgress()
    for (const id of ['2+7', '7+2', '9-7']) tap(progress, id)
    tap(progress, '2+7', { correct: false })
    expect(tap(progress, '9-2').newStage).toBeUndefined()
    expect(tap(progress, '2+7', { ms: 5000 }).newStage).toBe('hatched')
  })

  test('a creature grows from the third day after hatching', () => {
    const progress = emptyProgress()
    recallAll(progress, '2026-03-02')
    recallAll(progress, '2026-03-04')
    expect(stageOf(progress, trio)).toBe('hatched')
    expect(recallAll(progress, '2026-03-05').at(-1)!.newStage).toBe('grown')
    expect(hatchedCount(progress)).toBe(1)
  })

  test('progress never goes backwards', () => {
    const progress = emptyProgress()
    recallAll(progress, '2026-03-02')
    for (const f of trio.facts) tap(progress, f.id, { correct: false })
    expect(stageOf(progress, trio)).toBe('hatched')
    recallAll(progress, '2026-04-01')
    for (const f of trio.facts) tap(progress, f.id, { correct: false, day: '2027-01-01' })
    expect(stageOf(progress, trio)).toBe('grown')
  })
})

test('days are local calendar days, also across a clock change', () => {
  expect(localDay(new Date(2026, 2, 5, 23, 59))).toBe('2026-03-05')
  expect(daysBetween('2026-03-27', '2026-03-30')).toBe(3)
})
