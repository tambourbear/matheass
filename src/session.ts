import {
  DAYS_UNTIL_GROWN,
  MAX_TRIOS_IN_LEARNING,
  OPENING_QUESTIONS,
  QUESTIONS_BETWEEN_NEW_TRIOS,
  RETRY_AFTER_MAX,
  RETRY_AFTER_MIN,
  SESSION_MS,
  WEIGHTS,
} from './config'
import { trioOf, TRIOS, type Fact, type Trio } from './facts'
import {
  confirmsGrowth,
  daysBetween,
  isHatched,
  isIntroduced,
  isKnown,
  recordAnswer,
  type AnswerOutcome,
  type Progress,
  type Stage,
} from './progress'

export interface Question {
  fact: Fact
  /** Set when the trio is new and has to be shown first. */
  introduces?: Trio
}

export interface SessionOptions {
  progress: Progress
  /** Start time in milliseconds. */
  now: number
  /** Local day, YYYY-MM-DD. */
  day: string
  random?: () => number
}

/** One practice session. Updates `progress` with every answer. */
export class Session {
  /** Creatures that reached a new stage, with their latest stage. */
  readonly changes = new Map<string, Stage>()
  /** Trios in the order in which they were last practised. */
  readonly practised = new Set<string>()

  private readonly progress: Progress
  private readonly day: string
  private readonly random: () => number
  private readonly missed = new Set<string>()
  private retries: { fact: Fact; dueAt: number }[] = []
  private current?: Question
  private asked = 0
  private lastNewTrioAt = -Infinity
  private finalAsked = false
  private activeMs = 0
  private runningSince?: number

  constructor({ progress, now, day, random = Math.random }: SessionOptions) {
    this.progress = progress
    this.runningSince = now
    this.day = day
    this.random = random
  }

  pause(now: number): void {
    this.activeMs = this.activeTime(now)
    this.runningSince = undefined
  }

  resume(now: number): void {
    this.runningSince ??= now
  }

  /** The next question, or undefined when the session is over. */
  next(now: number): Question | undefined {
    if (this.finalAsked) return undefined

    if (this.activeTime(now) >= SESSION_MS && this.current) {
      this.finalAsked = true
      this.current = { fact: this.finalFact() }
    } else {
      this.current = this.choose()
    }
    this.asked++
    if (this.current.introduces) this.lastNewTrioAt = this.asked
    return this.current
  }

  /** Records the first tap for the current question. */
  answer(tap: number, elapsedMs: number): AnswerOutcome {
    const { fact } = this.current!
    const outcome = recordAnswer(this.progress, fact, {
      tap,
      elapsedMs,
      day: this.day,
      missedBefore: this.missed.has(fact.id),
    })

    this.practised.delete(fact.trioId)
    this.practised.add(fact.trioId)
    if (outcome.newStage) this.changes.set(fact.trioId, outcome.newStage)
    if (outcome.result === 'wrong') {
      this.missed.add(fact.id)
      const others = RETRY_AFTER_MIN + Math.floor(this.random() * (RETRY_AFTER_MAX - RETRY_AFTER_MIN + 1))
      this.retries.push({ fact, dueAt: this.asked + others })
    }
    return outcome
  }

  private activeTime(now: number): number {
    return this.activeMs + (this.runningSince === undefined ? 0 : now - this.runningSince)
  }

  private choose(): Question {
    const retry = this.takeDueRetry()
    if (retry) return { fact: retry }

    if (this.asked < OPENING_QUESTIONS) {
      const opening = this.openingFact()
      return opening ? { fact: opening } : (this.newTrio() ?? { fact: this.weightedFact() })
    }

    if (this.asked - this.lastNewTrioAt >= QUESTIONS_BETWEEN_NEW_TRIOS) {
      const question = this.newTrio()
      if (question) return question
    }
    return { fact: this.weightedFact() }
  }

  /** The oldest missed fact that is due. Each one is due before the next can be overdue. */
  private takeDueRetry(): Fact | undefined {
    const index = this.retries.findIndex((retry) => this.asked >= retry.dueAt)
    return index < 0 ? undefined : this.retries.splice(index, 1)[0]!.fact
  }

  private openingFact(): Fact | undefined {
    const facts = this.availableFacts()
    const known = facts.filter((fact) => isKnown(this.progress, fact))
    return known.length > 0 ? this.pick(known) : facts.find((fact) => fact.op === '+')
  }

  private finalFact(): Fact {
    const facts = this.availableFacts()
    const known = facts.filter((fact) => isKnown(this.progress, fact))
    if (known.length > 0) return this.pick(known)
    const lastCorrect = facts.find((fact) => this.progress.facts[fact.id]?.last === 'slow')
    return lastCorrect ?? facts[0]!
  }

  private newTrio(): Question | undefined {
    const inLearning = TRIOS.filter(
      (trio) => isIntroduced(this.progress, trio) && !isHatched(this.progress, trio),
    )
    if (inLearning.length >= MAX_TRIOS_IN_LEARNING) return undefined
    const trio = TRIOS.find((candidate) => !isIntroduced(this.progress, candidate))
    if (!trio) return undefined
    return { fact: this.pick(trio.facts.filter((fact) => fact.op === '+')), introduces: trio }
  }

  private weightedFact(): Fact {
    const facts = this.availableFacts()
    const weights = facts.map((fact) => this.weight(fact))
    let rest = this.random() * weights.reduce((sum, weight) => sum + weight, 0)
    const index = weights.findIndex((weight) => (rest -= weight) < 0)
    return facts[index] ?? facts[facts.length - 1]!
  }

  private weight(fact: Fact): number {
    const state = this.progress.facts[fact.id]
    if (!state) return WEIGHTS.unseen
    if (state.last !== 'quick') return WEIGHTS[state.last]
    const trio = this.progress.trios[fact.trioId]
    const canGrow =
      trio?.stage === 'hatched' &&
      trio.hatchedDay !== undefined &&
      daysBetween(trio.hatchedDay, this.day) >= DAYS_UNTIL_GROWN &&
      !confirmsGrowth(this.progress, fact)
    return canGrow ? WEIGHTS.canGrow : WEIGHTS.known
  }

  /**
   * Facts that may be asked now, from easiest to hardest trio: introduced, not asked
   * just before, not waiting for a retry, and no subtraction before an addition.
   */
  private availableFacts(): Fact[] {
    const waiting = new Set(this.retries.map((retry) => retry.fact.id))
    const facts = TRIOS.filter((trio) => isIntroduced(this.progress, trio))
      .flatMap((trio) => trio.facts)
      .filter((fact) => fact.id !== this.current?.fact.id)
      .filter((fact) => fact.op === '+' || this.additionAsked(trioOf(fact)))
    const ready = facts.filter((fact) => !waiting.has(fact.id))
    return ready.length > 0 ? ready : facts
  }

  private additionAsked(trio: Trio): boolean {
    return trio.facts.some((fact) => fact.op === '+' && fact.id in this.progress.facts)
  }

  private pick<T>(items: T[]): T {
    return items[Math.floor(this.random() * items.length)]!
  }
}
