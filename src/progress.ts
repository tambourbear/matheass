import { DAYS_UNTIL_GROWN, QUICK_RECALL_MS } from './config'
import { trioOf, TRIOS, type Fact, type Trio } from './facts'

export type Stage = 'egg' | 'cracking' | 'hatched' | 'grown'
export type Result = 'wrong' | 'slow' | 'quick'

export interface FactProgress {
  /** Result of the latest first tap. */
  last: Result
  /** Latest local day (YYYY-MM-DD) with a quick recall. */
  quickDay?: string
}

export interface TrioProgress {
  stage: Stage
  hatchedDay?: string
}

/** Only facts and trios that have been asked have an entry. */
export interface Progress {
  facts: Record<string, FactProgress>
  trios: Record<string, TrioProgress>
}

export interface Answer {
  tap: number
  elapsedMs: number
  day: string
  /** The fact was already missed in this session. */
  missedBefore: boolean
}

export interface AnswerOutcome {
  result: Result
  /** Set when the creature reached a new stage. */
  newStage?: Stage
}

export function emptyProgress(): Progress {
  return { facts: {}, trios: {} }
}

export function localDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000)
}

export function stageOf(progress: Progress, trio: Trio): Stage {
  return progress.trios[trio.id]?.stage ?? 'egg'
}

export function isIntroduced(progress: Progress, trio: Trio): boolean {
  return trio.id in progress.trios
}

export function isHatched(progress: Progress, trio: Trio): boolean {
  const stage = stageOf(progress, trio)
  return stage === 'hatched' || stage === 'grown'
}

export function hatchedCount(progress: Progress): number {
  return TRIOS.filter((trio) => isHatched(progress, trio)).length
}

/** Recalled quickly at some point and not missed since. */
export function isKnown(progress: Progress, fact: Fact): boolean {
  const state = progress.facts[fact.id]
  return state?.quickDay !== undefined && state.last !== 'wrong'
}

/** The fact was recalled quickly long enough after its creature hatched. */
export function confirmsGrowth(progress: Progress, fact: Fact): boolean {
  const hatchedDay = progress.trios[fact.trioId]?.hatchedDay
  const quickDay = progress.facts[fact.id]?.quickDay
  if (!hatchedDay || !quickDay) return false
  return daysBetween(hatchedDay, quickDay) >= DAYS_UNTIL_GROWN
}

function evaluate(fact: Fact, answer: Answer): Result {
  if (answer.tap !== fact.answer) return 'wrong'
  if (answer.missedBefore || answer.elapsedMs > QUICK_RECALL_MS) return 'slow'
  return 'quick'
}

function nextStage(progress: Progress, trio: Trio, result: Result): Stage {
  const stage = stageOf(progress, trio)
  if (stage === 'grown') return stage
  if (stage === 'hatched') {
    return trio.facts.every((fact) => confirmsGrowth(progress, fact)) ? 'grown' : stage
  }
  if (trio.facts.every((fact) => isKnown(progress, fact))) return 'hatched'
  return result === 'wrong' ? stage : 'cracking'
}

/** Records the first tap for a fact in `progress`. */
export function recordAnswer(progress: Progress, fact: Fact, answer: Answer): AnswerOutcome {
  const trio = trioOf(fact)
  const result = evaluate(fact, answer)

  const quickDay = result === 'quick' ? answer.day : progress.facts[fact.id]?.quickDay
  progress.facts[fact.id] = quickDay ? { last: result, quickDay } : { last: result }

  const before = stageOf(progress, trio)
  const stage = nextStage(progress, trio, result)
  const hatchedDay = stage === 'hatched' && before !== 'hatched' ? answer.day : progress.trios[trio.id]?.hatchedDay
  progress.trios[trio.id] = hatchedDay ? { stage, hatchedDay } : { stage }

  return stage === before ? { result } : { result, newStage: stage }
}
