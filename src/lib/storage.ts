import type { WordEntry, StudyPlan } from '../types'

const STORAGE_PREFIX = 'vocabmaster_words_v1'
const PLAN_PREFIX = 'vocabmaster_plan_v1'

function getWordKey(userId: string): string {
  return `${STORAGE_PREFIX}_${userId}`
}

function getPlanKey(userId: string): string {
  return `${PLAN_PREFIX}_${userId}`
}

// ---- Word storage ----

export function loadWords(userId: string): WordEntry[] {
  try {
    const raw = localStorage.getItem(getWordKey(userId))
    if (!raw) return []
    return JSON.parse(raw) as WordEntry[]
  } catch {
    return []
  }
}

export function saveWords(userId: string, words: WordEntry[]): void {
  try {
    localStorage.setItem(getWordKey(userId), JSON.stringify(words))
  } catch (e) {
    console.error('Failed to save words:', e)
  }
}

export function clearWords(userId: string): void {
  localStorage.removeItem(getWordKey(userId))
}

// ---- Plan storage ----

export function loadPlan(userId: string): StudyPlan | null {
  try {
    const raw = localStorage.getItem(getPlanKey(userId))
    if (!raw) return null
    return JSON.parse(raw) as StudyPlan
  } catch {
    return null
  }
}

export function savePlan(userId: string, plan: StudyPlan): void {
  try {
    localStorage.setItem(getPlanKey(userId), JSON.stringify(plan))
  } catch (e) {
    console.error('Failed to save plan:', e)
  }
}
