import { expect, test } from 'vitest'
import { FACTS, TRIOS } from '../../src/facts'

const factIds = (trioId: string) =>
  TRIOS.find((trio) => trio.id === trioId)!.facts.map((fact) => fact.id).sort()

test('there are 25 trios and 90 different facts with answers from 1 to 10', () => {
  expect(TRIOS).toHaveLength(25)
  expect(new Set(FACTS.map((fact) => fact.id)).size).toBe(90)
  for (const fact of FACTS) {
    expect(fact.answer).toBe(fact.op === '+' ? fact.left + fact.right : fact.left - fact.right)
    expect(fact.answer).toBeGreaterThanOrEqual(1)
    expect(fact.answer).toBeLessThanOrEqual(10)
  }
})

test('a trio covers all its additions and subtractions', () => {
  expect(factIds('2-7-9')).toEqual(['2+7', '7+2', '9-2', '9-7'])
  expect(factIds('4-4-8')).toEqual(['4+4', '8-4'])
})

test('trios go from easy to hard: with 1, doubles, then by sum', () => {
  const ids = TRIOS.map((trio) => trio.id)
  expect(ids.slice(0, 3)).toEqual(['1-1-2', '1-2-3', '1-3-4'])
  expect(ids.slice(9, 13)).toEqual(['2-2-4', '3-3-6', '4-4-8', '5-5-10'])
  const restSums = TRIOS.slice(13).map((trio) => trio.sum)
  expect(restSums).toEqual([...restSums].sort((a, b) => a - b))
})
