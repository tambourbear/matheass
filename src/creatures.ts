import { TRIOS } from './facts'
import type { Stage } from './progress'

/** One creature per trio, in the order of the trios. Replace the list to change the theme. */
const ANIMALS: readonly [emoji: string, name: string][] = [
  ['🐥', 'Küken'], ['🐰', 'Hase'], ['🐱', 'Katze'], ['🐶', 'Hund'], ['🐹', 'Hamster'],
  ['🦊', 'Fuchs'], ['🐼', 'Panda'], ['🐸', 'Frosch'], ['🐧', 'Pinguin'], ['🦁', 'Löwe'],
  ['🐨', 'Koala'], ['🐯', 'Tiger'], ['🦄', 'Einhorn'], ['🐢', 'Schildkröte'], ['🐙', 'Krake'],
  ['🦉', 'Eule'], ['🐬', 'Delfin'], ['🦋', 'Schmetterling'], ['🐘', 'Elefant'], ['🦒', 'Giraffe'],
  ['🦔', 'Igel'], ['🐳', 'Wal'], ['🦜', 'Papagei'], ['🦖', 'Dino'], ['🐉', 'Drache'],
]

const STAGE_LABELS: Record<Stage, string> = {
  egg: 'Ei',
  cracking: 'Ei mit Riss',
  hatched: 'geschlüpft',
  grown: 'groß',
}

const EGG = `
  <svg viewBox="0 0 100 120" aria-hidden="true">
    <path class="shell" d="M50 5C76 5 94 45 94 73a44 42 0 0 1-88 0C6 45 24 5 50 5Z"/>
    <circle class="spot" cx="33" cy="48" r="8"/>
    <circle class="spot" cx="68" cy="38" r="6"/>
    <circle class="spot" cx="66" cy="86" r="10"/>
    <circle class="spot" cx="30" cy="90" r="6"/>
    <path class="crack" d="M10 62l14 9 11-13 13 15 12-14 12 13 17-10"/>
  </svg>`

export function creatureElement(trioId: string, stage: Stage): HTMLElement {
  const index = TRIOS.findIndex((trio) => trio.id === trioId)
  const [emoji, name] = ANIMALS[index]!
  const element = document.createElement('div')
  element.className = `creature ${stage}`
  element.dataset.stage = stage
  element.style.setProperty('--hue', String((index * 67) % 360))
  element.setAttribute('role', 'img')

  if (stage === 'egg' || stage === 'cracking') {
    element.innerHTML = EGG
    element.setAttribute('aria-label', STAGE_LABELS[stage])
  } else {
    const animal = document.createElement('span')
    animal.textContent = emoji
    element.append(animal)
    element.setAttribute('aria-label', `${name}, ${STAGE_LABELS[stage]}`)
  }
  return element
}
