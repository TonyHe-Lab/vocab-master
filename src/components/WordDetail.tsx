import { motion, AnimatePresence } from 'framer-motion'
import type { WordEntry } from '../types'
import { getCardColors } from '../lib/wordArt'

interface WordDetailProps {
  entry: WordEntry
  onSpeak: (text: string) => void
  onPlayAudio: (audioUrl: string, fallbackText: string) => void
  onClose: () => void
  onToggleMastered: () => void
  onRemove: () => void
  speakingText?: string | null
}

const TYPE_LABELS: Record<string, { label: string; color: string; bg: string }> = {
  prefix: { label: '前缀', color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
  root: { label: '词根', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
  suffix: { label: '后缀', color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
}

export function WordDetail({ entry, onSpeak, onPlayAudio, onClose, onToggleMastered, onRemove, speakingText = null }: WordDetailProps) {
  const colors = getCardColors(entry.colorSeed)
  const speaking = speakingText === entry.word

  const handlePronounce = () => {
    const audio = entry.phonetics.find((p) => p.audio)?.audio
    if (audio) {
      onPlayAudio(audio, entry.word)
    } else {
      onSpeak(entry.word)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-ink-900/40 backdrop-blur-sm p-0 sm:p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%', opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: '100%', opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg max-h-[92vh] overflow-y-auto scrollbar-thin shadow-2xl"
      >
        {/* Header band */}
        <div
          className="relative h-28 flex items-center justify-center"
          style={{ background: `linear-gradient(135deg, ${colors.bg} 0%, ${colors.bg2} 100%)` }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/60 backdrop-blur flex items-center justify-center hover:bg-white transition-colors"
          >
            <svg className="w-5 h-5 text-ink-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="text-center">
            <div className="text-3xl mb-1">{entry.emoji}</div>
            <h2 className="text-2xl font-extrabold tracking-tight" style={{ color: colors.text }}>
              {entry.word}
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Phonetic + Pronunciation */}
          {entry.phonetics[0]?.text && (
            <div className="flex items-center gap-3">
              <span className="text-base text-ink-500 font-serif italic">
                {entry.phonetics[0].text}
              </span>
              <button
                onClick={handlePronounce}
                disabled={speaking}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  speaking
                    ? 'bg-brand-100 text-brand-600'
                    : 'bg-brand-50 text-brand-600 hover:bg-brand-100'
                }`}
              >
                {speaking ? (
                  <>
                    <span className="flex items-end gap-0.5 h-3">
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          className="w-0.5 bg-current rounded-full"
                          animate={{ height: ['3px', '10px', '4px'] }}
                          transition={{
                            duration: 0.5 + i * 0.1,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: i * 0.1,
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
                    朗读
                  </>
                )}
              </button>
            </div>
          )}

          {/* Etymology breakdown */}
          {entry.etymology.length > 0 && (
            <Section title="词源拆解" icon="M4 6h16M4 10h16M4 14h16M4 18h16">
              {/* Visual breakdown */}
              <div className="flex flex-wrap items-center gap-1.5 mb-3">
                {entry.etymology.map((part, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    {i > 0 && (
                      <span className="text-ink-300 text-sm">+</span>
                    )}
                    <span
                      className={`px-2.5 py-1 rounded-lg text-sm font-semibold border ${TYPE_LABELS[part.type]?.bg || 'bg-ink-50 border-ink-200'} ${TYPE_LABELS[part.type]?.color || 'text-ink-700'}`}
                    >
                      {part.part}
                    </span>
                  </div>
                ))}
              </div>

              {/* Part details */}
              <div className="space-y-2">
                {entry.etymology.map((part, i) => {
                  const label = TYPE_LABELS[part.type]
                  return (
                    <div key={i} className="flex items-start gap-3 p-2.5 rounded-lg bg-ink-50/50">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${label?.bg || ''} ${label?.color || ''} whitespace-nowrap`}>
                        {label?.label}
                      </span>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-semibold text-ink-800">"{part.part}"</span>
                        <span className="text-sm text-ink-500 ml-2">= {part.meaning}</span>
                        <span className="text-xs text-ink-400 ml-2">({part.origin})</span>
                      </div>
                    </div>
                  )
                })}
              </div>

              <p className="text-xs text-ink-400 mt-2 leading-relaxed whitespace-pre-line">
                {entry.etymologyNote}
              </p>
            </Section>
          )}

          {/* Definitions */}
          {entry.definitions.length > 0 && (
            <Section title="释义" icon="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z">
              <div className="space-y-3">
                {entry.definitions.map((def, i) => (
                  <div key={i}>
                    <span className="text-xs font-bold text-brand-500 uppercase tracking-wide">
                      {def.partOfSpeech}
                    </span>
                    <ul className="mt-1 space-y-1">
                      {def.meanings.map((m, j) => (
                        <li key={j} className="text-sm text-ink-700 flex items-start gap-2">
                          <span className="text-ink-300 mt-0.5">{j + 1}.</span>
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Example sentence */}
          {entry.exampleSentence && (
            <Section title="辅助例句" icon="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 3v-3z">
              <div className="bg-brand-50/50 border border-brand-100 rounded-xl p-3">
                <p className="text-sm text-ink-700 leading-relaxed italic">
                  "{entry.exampleSentence}"
                </p>
                {entry.exampleTranslation && (
                  <p className="text-xs text-ink-400 mt-2">
                    {entry.exampleTranslation}
                  </p>
                )}
                <button
                  onClick={() => onSpeak(entry.exampleSentence)}
                  className="mt-2 flex items-center gap-1.5 text-xs text-brand-500 hover:text-brand-600 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072M17.95 6.05a8 8 0 010 11.9M11 5L6 9H2v6h4l5 4V5z" />
                  </svg>
                  朗读例句
                </button>
              </div>
            </Section>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 pt-2">
            <button
              onClick={onToggleMastered}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                entry.mastered
                  ? 'bg-green-50 text-green-600 border border-green-200'
                  : 'bg-ink-100 text-ink-600 hover:bg-ink-200'
              }`}
            >
              {entry.mastered ? '已掌握' : '标记为已掌握'}
            </button>
            <button
              onClick={onRemove}
              className="px-4 py-2.5 rounded-xl text-sm font-medium bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
            >
              删除
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <svg className="w-4 h-4 text-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
        </svg>
        <h3 className="text-sm font-bold text-ink-700">{title}</h3>
      </div>
      {children}
    </div>
  )
}
