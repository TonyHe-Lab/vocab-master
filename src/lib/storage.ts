import type { WordEntry } from '../types'

const STORAGE_KEY = 'vocabmaster_words_v1'

export function loadWords(): WordEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as WordEntry[]
  } catch {
    return []
  }
}

export function saveWords(words: WordEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(words))
  } catch (e) {
    console.error('Failed to save words:', e)
  }
}

export function clearWords(): void {
  localStorage.removeItem(STORAGE_KEY)
}
