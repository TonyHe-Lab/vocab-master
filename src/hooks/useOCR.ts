import { useCallback, useRef, useState } from 'react'
import Tesseract from 'tesseract.js'
import type { OcrStatus } from '../types'
import { validateAndFilterWords, fixOcrChars } from '../lib/wordValidator'

export interface RecognizedWord {
  word: string
  confidence: number
  isCommon: boolean
  selected: boolean
}

/**
 * Extract word candidates from Tesseract result data.
 * Uses word-level data when available (with individual word confidences),
 * and falls back to splitting full text on whitespace/punctuation.
 */
function extractWordCandidates(data: Tesseract.Page): { text: string; confidence: number }[] {
  // Use word-level data if Tesseract's word finder returned results
  if (data.words && data.words.length > 0) {
    return data.words
      .filter((w) => w.text && w.text.trim().length > 0)
      .map((w) => ({
        text: w.text.trim(),
        confidence: w.confidence / 100,  // Tesseract gives confidence 0-100
      }))
  }

  // Fallback: split on non-alpha characters
  const tokens = (data.text || '')
    .split(/[^a-zA-Z'\-]+/)
    .filter((w) => w.trim().length > 0)
  return tokens.map((w) => ({
    text: w.trim(),
    confidence: data.confidence / 100 || 0.5,
  }))
}

/**
 * OCR hook using Tesseract.js for client-side text recognition.
 * Tuned for word-list images with aggressive post-processing to filter noise.
 */
export function useOCR() {
  const [status, setStatus] = useState<OcrStatus>('idle')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const workerRef = useRef<Tesseract.Worker | null>(null)

  const recognize = useCallback(async (image: File | string): Promise<RecognizedWord[]> => {
    setStatus('processing')
    setProgress(0)
    setError(null)

    try {
      // Create worker with dual-pass progress tracking
      let currentPass = 0  // 0 = Pass 1 (PSM 6), 1 = Pass 2 (PSM 11)
      const worker = await Tesseract.createWorker('eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            // Split progress into two halves: 0-50% for pass 1, 50-100% for pass 2
            const passProgress = Math.round(m.progress * 100)
            const overall = currentPass === 0
              ? Math.round(passProgress * 0.5)        // 0 → 50%
              : Math.round(50 + passProgress * 0.5)   // 50% → 100%
            setProgress(overall)
          }
        },
      })

      workerRef.current = worker

      // ---- Run dual-pass OCR for maximum recall ----
      // PSM 6 (Uniform block): best for well-formatted printed word lists,
      //   paged content, and table-like layouts. Captures most text.
      // PSM 11 (Sparse text): catches any remaining isolated words that
      //   PSM 6 might miss (e.g. words in margins or irregular lines).
      // We merge results from both passes and deduplicate.
      
      const allCandidates = new Map<string, number>()  // word → max confidence

      // Pass 1: PSM 6 — Uniform block, the primary pass
      await worker.setParameters({
        tessedit_pageseg_mode: Tesseract.PSM.SINGLE_BLOCK,
        tessedit_char_whitelist: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ\'-',
        preserve_interword_spaces: '1',
      })

      const result1 = await worker.recognize(image)
      const words1 = extractWordCandidates(result1.data)
      for (const w of words1) {
        const existing = allCandidates.get(w.text) || 0
        allCandidates.set(w.text, Math.max(existing, w.confidence))
      }

      // Pass 2: PSM 11 — Sparse text, catches isolated/marginal words
      currentPass = 1
      await worker.setParameters({
        tessedit_pageseg_mode: Tesseract.PSM.SPARSE_TEXT,
        tessedit_char_whitelist: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ\'-',
        preserve_interword_spaces: '1',
      })

      const result2 = await worker.recognize(image)
      const words2 = extractWordCandidates(result2.data)
      for (const w of words2) {
        const existing = allCandidates.get(w.text) || 0
        allCandidates.set(w.text, Math.max(existing, w.confidence))
      }

      await worker.terminate()
      workerRef.current = null

      // Convert merged map back to candidate list
      let rawCandidates: { text: string; confidence: number }[] = []
      for (const [text, conf] of allCandidates) {
        rawCandidates.push({ text, confidence: conf })
      }

      // Fallback: split text manually if both passes returned nothing
      if (rawCandidates.length === 0) {
        const words = (result1.data.text || result2.data.text || '')
          .split(/[^a-zA-Z'\-]+/)
          .filter((w) => w.trim().length > 0)
        rawCandidates = words.map((w) => ({
          text: w.trim(),
          confidence: 0.5,
        }))
      }

      // ---- Post-processing pipeline ----

      // 2. Clean each candidate: fix OCR chars, lowercase, strip leading/trailing punctuation
      const cleaned = rawCandidates.map((c) => {
        let text = c.text
        // Fix common OCR misrecognition (0→o, 1→l, 5→s, etc.)
        text = fixOcrChars(text)
        // Lowercase
        text = text.toLowerCase()
        // Strip leading/trailing non-letters
        text = text.replace(/^[^a-z]+/, '').replace(/[^a-z]+$/, '')
        // Remove internal apostrophes/hyphens at edges
        text = text.replace(/^['-]+/, '').replace(/['-]+$/, '')
        return { text, confidence: c.confidence }
      })

      // 3. Filter: must have at least 2 letters, start with a letter
      const filtered = cleaned.filter((c) =>
        c.text.length >= 2 &&
        c.text.length <= 20 &&
        /^[a-z][a-z'\-]*[a-z]$|^[a-z][a-z]*$/.test(c.text)
      )

      // 4. Deduplicate, keeping highest confidence
      const dedupMap = new Map<string, number>()
      for (const c of filtered) {
        const existing = dedupMap.get(c.text) || 0
        if (c.confidence > existing) {
          dedupMap.set(c.text, c.confidence)
        }
      }

      // 5. Run word validation to filter noise
      const uniqueWords = Array.from(dedupMap.keys())
      const validated = validateAndFilterWords(uniqueWords, 0.4)

      // 6. Merge Tesseract confidence with validation confidence
      // If a word has high Tesseract confidence AND is validated, it's very likely real
      // If Tesseract confidence is low but word is validated as common, still include it
      const result: RecognizedWord[] = validated.map((v) => {
        const tessConf = dedupMap.get(v.word) || 0.5
        // Blend: if it's a common word, trust validation more; otherwise average
        const blended = v.isCommon
          ? Math.max(v.confidence, tessConf)
          : (v.confidence * 0.6 + tessConf * 0.4)

        return {
          word: v.word,
          confidence: Math.min(blended, 1),
          isCommon: v.isCommon,
          selected: true,  // Default: all selected for import
        }
      })

      setStatus('done')
      return result
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'OCR 识别失败'
      setError(msg)
      setStatus('error')
      return []
    }
  }, [])

  const reset = useCallback(() => {
    setStatus('idle')
    setProgress(0)
    setError(null)
  }, [])

  return { status, progress, error, recognize, reset }
}
