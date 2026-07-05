import { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { WordEntry } from '../types'
import { Flashcard } from './Flashcard'
import { getCardColors } from '../lib/wordArt'

interface StudyModeProps {
  words: WordEntry[]
  onSpeak: (text: string) => void
  onPlayAudio: (audioUrl: string, fallbackText: string) => void
  onToggleMastered: (id: string) => void
  speakingText: string | null
}

export function StudyMode({ words, onSpeak, onPlayAudio, onToggleMastered, speakingText }: StudyModeProps) {
  const unmastered = useMemo(() => words.filter((w) => !w.mastered), [words])
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(0)
  const [studied, setStudied] = useState(0)

  const current = unmastered[index]

  const goNext = useCallback(() => {
    setDirection(1)
    setIndex((i) => (i + 1) % unmastered.length)
    setStudied((s) => s + 1)
  }, [unmastered.length])

  const goPrev = useCallback(() => {
    setDirection(-1)
    setIndex((i) => (i - 1 + unmastered.length) % unmastered.length)
  }, [unmastered.length])

  const handleMastered = useCallback(() => {
    if (current) {
      onToggleMastered(current.id)
      // Move to next after a short delay
      setTimeout(() => {
        setIndex((i) => Math.min(i, unmastered.length - 2))
        setStudied((s) => s + 1)
      }, 300)
    }
  }, [current, onToggleMastered, unmastered.length])

  if (words.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="w-20 h-20 mx-auto mb-5 rounded-3xl bg-ink-100 flex items-center justify-center">
          <svg className="w-10 h-10 text-ink-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-ink-700 mb-2">还没有单词可以学习</h3>
        <p className="text-ink-400 text-sm">先去导入一些单词吧</p>
      </div>
    )
  }

  if (unmastered.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="w-20 h-20 mx-auto mb-5 rounded-3xl bg-green-100 flex items-center justify-center"
        >
          <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </motion.div>
        <h3 className="text-xl font-bold text-ink-700 mb-2">全部掌握！</h3>
        <p className="text-ink-400 text-sm">你已经掌握了所有单词，太棒了！</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-ink-600">
            第 {index + 1} / {unmastered.length} 个
          </span>
          <span className="text-sm text-ink-400">
            已学习 {studied} 次
          </span>
        </div>
        <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-brand-400 to-brand-600 rounded-full"
            animate={{ width: `${((index + 1) / unmastered.length) * 100}%` }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          />
        </div>
      </div>

      {/* Flashcard */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={current.id}
          custom={direction}
          initial={{ opacity: 0, x: direction > 0 ? 100 : -100, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: direction > 0 ? -100 : 100, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <Flashcard
            entry={current}
            onSpeak={onSpeak}
            onPlayAudio={onPlayAudio}
            size="large"
            speakingText={speakingText}
          />
        </motion.div>
      </AnimatePresence>

      {/* Current word info */}
      <motion.div
        key={`info-${current.id}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 bg-white rounded-2xl p-4 card-shadow border border-ink-100"
      >
        {/* Etymology quick view */}
        {current.etymology.length > 0 && (
          <div className="mb-3">
            <p className="text-xs text-ink-400 font-medium mb-1.5">词源拆解</p>
            <div className="flex flex-wrap items-center gap-1">
              {current.etymology.map((part, i) => (
                <div key={i} className="flex items-center gap-1">
                  {i > 0 && <span className="text-ink-300 text-xs">+</span>}
                  <span className="text-xs px-2 py-0.5 rounded bg-ink-50 text-ink-600">
                    {part.part}
                    <span className="text-ink-400 ml-1">= {part.meaning}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Example sentence */}
        {current.exampleSentence && (
          <div>
            <p className="text-xs text-ink-400 font-medium mb-1">辅助例句</p>
            <p className="text-sm text-ink-600 italic">"{current.exampleSentence}"</p>
          </div>
        )}
      </motion.div>

      {/* Controls */}
      <div className="flex items-center gap-3 mt-6">
        <button
          onClick={goPrev}
          disabled={unmastered.length <= 1}
          className="w-12 h-12 rounded-full bg-white border border-ink-200 flex items-center justify-center hover:bg-ink-50 transition-colors disabled:opacity-40"
        >
          <svg className="w-5 h-5 text-ink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          onClick={handleMastered}
          className="flex-1 py-3 bg-green-50 text-green-600 rounded-xl font-medium text-sm hover:bg-green-100 transition-colors border border-green-200 flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          已掌握
        </button>

        <button
          onClick={goNext}
          disabled={unmastered.length <= 1}
          className="w-12 h-12 rounded-full bg-brand-500 text-white flex items-center justify-center hover:bg-brand-600 transition-colors disabled:opacity-40 shadow-lg shadow-brand-500/20"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}
