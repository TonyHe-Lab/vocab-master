import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { WordEntry } from '../types'
import { Flashcard } from './Flashcard'
import { WordDetail } from './WordDetail'

interface WordListProps {
  words: WordEntry[]
  onSpeak: (text: string) => void
  onPlayAudio: (audioUrl: string, fallbackText: string) => void
  onToggleMastered: (id: string) => void
  onRemove: (id: string) => void
  onClearAll: () => void
  speakingText: string | null
}

type FilterMode = 'all' | 'unmastered' | 'mastered'

export function WordList({ words, onSpeak, onPlayAudio, onToggleMastered, onRemove, onClearAll, speakingText }: WordListProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [filter, setFilter] = useState<FilterMode>('all')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    let result = words
    if (filter === 'unmastered') result = result.filter((w) => !w.mastered)
    if (filter === 'mastered') result = result.filter((w) => w.mastered)
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter((w) => w.word.includes(q))
    }
    return result
  }, [words, filter, search])

  const selected = words.find((w) => w.id === selectedId) || null

  if (words.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="w-20 h-20 mx-auto mb-5 rounded-3xl bg-ink-100 flex items-center justify-center">
          <svg className="w-10 h-10 text-ink-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-ink-700 mb-2">词库还是空的</h3>
        <p className="text-ink-400 text-sm">
          前往「导入单词」上传照片或手动添加单词
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索单词..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-ink-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-transparent"
          />
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-1 bg-ink-100 rounded-xl p-1">
          {([
            { id: 'all', label: '全部' },
            { id: 'unmastered', label: '未掌握' },
            { id: 'mastered', label: '已掌握' },
          ] as { id: FilterMode; label: string }[]).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === tab.id ? 'text-white' : 'text-ink-500 hover:text-ink-700'
              }`}
            >
              {filter === tab.id && (
                <motion.div
                  layoutId="filter-tab"
                  className="absolute inset-0 bg-brand-500 rounded-lg"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <span className="relative">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Clear all */}
        <button
          onClick={() => {
            if (confirm('确定要清空全部单词吗？此操作不可撤销。')) {
              onClearAll()
            }
          }}
          className="px-3 py-2 text-xs font-medium text-ink-400 hover:text-red-500 transition-colors"
        >
          清空
        </button>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 mb-5 text-sm">
        <span className="text-ink-500">
          共 <span className="font-bold text-ink-800">{words.length}</span> 个单词
        </span>
        <span className="text-green-500">
          已掌握 <span className="font-bold">{words.filter((w) => w.mastered).length}</span>
        </span>
        <span className="text-brand-500">
          待学习 <span className="font-bold">{words.filter((w) => !w.mastered).length}</span>
        </span>
      </div>

      {/* Word grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-ink-400 text-sm">
          没有符合条件的单词
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((entry, i) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.04, 0.4) }}
              className="space-y-2"
            >
              <Flashcard
                entry={entry}
                onSpeak={onSpeak}
                onPlayAudio={onPlayAudio}
                speakingText={speakingText}
              />

              {/* Quick actions bar */}
              <div className="flex items-center justify-between px-1">
                <button
                  onClick={() => setSelectedId(entry.id)}
                  className="text-xs text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  详情
                </button>
                <div className="flex items-center gap-2">
                  {entry.mastered && (
                    <span className="text-xs text-green-500 font-medium flex items-center gap-1">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      已掌握
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Detail modal */}
      <AnimatePresence>
        {selected && (
          <WordDetail
            entry={selected}
            onSpeak={onSpeak}
            onPlayAudio={onPlayAudio}
            onClose={() => setSelectedId(null)}
            onToggleMastered={() => {
              onToggleMastered(selected.id)
            }}
            onRemove={() => {
              onRemove(selected.id)
              setSelectedId(null)
            }}
            speakingText={speakingText}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
