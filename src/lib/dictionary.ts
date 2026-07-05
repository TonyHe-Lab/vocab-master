import type { WordEntry, Phonetic, Definition } from '../types'

const API_BASE = 'https://api.dictionaryapi.dev/api/v2/entries/en'

export interface DictResult {
  phonetics: Phonetic[]
  definitions: Definition[]
  origin?: string
}

/**
 * Fetch word data from the free Dictionary API.
 * Returns phonetics (with audio), definitions, examples, and origin.
 */
export async function fetchWordData(word: string): Promise<DictResult | null> {
  try {
    const res = await fetch(`${API_BASE}/${encodeURIComponent(word.toLowerCase().trim())}`)
    if (!res.ok) return null
    const data = await res.json()
    if (!Array.isArray(data) || data.length === 0) return null

    const entry = data[0]
    const phonetics: Phonetic[] = (entry.phonetics || [])
      .filter((p: any) => p.text || p.audio)
      .map((p: any) => ({ text: p.text || '', audio: p.audio || '' }))

    // If no phonetic text but we have the word, generate a placeholder
    if (phonetics.length === 0) {
      phonetics.push({ text: `/${word}/` })
    }

    const definitions: Definition[] = []
    for (const meaning of entry.meanings || []) {
      const defs: string[] = []
      const examples: string[] = []
      for (const def of meaning.definitions || []) {
        if (def.definition) defs.push(def.definition)
        if (def.example) examples.push(def.example)
      }
      if (defs.length > 0) {
        definitions.push({
          partOfSpeech: meaning.partOfSpeech || '',
          meanings: defs.slice(0, 3),
          examples: examples.slice(0, 2),
        })
      }
    }

    return {
      phonetics,
      definitions,
      origin: entry.origin,
    }
  } catch {
    return null
  }
}

/**
 * Create a minimal WordEntry when the dictionary API fails.
 */
export function createFallbackEntry(word: string): Partial<WordEntry> {
  return {
    phonetics: [{ text: `/${word}/` }],
    definitions: [
      {
        partOfSpeech: 'unknown',
        meanings: ['（未找到词典释义，请手动添加）'],
        examples: [],
      },
    ],
  }
}
