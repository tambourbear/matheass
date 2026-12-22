import './style.css'
import { creatureElement } from './creatures'
import { TRIOS, trioOf, type Fact, type Trio } from './facts'
import { hatchedCount, localDay, stageOf, type Stage } from './progress'
import { Session, type Question } from './session'
import { ProgressStore } from './storage'
import { Updates } from './updates'

const FEEDBACK_MS = 700
const CELEBRATION_MS = 1600
/** Ignores the second half of a double tap when a new screen appears. */
const TAP_GUARD_MS = 250

const app = document.querySelector<HTMLElement>('#app')!
const store = new ProgressStore()
const progress = store.load()
const updates = new Updates()

let session: Session | undefined
let leftDuringQuestion = false
let screen = ''

function el(tag: string, className = '', ...children: (Node | string)[]): HTMLElement {
  const element = document.createElement(tag)
  if (className) element.className = className
  element.append(...children)
  return element
}

function button(label: string, className: string, text: string, onTap: () => void): HTMLButtonElement {
  const element = el('button', className, text) as HTMLButtonElement
  element.type = 'button'
  element.setAttribute('aria-label', label)
  element.addEventListener('click', onTap)
  return element
}

function show(name: string, ...children: Node[]): void {
  screen = name
  app.className = name
  app.replaceChildren(...children)
}

const countText = () => `${hatchedCount(progress)} / ${TRIOS.length}`

// Start

function showStart(): void {
  session = undefined
  const start = button('Los geht’s', 'start-button', '▶', startSession)
  const collection = button('Meine Tiere', 'collection-button', `🥚 ${countText()}`, showCollection)
  show('start', el('h1', '', 'Mathe-Tiere'), start, collection)
  if (!store.canSave) {
    app.append(el('p', 'notice', 'Für Erwachsene: Der Fortschritt kann auf diesem Gerät nicht gespeichert werden.'))
  }
  if (updates.isWaiting) void applyUpdate(start)
}

/** Only runs on the start screen. Start is blocked meanwhile, so no session is interrupted. */
async function applyUpdate(start: HTMLButtonElement): Promise<void> {
  start.disabled = true
  const activated = await updates.activate()
  start.disabled = false
  if (activated && screen === 'start') location.reload()
}

// Session

function startSession(): void {
  session = new Session({ progress, now: Date.now(), day: localDay(new Date()) })
  nextQuestion()
}

function nextQuestion(): void {
  const question = session!.next(Date.now())
  if (!question) showClosing(session!)
  else if (question.introduces) showIntroduction(question, question.introduces)
  else showQuestion(question.fact)
}

function showIntroduction(question: Question, trio: Trio): void {
  const next = button('Weiter', 'next-button', '▶', () => showQuestion(question.fact))
  show('introduction', homeButton(), creatureElement(trio.id, stageOf(progress, trio)), trioView(trio), next)
}

function showQuestion(fact: Fact): void {
  const active = session!
  const trio = trioOf(fact)
  const shownAt = Date.now()
  leftDuringQuestion = false

  const result = el('span', 'result', '?')
  const equation = el('p', 'equation', `${fact.left} ${fact.op === '+' ? '+' : '−'} ${fact.right} = `, result)
  const stage = el('div', 'stage', creatureElement(trio.id, stageOf(progress, trio)))
  let answered = false

  const keypad = createKeypad((tap) => {
    const elapsed = Date.now() - shownAt
    if (answered || elapsed < TAP_GUARD_MS) return
    answered = true
    const outcome = active.answer(tap, leftDuringQuestion ? Infinity : elapsed)
    store.save(progress)
    if (outcome.result === 'wrong') {
      showHelp(fact)
      return
    }
    result.textContent = String(fact.answer)
    equation.classList.add('correct')
    if (outcome.newStage) stage.replaceChildren(creatureElement(trio.id, outcome.newStage))
    stage.classList.add(outcome.newStage ? 'celebrate' : 'happy')
    setTimeout(
      () => {
        // The session may have been left meanwhile.
        if (session === active) nextQuestion()
      },
      outcome.newStage ? CELEBRATION_MS : FEEDBACK_MS,
    )
  })
  show('question', homeButton(), stage, equation, keypad)
}

function showHelp(fact: Fact): void {
  const result = el('span', 'result', String(fact.answer))
  const equation = el('p', 'equation', `${fact.left} ${fact.op === '+' ? '+' : '−'} ${fact.right} = `, result)
  const keypad = createKeypad((tap) => {
    if (tap === fact.answer) nextQuestion()
  }, fact.answer)
  show('help', homeButton(), trioView(trioOf(fact)), equation, keypad)
}

function createKeypad(onTap: (value: number) => void, highlight?: number): HTMLElement {
  const keypad = el('div', 'keypad')
  for (let value = 0; value <= 10; value++) {
    const key = button(String(value), 'key', String(value), () => onTap(value))
    if (value === highlight) key.classList.add('highlight')
    keypad.append(key)
  }
  return keypad
}

/** The sum above its two parts, with one dot per unit. */
function trioView(trio: Trio): HTMLElement {
  const part = (value: number, className: string) => {
    const dots = el('div', 'dots')
    for (let i = 0; i < value; i++) dots.append(el('span', 'dot'))
    return el('div', `part ${className}`, dots, el('span', 'number', String(value)))
  }
  return el(
    'div',
    'trio',
    el('span', 'number sum', String(trio.sum)),
    el('div', 'parts', part(trio.a, 'first'), part(trio.b, 'second')),
  )
}

function homeButton(): HTMLButtonElement {
  return button('Zurück', 'home-button', '🏠', showStart)
}

// Closing and collection

function showClosing(finished: Session): void {
  const changed = [...finished.changes]
  const lastPractised = [...finished.practised].at(-1)!
  const shown: [string, Stage][] =
    changed.length > 0
      ? changed
      : [[lastPractised, stageOf(progress, TRIOS.find((trio) => trio.id === lastPractised)!)]]

  const creatures = el('div', 'creatures', ...shown.map(([id, stage]) => creatureElement(id, stage)))
  const title = changed.length > 0 ? 'Super!' : 'Toll geübt!'
  const done = button('Fertig', 'next-button', '✓', showStart)
  show('closing', el('h1', '', title), creatures, el('p', 'count', `🐾 ${countText()}`), done)
}

function showCollection(): void {
  const grid = el(
    'div',
    'grid',
    ...TRIOS.map((trio) =>
      el('div', 'card', creatureElement(trio.id, stageOf(progress, trio)), el('span', '', `${trio.a} · ${trio.b} · ${trio.sum}`)),
    ),
  )
  show('collection', el('header', '', homeButton(), el('p', 'count', `🐾 ${countText()}`)), grid)
}

// App lifecycle

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    leftDuringQuestion = true
    session?.pause(Date.now())
  } else {
    session?.resume(Date.now())
    if (screen === 'start') updates.check()
  }
})

showStart()
void updates.start(() => {
  if (screen === 'start') showStart()
})
// Asks the browser not to clear the progress when space runs low.
void navigator.storage?.persist?.().catch(() => {})
