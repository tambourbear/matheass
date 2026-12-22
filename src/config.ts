/** Values to tune after watching real sessions. */
export const SESSION_MS = 3 * 60 * 1000
export const QUICK_RECALL_MS = 3000
export const MAX_TRIOS_IN_LEARNING = 4
export const DAYS_UNTIL_GROWN = 3
export const OPENING_QUESTIONS = 2
/** A missed fact returns after this many other questions. */
export const RETRY_AFTER_MIN = 2
export const RETRY_AFTER_MAX = 4
/** Questions between two new trios, so that they arrive one by one. */
export const QUESTIONS_BETWEEN_NEW_TRIOS = 3

export const WEIGHTS = { wrong: 8, unseen: 5, slow: 4, canGrow: 3, known: 1 }
