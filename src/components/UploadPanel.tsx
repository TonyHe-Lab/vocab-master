import { useCallback, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useOCR } from '../hooks/useOCR'
import type { RecognizedWord } from '../hooks/useOCR'
import { getPresetWordCount } from '../data/presetWords'

interface UploadPanelProps {
  onWordsRecognized: (words: string[]) => void
  onManualAdd: (word: string) => Promise<boolean>
  onImportPreset: () => number
  existingWordCount: number
  loading: boolean
}

export function UploadPanel({ onWordsRecognized, onManualAdd, onImportPreset, existingWordCount, loading }: UploadPanelProps) {
  const { status, progress, error, recognize, reset } = useOCR()
  const [preview, setPreview] = useState<string | null>(null)
  const [recognizedWords, setRecognizedWords] = useState<RecognizedWord[]>([])
  const [manualWord, setManualWord] = useState('')
  const [manualError, setManualError] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const [editWord, setEditWord] = useState('')  // for adding words in the edit panel
  const [presetImported, setPresetImported] = useState(false)
  const [presetImportCount, setPresetImportCount] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('请上传图片文件')
      return
    }

    // Show preview
    const url = URL.createObjectURL(file)
    setPreview(url)
    setRecognizedWords([])
    reset()

    // Run OCR
    const words = await recognize(file)
    setRecognizedWords(words)
  }, [recognize, reset])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }, [handleFile])

  // Toggle selection of a word
  const toggleWord = useCallback((index: number) => {
    setRecognizedWords((prev) =>
      prev.map((w, i) => (i === index ? { ...w, selected: !w.selected } : w))
    )
  }, [])

  // Remove a word from the list
  const removeWord = useCallback((index: number) => {
    setRecognizedWords((prev) => prev.filter((_, i) => i !== index))
  }, [])

  // Add a word manually in the edit panel
  const addWordToRecognized = useCallback(() => {
    const w = editWord.trim().toLowerCase()
    if (!w || !/^[a-z][a-z'-]*[a-z]?$/.test(w)) return
    // Don't add duplicates
    if (recognizedWords.some((rw) => rw.word === w)) return
    setRecognizedWords((prev) => [
      ...prev,
      { word: w, confidence: 1, isCommon: false, selected: true },
    ])
    setEditWord('')
  }, [editWord, recognizedWords])

  // Select / deselect all
  const toggleAll = useCallback((select: boolean) => {
    setRecognizedWords((prev) => prev.map((w) => ({ ...w, selected: select })))
  }, [])

  const selectedWords = recognizedWords.filter((w) => w.selected)

  const handleConfirmWords = useCallback(() => {
    if (selectedWords.length > 0) {
      onWordsRecognized(selectedWords.map((w) => w.word))
      setPreview(null)
      setRecognizedWords([])
      reset()
    }
  }, [selectedWords, onWordsRecognized, reset])

  const handleManualSubmit = useCallback(async () => {
    const word = manualWord.trim().toLowerCase()
    if (!word) return
    if (!/^[a-z][a-z'-]*$/.test(word)) {
      setManualError('请输入有效的英文单词')
      return
    }
    setManualError('')
    const success = await onManualAdd(word)
    if (success) {
      setManualWord('')
    } else {
      setManualError('该单词已在词库中或添加失败')
    }
  }, [manualWord, onManualAdd])

  const handlePresetImport = useCallback(() => {
    const count = onImportPreset()
    setPresetImported(true)
    setPresetImportCount(count)
  }, [onImportPreset])

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-ink-900 mb-3">
          上传单词照片，<span className="text-brand-500">智能识别</span>
        </h2>
        <p className="text-ink-500 text-base max-w-lg mx-auto">
          拍下或上传英语单词照片，自动 OCR 识别、查词典、拆词源、生成发音和卡通单词卡
        </p>
      </motion.div>

      {/* Upload Zone */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="relative"
      >
        <div
          onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative cursor-pointer rounded-3xl border-2 border-dashed transition-all duration-300 ${
            dragActive
              ? 'border-brand-400 bg-brand-50/50 scale-[1.01]'
              : 'border-ink-300 bg-white/60 hover:border-brand-300 hover:bg-brand-50/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />

          <div className="p-10 sm:p-14 text-center">
            <motion.div
              animate={dragActive ? { y: -4 } : { y: 0 }}
              className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/20"
            >
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </motion.div>

            <p className="text-lg font-semibold text-ink-800 mb-1">
              点击上传或拖拽图片到此处
            </p>
            <p className="text-sm text-ink-400">
              支持 JPG / PNG / WebP 格式
            </p>
          </div>
        </div>
      </motion.div>

      {/* OCR tip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-4 flex items-start gap-2 bg-blue-50/60 border border-blue-100 rounded-xl p-3"
      >
        <svg className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p className="text-xs text-blue-600 leading-relaxed">
          <span className="font-semibold">识别小贴士：</span>确保照片清晰、光线充足、文字对比度高。识别后可逐个审核、删除误识、补充遗漏的单词，再导入词库。
        </p>
      </motion.div>

      {/* OCR Processing */}
      <AnimatePresence>
        {status === 'processing' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-6"
          >
            <div className="bg-white rounded-2xl p-6 card-shadow border border-ink-100">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-5 h-5 rounded-full border-2 border-brand-200 border-t-brand-500 animate-spin" />
                <span className="text-sm font-medium text-ink-700">正在识别文字...</span>
                <span className="text-sm text-brand-500 font-semibold ml-auto">{progress}%</span>
              </div>
              <div className="h-2 bg-ink-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-brand-400 to-brand-600 rounded-full"
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: 'easeOut' }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preview + Results */}
      <AnimatePresence>
        {preview && status !== 'processing' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mt-6 space-y-4"
          >
            {/* Image preview */}
            <div className="bg-white rounded-2xl p-4 card-shadow border border-ink-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-ink-600">上传的图片</span>
                <button
                  onClick={() => { setPreview(null); setRecognizedWords([]); reset() }}
                  className="text-ink-400 hover:text-ink-600 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <img src={preview} alt="上传的单词照片" className="w-full rounded-xl max-h-64 object-contain bg-ink-50" />
            </div>

            {/* OCR Error */}
            {status === 'error' && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700">
                识别失败: {error}. 请尝试更清晰的图片或手动输入单词。
              </div>
            )}

            {/* Recognized words — editable */}
            {recognizedWords.length > 0 && (
              <div className="bg-white rounded-2xl p-6 card-shadow border border-ink-100">
                {/* Header with stats and controls */}
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-ink-700">
                      识别到 {recognizedWords.length} 个单词
                    </span>
                    <span className="text-xs text-brand-500 font-medium">
                      已选 {selectedWords.length} 个
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleAll(true)}
                      className="text-xs text-brand-500 hover:text-brand-600 font-medium px-2 py-1"
                    >
                      全选
                    </button>
                    <span className="text-ink-200">|</span>
                    <button
                      onClick={() => toggleAll(false)}
                      className="text-xs text-ink-400 hover:text-ink-600 font-medium px-2 py-1"
                    >
                      全不选
                    </button>
                  </div>
                </div>

                {/* Word chips — clickable to toggle, with delete */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {recognizedWords.map((rw, i) => (
                    <motion.div
                      key={`${rw.word}-${i}`}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className={`group flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium border transition-all cursor-pointer ${
                        rw.selected
                          ? rw.isCommon
                            ? 'bg-brand-50 text-brand-700 border-brand-200'
                            : 'bg-ink-50 text-ink-700 border-ink-200'
                          : 'bg-ink-50/30 text-ink-300 border-ink-100 line-through'
                      }`}
                      onClick={() => toggleWord(i)}
                    >
                      <span>{rw.word}</span>
                      {/* Confidence indicator dot */}
                      {rw.confidence >= 0.8 && (
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400" title="高置信度" />
                      )}
                      {/* Delete button */}
                      <button
                        onClick={(e) => { e.stopPropagation(); removeWord(i) }}
                        className="ml-1 opacity-0 group-hover:opacity-100 text-ink-300 hover:text-red-400 transition-all"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </motion.div>
                  ))}
                </div>

                {/* Add word input */}
                <div className="flex gap-2 mb-4 pb-4 border-b border-ink-100">
                  <input
                    type="text"
                    value={editWord}
                    onChange={(e) => setEditWord(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addWordToRecognized()}
                    placeholder="补充遗漏的单词..."
                    className="flex-1 px-3 py-2 bg-ink-50 border border-ink-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-transparent"
                  />
                  <button
                    onClick={addWordToRecognized}
                    disabled={!editWord.trim()}
                    className="px-4 py-2 bg-ink-100 text-ink-600 rounded-lg text-sm font-medium hover:bg-ink-200 transition-colors disabled:opacity-40 whitespace-nowrap flex items-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    添加
                  </button>
                </div>

                {/* Import button */}
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handleConfirmWords}
                  disabled={loading || selectedWords.length === 0}
                  className="w-full py-3.5 bg-gradient-to-r from-brand-500 to-brand-600 text-white rounded-xl font-semibold text-sm shadow-lg shadow-brand-500/20 hover:shadow-xl hover:shadow-brand-500/30 transition-all disabled:opacity-50"
                >
                  {loading ? '正在导入...' : `导入选中的 ${selectedWords.length} 个单词到词库`}
                </motion.button>

                {/* Legend */}
                <div className="flex items-center justify-center gap-4 mt-3 text-xs text-ink-400">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                    高置信度
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded bg-brand-50 border border-brand-200" />
                    常用词
                  </span>
                  <span>点击单词可选中/取消</span>
                </div>
              </div>
            )}

            {status === 'done' && recognizedWords.length === 0 && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-700">
                未识别到有效单词。请尝试更清晰的图片，或使用下方手动输入。
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preset Vocabulary Import */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.25 }}
        className="mt-8"
      >
        <div className="bg-gradient-to-br from-amber-50/70 to-orange-50/50 rounded-2xl p-5 border border-amber-200/80">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shrink-0 shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-amber-800 mb-1">
                预设词库 · 三 / 四年级补充词汇
              </h3>
              <p className="text-xs text-amber-600 mb-3 leading-relaxed">
                包含 {getPresetWordCount()} 个带音标、词根拆解、例句的词汇，一键导入无需联网查词典。
                {existingWordCount > 0 && (
                  <span className="text-amber-500"> 已有 {existingWordCount} 个单词，重复的会自动跳过。</span>
                )}
              </p>

              {presetImported ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-2 text-sm"
                >
                  {presetImportCount > 0 ? (
                    <span className="text-green-600 font-semibold flex items-center gap-1.5">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      已导入 {presetImportCount} 个新单词
                    </span>
                  ) : (
                    <span className="text-amber-600 font-medium">
                      所有单词已在词库中，无需重复导入
                    </span>
                  )}
                  <button
                    onClick={() => { setPresetImported(false); setPresetImportCount(0) }}
                    className="text-xs text-amber-500 hover:text-amber-700 underline ml-2"
                  >
                    再次导入
                  </button>
                </motion.div>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePresetImport}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold text-sm shadow-md shadow-amber-500/20 hover:shadow-lg hover:shadow-amber-500/30 transition-all"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  导入预设词库（{getPresetWordCount()} 个单词）
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Manual Input */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-8"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="flex-1 h-px bg-ink-200" />
          <span className="text-xs text-ink-400 font-medium">或手动输入</span>
          <div className="flex-1 h-px bg-ink-200" />
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={manualWord}
            onChange={(e) => setManualWord(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
            placeholder="输入英文单词，如 important"
            className="flex-1 px-4 py-3 bg-white border border-ink-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-transparent transition-all"
          />
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleManualSubmit}
            disabled={loading || !manualWord.trim()}
            className="px-6 py-3 bg-ink-900 text-white rounded-xl font-medium text-sm hover:bg-ink-800 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            添加
          </motion.button>
        </div>
        {manualError && (
          <p className="mt-2 text-sm text-red-500">{manualError}</p>
        )}
      </motion.div>

      {/* Features hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        {[
          { icon: 'M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z', title: '自动识别', desc: 'OCR 提取单词' },
          { icon: 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z', title: '发音', desc: '音标 + 语音朗读' },
          { icon: 'M4 6h16M4 10h16M4 14h16M4 18h16', title: '词源拆解', desc: '前缀 + 词根 + 后缀' },
          { icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z', title: '卡通卡片', desc: '翻转记忆' },
        ].map((f, i) => (
          <div key={i} className="bg-white/60 backdrop-blur rounded-2xl p-4 border border-ink-100 text-center">
            <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-brand-50 flex items-center justify-center">
              <svg className="w-5 h-5 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d={f.icon} />
              </svg>
            </div>
            <p className="text-sm font-semibold text-ink-800">{f.title}</p>
            <p className="text-xs text-ink-400 mt-0.5">{f.desc}</p>
          </div>
        ))}
      </motion.div>
    </div>
  )
}
