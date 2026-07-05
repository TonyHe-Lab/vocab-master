import type { WordEntry } from '../types'

const STORAGE_PREFIX = 'vocabmaster_words_v1'

function getKey(userId: string): string {
  return `${STORAGE_PREFIX}_${userId}`
}

export function loadWords(userId: string): WordEntry[] {
  try {
    const raw = localStorage.getItem(getKey(userId))
    if (!raw) return []
    return JSON.parse(raw) as WordEntry[]
  } catch {
    return []
  }
}

export function saveWords(userId: string, words: WordEntry[]): void {
  try {
    localStorage.setItem(getKey(userId), JSON.stringify(words))
  } catch (e) {
    console.error('Failed to save words:', e)
  }
}

export function clearWords(userId: string): void {
  localStorage.removeItem(getKey(userId))
}
