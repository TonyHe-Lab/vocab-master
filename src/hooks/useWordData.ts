import { useCallback, useState, useEffect } from 'react'
import type { WordEntry } from '../types'
import { fetchWordData, createFallbackEntry } from '../lib/dictionary'
import { analyzeEtymology } from '../lib/etymology'
import { getEmojiForWord, getColorSeedForWord } from '../lib/wordArt'
import { loadWords, saveWords } from '../lib/storage'

/**
 * Central hook for managing the word library.
 * Handles fetching dictionary data, etymology analysis, and persistence.
 * Data is isolated per-user via localStorage namespacing.
 */
export function useWordData(userId: string | undefined) {
  const [words, setWords] = useState<WordEntry[]>([])
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null)

  // Reload words from storage when the user changes (login / switch user)
  useEffect(() => {
    if (!userId) {
      setWords([])
      return
    }
    setWords(loadWords(userId))
  }, [userId])

  const persist = useCallback(
    (updated: WordEntry[]) => {
      setWords(updated)
      if (userId) {
        saveWords(userId, updated)
      }
    },
    [userId],
  )

  /**
   * Process a list of raw words: fetch dictionary data + etymology for each.
   * Skips words already in the library.
   */
  const addWords = useCallback(
    async (rawWords: string[]): Promise<number> => {
      if (!userId) return 0

      setLoading(true)
      setProgress({ current: 0, total: rawWords.length })

      const existingSet = new Set(words.map((w) => w.word.toLowerCase()))
      const newWords = rawWords.filter((w) => !existingSet.has(w.toLowerCase()))

      if (newWords.length === 0) {
        setLoading(false)
        setProgress(null)
        return 0
      }

      const entries: WordEntry[] = []
      let addedCount = 0

      for (let i = 0; i < newWords.length; i++) {
        const word = newWords[i]
        setProgress({ current: i + 1, total: newWords.length })

        try {
          const dictData = await fetchWordData(word)
          const etymology = analyzeEtymology(word)

          // Build example sentence
          let exampleSentence = ''
          let exampleTranslation = ''
          if (dictData && dictData.definitions.length > 0) {
            const def = dictData.definitions[0]
            if (def.examples.length > 0) {
              exampleSentence = def.examples[0]
            } else if (def.meanings.length > 0) {
              exampleSentence = `The word "${word}" means: ${def.meanings[0]}`
            }
            exampleTranslation = `${def.partOfSpeech}. ${def.meanings[0] || ''}`
          }

          const entry: WordEntry = {
            id: `${word}-${Date.now()}-${i}`,
            word,
            phonetics: dictData?.phonetics || (createFallbackEntry(word).phonetics || []),
            definitions: dictData?.definitions || (createFallbackEntry(word).definitions || []),
            etymology: etymology.parts,
            etymologyNote: etymology.note,
            exampleSentence,
            exampleTranslation,
            emoji: getEmojiForWord(word),
            colorSeed: getColorSeedForWord(word),
            mastered: false,
            createdAt: Date.now(),
          }

          entries.push(entry)
          addedCount++
        } catch {
          // Skip failed words
        }

        // Small delay to avoid rate limiting
        if (i < newWords.length - 1) {
          await new Promise((r) => setTimeout(r, 200))
        }
      }

      if (entries.length > 0) {
        persist([...words, ...entries])
      }

      setLoading(false)
      setProgress(null)
      return addedCount
    },
    [words, persist, userId],
  )

  const toggleMastered = useCallback(
    (id: string) => {
      const updated = words.map((w) =>
        w.id === id ? { ...w, mastered: !w.mastered } : w,
      )
      persist(updated)
    },
    [words, persist],
  )

  const removeWord = useCallback(
    (id: string) => {
      persist(words.filter((w) => w.id !== id))
    },
    [words, persist],
  )

  const clearAll = useCallback(() => {
    persist([])
  }, [persist])

  /**
   * Import pre-built WordEntry objects directly (no API calls).
   * Used for importing preset vocabulary with pre-filled phonetics/roots/examples.
   */
  const addPresetWords = useCallback(
    (entries: WordEntry[]): number => {
      const existingSet = new Set(words.map((w) => w.word.toLowerCase()))
      const newEntries = entries.filter((e) => !existingSet.has(e.word.toLowerCase()))

      if (newEntries.length === 0) return 0

      persist([...words, ...newEntries])
      return newEntries.length
    },
    [words, persist],
  )

  const addSingleWord = useCallback(
    async (word: string): Promise<boolean> => {
      if (!userId) return false

      const w = word.toLowerCase().trim()
      if (!w || words.some((e) => e.word.toLowerCase() === w)) return false

      setLoading(true)
      try {
        const dictData = await fetchWordData(w)
        const etymology = analyzeEtymology(w)

        let exampleSentence = ''
        let exampleTranslation = ''
        if (dictData && dictData.definitions.length > 0) {
          const def = dictData.definitions[0]
          if (def.examples.length > 0) {
            exampleSentence = def.examples[0]
          } else if (def.meanings.length > 0) {
            exampleSentence = `The word "${w}" means: ${def.meanings[0]}`
          }
          exampleTranslation = `${def.partOfSpeech}. ${def.meanings[0] || ''}`
        }

        const entry: WordEntry = {
          id: `${w}-${Date.now()}`,
          word: w,
          phonetics: dictData?.phonetics || (createFallbackEntry(w).phonetics || []),
          definitions: dictData?.definitions || (createFallbackEntry(w).definitions || []),
          etymology: etymology.parts,
          etymologyNote: etymology.note,
          exampleSentence,
          exampleTranslation,
          emoji: getEmojiForWord(w),
          colorSeed: getColorSeedForWord(w),
          mastered: false,
          createdAt: Date.now(),
        }

        persist([...words, entry])
        setLoading(false)
        return true
      } catch {
        setLoading(false)
        return false
      }
    },
    [words, persist, userId],
  )

  return {
    words,
    loading,
    progress,
    addWords,
    addSingleWord,
    addPresetWords,
    toggleMastered,
    removeWord,
    clearAll,
  }
}
