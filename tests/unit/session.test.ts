import { describe, expect, test } from 'vitest'
import { trioOf, TRIOS, type Fact } from '../../src/facts'
import { emptyProgress, isHatched, isIntroduced, stageOf, type Progress } from '../../src/progress'
import { Session, type Question } from '../../src/session'

/** Small seeded generator, so that failures can be repeated. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1)
const DAY = '2026-03-02'
const start = (progress = emptyProgress(), seed = 1, day = DAY) =>
  new Session({ progress, now: 0, day, random: seeded(seed) })

function knownProgress(trioCount: number, stage: 'hatched' | 'grown' = 'hatched', day = DAY): Progress {
  const progress = emptyProgress()
  for (const trio of TRIOS.slice(0, trioCount)) {
    progress.trios[trio.id] = { stage, hatchedDay: day }
    for (const fact of trio.facts) progress.facts[fact.id] = { last: 'quick', quickDay: day }
  }
  return progress
}

/** Plays a whole session at 6 seconds per question. */
function play(session: Session, solve: (fact: Fact) => { correct: boolean; ms: number }): Question[] {
  const questions: Question[] = []
  let now = 0
  for (let q = session.next(now); q; q = session.next((now += 6000))) {
    questions.push(q)
    const { correct, ms } = solve(q.fact)
    session.answer(correct ? q.fact.answer : 0, ms)
  }
  return questions
}

describe('start of a session', () => {
  test('the first session starts with the two easiest trios', () => {
    const session = start()
    const first = session.next(0)!
    session.answer(first.fact.answer, 1000)
    const second = session.next(5000)!
    expect([first.fact.trioId, second.fact.trioId]).toEqual(['1-1-2', '1-2-3'])
    expect([first.introduces?.id, second.introduces?.id]).toEqual(['1-1-2', '1-2-3'])
  })

  test('later sessions start with two known facts', () => {
    for (const seed of SEEDS) {
      const progress = knownProgress(1)
      for (const fact of TRIOS[1]!.facts) progress.facts[fact.id] = { last: 'wrong' }
      progress.trios[TRIOS[1]!.id] = { stage: 'cracking' }
      const session = start(progress, seed)
      for (const now of [0, 5000]) {
        const { fact } = session.next(now)!
        expect(fact.trioId).toBe('1-1-2')
        session.answer(fact.answer, 1000)
      }
    }
  })
})

test('whole sessions keep all rules for many random children', () => {
  for (const seed of SEEDS) {
    const random = seeded(seed * 1000)
    const progress = emptyProgress()
    for (let n = 0; n < 6; n++) {
      const session = start(progress, seed + n)
      const history: { fact: Fact; correct: boolean }[] = []
      const additionsSeen = new Set(Object.keys(progress.facts).filter((id) => id.includes('+')))
      let now = 0
      for (let q = session.next(now); q; q = session.next((now += 6000))) {
        const { fact } = q
        expect(fact.id).not.toBe(history.at(-1)?.fact.id)

        if (fact.op === '-') {
          expect(trioOf(fact).facts.some((f) => additionsSeen.has(f.id))).toBe(true)
        } else additionsSeen.add(fact.id)
        expect(q.introduces !== undefined).toBe(!isIntroduced(progress, trioOf(fact)))

        const correct = random() < 0.7
        history.push({ fact, correct })
        session.answer(correct ? fact.answer : 0, random() * 6000)

        const learning = TRIOS.filter((t) => isIntroduced(progress, t) && !isHatched(progress, t))
        expect(learning.length).toBeLessThanOrEqual(4)
      }
      // The last question is the easy one and may come before a retry.
      const regular = history.slice(0, -1)
      regular.forEach(({ fact, correct }, i) => {
        if (correct || i + 5 >= regular.length) return
        const others = regular.slice(i + 1).findIndex((h) => h.fact.id === fact.id)
        expect(others).toBeGreaterThanOrEqual(2)
        expect(others).toBeLessThanOrEqual(4)
      })
    }
  }
})

describe('adapting', () => {
  test('hard facts are asked more often than known ones', () => {
    let hard = 0
    let known = 0
    for (const seed of SEEDS) {
      const progress = knownProgress(25)
      progress.facts['9-2'] = { last: 'wrong', quickDay: DAY }
      const session = start(progress, seed)
      for (let i = 0; i < 2; i++) session.answer(session.next(0)!.fact.answer, 1000)
      const { fact } = session.next(0)!
      if (fact.id === '9-2') hard++
      if (fact.id === '1+1') known++
    }
    expect(hard).toBeGreaterThan(known)
    expect(hard).toBeGreaterThan(5)
  })

  test('sessions go on with a mix when everything is known', () => {
    const questions = play(start(knownProgress(25, 'grown')), () => ({ correct: true, ms: 1000 }))
    expect(questions.length).toBeGreaterThan(20)
    expect(new Set(questions.map((q) => q.fact.trioId)).size).toBeGreaterThan(8)
    expect(new Set(questions.map((q) => q.fact.op)).size).toBe(2)
  })

  test('a new trio waits while four are in learning, and comes after hatching', () => {
    const progress = emptyProgress()
    play(start(progress), () => ({ correct: true, ms: 9000 }))
    expect(TRIOS.filter((t) => isIntroduced(progress, t))).toHaveLength(4)
    play(start(progress, 2), () => ({ correct: true, ms: 1000 }))
    expect(TRIOS.filter((t) => isIntroduced(progress, t)).length).toBeGreaterThan(4)
  })
})

test('a child who remembers everything can complete the collection', () => {
  const progress = emptyProgress()
  let sessions = 0
  while (TRIOS.some((t) => stageOf(progress, t) !== 'grown') && sessions < 100) {
    const day = new Date(Date.UTC(2026, 0, 1 + sessions)).toISOString().slice(0, 10)
    play(start(progress, sessions, day), () => ({ correct: true, ms: 1000 }))
    sessions++
  }
  expect(sessions).toBeLessThan(40)
})

describe('end of a session', () => {
  test('after 3 active minutes one easy question follows, then the end', () => {
    const progress = knownProgress(2)
    const session = start(progress)
    const open = session.next(0)!
    session.answer(open.fact.answer, 1000)
    session.next(179_000)
    session.answer(0, 1000)
    const last = session.next(181_000)!
    expect(progress.facts[last.fact.id]!.last).toBe('quick')
    expect(last.introduces).toBeUndefined()
    session.answer(last.fact.answer, 1000)
    expect(session.next(182_000)).toBeUndefined()
  })

  test('time in the background does not count', () => {
    const session = start()
    session.answer(session.next(0)!.fact.answer, 1000)
    session.pause(10_000)
    session.resume(1_000_000)
    session.answer(session.next(1_100_000)!.fact.answer, 1000)
    session.answer(session.next(1_169_000)!.fact.answer, 1000)
    expect(session.next(1_171_000)).toBeDefined()
    expect(session.next(1_172_000)).toBeUndefined()
  })

  test('answers count even if the session is left early', () => {
    const progress = emptyProgress()
    const session = start(progress)
    session.answer(session.next(0)!.fact.answer, 1000)
    expect(progress.facts['1+1']).toEqual({ last: 'quick', quickDay: DAY })
    expect(session.changes.get('1-1-2')).toBe('cracking')
    expect([...session.practised]).toEqual(['1-1-2'])
  })
})
