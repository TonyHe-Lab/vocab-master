import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import type { WordEntry } from '../types'
import { getCardColors } from '../lib/wordArt'

interface FlashcardProps {
  entry: WordEntry
  onSpeak: (text: string) => void
  onPlayAudio: (audioUrl: string, fallbackText: string) => void
  size?: 'normal' | 'large'
  speakingText?: string | null
}

export function Flashcard({ entry, onSpeak, onPlayAudio, size = 'normal', speakingText = null }: FlashcardProps) {
  const [flipped, setFlipped] = useState(false)
  const colors = getCardColors(entry.colorSeed)
  const speaking = speakingText === entry.word

  const handleFlip = useCallback(() => {
    setFlipped((f) => !f)
  }, [])

  const handlePronounce = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    const audio = entry.phonetics.find((p) => p.audio)?.audio
    if (audio) {
      onPlayAudio(audio, entry.word)
    } else {
      onSpeak(entry.word)
    }
  }, [entry, onSpeak, onPlayAudio])

  const cardSize = size === 'large' ? 'h-80 sm:h-96' : 'h-64'

  return (
    <div
      className={`flip-card ${flipped ? 'flipped' : ''} cursor-pointer select-none`}
      onClick={handleFlip}
    >
      <div className={`flip-inner relative w-full ${cardSize}`}>
        {/* Front face: Word + phonetic + pronunciation */}
        <div
          className="flip-face absolute inset-0 rounded-3xl flex flex-col items-center justify-center p-6 border border-ink-100"
          style={{
            background: `linear-gradient(135deg, ${colors.bg} 0%, ${colors.bg2} 100%)`,
          }}
        >
          {/* Decorative top bar */}
          <div
            className="absolute top-0 left-0 right-0 h-1.5 rounded-t-3xl"
            style={{ background: colors.accent }}
          />

          {/* Emoji decoration top-right */}
          <div className="absolute top-4 right-4 text-2xl opacity-30">
            {entry.emoji}
          </div>

          {/* Word */}
          <h3
            className={`font-extrabold tracking-tight text-center mb-2 ${size === 'large' ? 'text-4xl sm:text-5xl' : 'text-3xl'}`}
            style={{ color: colors.text }}
          >
            {entry.word}
          </h3>

          {/* Phonetic */}
          {entry.phonetics[0]?.text && (
            <p className="text-sm text-ink-500 font-serif italic mb-4">
              {entry.phonetics[0].text}
            </p>
          )}

          {/* Pronounce button */}
          <button
            onClick={handlePronounce}
            disabled={speaking}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              speaking
                ? 'bg-brand-100 text-brand-600 scale-105'
                : 'bg-white/70 backdrop-blur hover:bg-white'
            }`}
            style={speaking ? {} : { color: colors.text }}
          >
            {speaking ? (
              <>
                {/* Animated sound wave bars */}
                <span className="flex items-end gap-0.5 h-4">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="w-1 bg-current rounded-full"
                      animate={{ height: ['4px', '14px', '6px'] }}
                      transition={{
                        duration: 0.6 + i * 0.15,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: i * 0.12,
                      }}
                    />
                  ))}
                </span>
                朗读中...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072M17.95 6.05a8 8 0 010 11.9M11 5L6 9H2v6h4l5 4V5z" />
                </svg>
                发音
              </>
            )}
          </button>

          {/* Flip hint */}
          <div className="absolute bottom-4 left-0 right-0 text-center">
            <span className="text-xs text-ink-400 inline-flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              点击翻转查看卡通图
            </span>
          </div>
        </div>

        {/* Back face: Cartoon illustration */}
        <div
          className="flip-face flip-back absolute inset-0 rounded-3xl flex flex-col items-center justify-center p-6 overflow-hidden border border-ink-100"
          style={{
            background: `linear-gradient(160deg, ${colors.bg2} 0%, ${colors.bg} 100%)`,
          }}
        >
          {/* Decorative pattern */}
          <CartoonDecoration seed={entry.colorSeed} />

          {/* Large emoji as "cartoon" */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            className={`relative z-10 mb-3 ${size === 'large' ? 'text-8xl' : 'text-7xl'}`}
          >
            {entry.emoji}
          </motion.div>

          {/* Word (smaller on back) */}
          <h3
            className={`font-bold tracking-tight text-center mb-1 ${size === 'large' ? 'text-2xl' : 'text-xl'}`}
            style={{ color: colors.text }}
          >
            {entry.word}
          </h3>

          {/* Short meaning */}
          {entry.definitions[0] && (
            <p className="text-xs text-center text-ink-500 max-w-[80%] line-clamp-2">
              {entry.definitions[0].meanings[0]}
            </p>
          )}

          {/* Flip back hint */}
          <div className="absolute bottom-4 left-0 right-0 text-center">
            <span className="text-xs text-ink-400">点击翻回</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Decorative SVG elements for the cartoon card back.
 */
function CartoonDecoration({ seed }: { seed: number }) {
  const positions = [
    { x: 10, y: 15, size: 20, opacity: 0.15 },
    { x: 80, y: 20, size: 28, opacity: 0.1 },
    { x: 15, y: 70, size: 24, opacity: 0.12 },
    { x: 85, y: 75, size: 18, opacity: 0.15 },
    { x: 50, y: 10, size: 16, opacity: 0.08 },
  ]

  return (
    <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
      {positions.map((pos, i) => {
        const hue = (seed + i * 60) % 360
        return (
          <circle
            key={i}
            cx={pos.x}
            cy={pos.y}
            r={pos.size}
            fill={`hsl(${hue}, 70%, 60%)`}
            opacity={pos.opacity}
          />
        )
      })}
      {/* Sparkles */}
      <g opacity={0.2}>
        <text x="20" y="30" fontSize="8" fill={`hsl(${seed}, 70%, 50%)`}>✦</text>
        <text x="75" y="85" fontSize="6" fill={`hsl(${(seed + 120) % 360}, 70%, 50%)`}>✦</text>
        <text x="90" y="50" fontSize="5" fill={`hsl(${(seed + 240) % 360}, 70%, 50%)`}>✦</text>
      </g>
    </svg>
  )
}
