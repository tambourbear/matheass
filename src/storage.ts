import { FACTS, TRIOS } from './facts'
import { emptyProgress, type Progress } from './progress'

export const STORAGE_KEY = 'matheass.progress'
export const DAMAGED_KEY_PREFIX = 'matheass.damaged.'
const VERSION = 1

const RESULTS = ['wrong', 'slow', 'quick']
const STAGES = ['egg', 'cracking', 'hatched', 'grown']
const FACT_IDS = new Set(FACTS.map((fact) => fact.id))
const TRIO_IDS = new Set(TRIOS.map((trio) => trio.id))

type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>

/** Keeps progress on the device. Practice goes on even if nothing can be saved. */
export class ProgressStore {
  canSave = true
  private readonly store?: KeyValueStore

  constructor(getStore: () => KeyValueStore = () => window.localStorage) {
    try {
      this.store = getStore()
    } catch {
      this.canSave = false
    }
  }

  load(): Progress {
    let text: string | null = null
    try {
      text = this.store?.getItem(STORAGE_KEY) ?? null
    } catch {
      this.canSave = false
    }
    const progress = text === null ? emptyProgress() : parse(text)
    if (progress) {
      // Also finds out early whether saving works.
      this.save(progress)
      return progress
    }
    // Without a copy of the unreadable data, saving would destroy it.
    this.canSave = this.write(`${DAMAGED_KEY_PREFIX}${Date.now()}`, text!)
    return emptyProgress()
  }

  save(progress: Progress): void {
    if (!this.canSave) return
    this.canSave = this.write(STORAGE_KEY, JSON.stringify({ version: VERSION, ...progress }))
  }

  private write(key: string, value: string): boolean {
    try {
      if (!this.store) return false
      this.store.setItem(key, value)
      return true
    } catch {
      return false
    }
  }
}

function parse(text: string): Progress | undefined {
  try {
    const data: unknown = JSON.parse(text)
    if (!isRecord(data) || data.version !== VERSION) return undefined
    const { facts, trios } = data
    if (!isRecord(facts) || !isRecord(trios)) return undefined

    const factsValid = Object.entries(facts).every(
      ([id, fact]) =>
        FACT_IDS.has(id) && isRecord(fact) && RESULTS.includes(fact.last as string) && isDay(fact.quickDay),
    )
    const triosValid = Object.entries(trios).every(
      ([id, trio]) =>
        TRIO_IDS.has(id) && isRecord(trio) && STAGES.includes(trio.stage as string) && isDay(trio.hatchedDay),
    )
    return factsValid && triosValid ? ({ facts, trios } as unknown as Progress) : undefined
  } catch {
    return undefined
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isDay(value: unknown): boolean {
  return value === undefined || (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value))
}
