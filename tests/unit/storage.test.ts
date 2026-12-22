import { expect, test } from 'vitest'
import { emptyProgress, type Progress } from '../../src/progress'
import { DAMAGED_KEY_PREFIX, ProgressStore, STORAGE_KEY } from '../../src/storage'

function memory(entries: Record<string, string> = {}) {
  const map = new Map(Object.entries(entries))
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
  }
}
const progress: Progress = {
  facts: { '9-2': { last: 'quick', quickDay: '2026-03-02' } },
  trios: { '2-7-9': { stage: 'cracking' } },
}

test('saved progress is loaded again', () => {
  const store = memory()
  new ProgressStore(() => store).save(progress)
  expect(new ProgressStore(() => store).load()).toEqual(progress)
})

test.each([
  ['broken JSON', '{"version":1,'],
  ['unknown version', '{"version":99,"facts":{},"trios":{}}'],
  ['unknown stage', '{"version":1,"facts":{},"trios":{"2-7-9":{"stage":"dragon"}}}'],
  ['unknown fact', '{"version":1,"facts":{"99+1":{"last":"quick"}},"trios":{}}'],
  ['not an object', 'null'],
])('damaged data is kept separately: %s', (_name, text) => {
  const store = memory({ [STORAGE_KEY]: text })
  const progressStore = new ProgressStore(() => store)
  expect(progressStore.load()).toEqual(emptyProgress())
  progressStore.save(progress)
  const damaged = [...store.map].filter(([key]) => key.startsWith(DAMAGED_KEY_PREFIX))
  expect(damaged.map(([, value]) => value)).toEqual([text])
  expect(new ProgressStore(() => store).load()).toEqual(progress)
})

test('damaged data is not overwritten when no copy can be made', () => {
  const store = { getItem: () => 'broken', setItem: () => { throw new Error('full') } }
  const progressStore = new ProgressStore(() => store)
  expect(progressStore.load()).toEqual(emptyProgress())
  expect(progressStore.canSave).toBe(false)
})

test('practice works without storage', () => {
  const blocked = new ProgressStore(() => { throw new Error('blocked') })
  expect(blocked.load()).toEqual(emptyProgress())
  expect(() => blocked.save(progress)).not.toThrow()
  expect(blocked.canSave).toBe(false)
})
