export interface Trio {
  id: string
  a: number
  b: number
  sum: number
  facts: Fact[]
}

export interface Fact {
  id: string
  trioId: string
  left: number
  op: '+' | '-'
  right: number
  answer: number
}

const MAX_SUM = 10

function createTrio(a: number, b: number): Trio {
  const sum = a + b
  const id = `${a}-${b}-${sum}`
  const fact = (left: number, op: '+' | '-', right: number): Fact => ({
    id: `${left}${op}${right}`,
    trioId: id,
    left,
    op,
    right,
    answer: op === '+' ? left + right : left - right,
  })
  const facts = [fact(a, '+', b), fact(sum, '-', a)]
  if (a !== b) facts.push(fact(b, '+', a), fact(sum, '-', b))
  return { id, a, b, sum, facts }
}

/** Trios with 1 first, then doubles, then the rest by increasing sum. */
function difficulty(trio: Trio): number {
  const group = trio.a === 1 ? 0 : trio.a === trio.b ? 1 : 2
  return group * 100 + trio.sum
}

function createTrios(): Trio[] {
  const trios: Trio[] = []
  for (let a = 1; a <= MAX_SUM / 2; a++) {
    for (let b = a; a + b <= MAX_SUM; b++) trios.push(createTrio(a, b))
  }
  return trios.sort((x, y) => difficulty(x) - difficulty(y) || x.a - y.a)
}

/** All trios, from easiest to hardest. */
export const TRIOS: readonly Trio[] = createTrios()
export const FACTS: readonly Fact[] = TRIOS.flatMap((trio) => trio.facts)

const trioById = new Map(TRIOS.map((trio) => [trio.id, trio]))

export function trioOf(fact: Fact): Trio {
  return trioById.get(fact.trioId)!
}
