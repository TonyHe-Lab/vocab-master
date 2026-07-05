import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { WordEntry } from '../types'
import { StudyMode } from './StudyMode'
import { LEVELS } from '../hooks/useStudyPlan'

interface PlanModeProps {
  words: WordEntry[]
  todayStudied: number
  todayMastered: number
  actualMastered: number
  dailyGoal: number
  currentLevel: number
  currentLevelName: string
  currentLevelIcon: string
  currentLevelColor: string
  nextLevelName: string | null
  nextLevelRequired: number | null
  streak: number
  canCheckIn: boolean
  checkedInToday: boolean
  goalMet: boolean
  recentCheckIns: { date: string; checked: boolean; record?: { wordsStudied: number; wordsMastered: number } }[]
  todayWords: WordEntry[]
  onSetDailyGoal: (goal: number) => void
  onRecordStudy: () => void
  onRecordMastery: () => void
  onCheckIn: () => boolean
  onSpeak: (text: string) => void
  onPlayAudio: (audioUrl: string, fallbackText: string) => void
  onToggleMastered: (id: string) => void
  speakingText: string | null
}

/** Format date string YYYY-MM-DD to weekday label */
function dayLabel(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = Math.round((today.getTime() - d.getTime()) / 86400000)
  if (diff === 0) return '今天'
  if (diff === 1) return '昨天'
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  return `周${weekdays[d.getDay()]}`
}

export function PlanMode(props: PlanModeProps) {
  const {
    words,
    todayStudied,
    todayMastered,
    actualMastered,
    dailyGoal,
    currentLevel,
    currentLevelName,
    currentLevelIcon,
    currentLevelColor,
    nextLevelName,
    nextLevelRequired,
    streak,
    canCheckIn,
    checkedInToday,
    goalMet,
    recentCheckIns,
    todayWords,
    onSetDailyGoal,
    onRecordStudy,
    onRecordMastery,
    onCheckIn,
    onSpeak,
    onPlayAudio,
    onToggleMastered,
    speakingText,
  } = props

  const [studying, setStudying] = useState(false)
  const [checkInAnim, setCheckInAnim] = useState(false)
  const [showGoalPicker, setShowGoalPicker] = useState(false)

  const progressPercent = dailyGoal > 0 ? Math.min(100, (todayStudied / dailyGoal) * 100) : 0

  // Level progress
  const levelStart = LEVELS[currentLevel - 1]?.requiredMastered ?? 0
  const levelEnd = nextLevelRequired ?? actualMastered + 50
  const levelProgress = nextLevelRequired
    ? Math.min(100, ((actualMastered - levelStart) / (nextLevelRequired - levelStart)) * 100)
    : 100

  const handleCheckIn = useCallback(() => {
    const success = onCheckIn()
    if (success) {
      setCheckInAnim(true)
      setTimeout(() => setCheckInAnim(false), 2000)
    }
  }, [onCheckIn])

  // ---- Study mode embedded view ----
  if (studying) {
    return (
      <div>
        <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-4">
          <button
            onClick={() => setStudying(false)}
            className="flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-700 font-medium transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            返回计划
          </button>
        </div>
        <StudyMode
          words={words}
          onSpeak={onSpeak}
          onPlayAudio={onPlayAudio}
          onToggleMastered={onToggleMastered}
          speakingText={speakingText}
          onStudy={onRecordStudy}
          onMastery={onRecordMastery}
          studyWords={todayWords}
        />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* ---- Level Card ---- */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-white border border-ink-100 card-shadow"
      >
        {/* Gradient header */}
        <div className={`h-24 bg-gradient-to-r ${currentLevelColor} relative`}>
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }} />
          <div className="absolute bottom-4 left-6 flex items-end gap-3">
            <span className="text-4xl drop-shadow-lg">{currentLevelIcon}</span>
            <div className="pb-1">
              <p className="text-white/80 text-xs font-medium">当前等级</p>
              <p className="text-white text-lg font-bold">{currentLevelName}</p>
            </div>
          </div>
          <div className="absolute top-4 right-6 text-right">
            <p className="text-white/80 text-xs">已掌握</p>
            <p className="text-white text-2xl font-extrabold">{actualMastered}</p>
          </div>
        </div>

        {/* Level progress bar */}
        <div className="px-6 py-4">
          {nextLevelName ? (
            <>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-ink-500">
                  距离 <span className="font-semibold text-ink-700">{nextLevelName}</span> 还需 {nextLevelRequired! - actualMastered} 个
                </span>
                <span className="text-xs text-ink-400">{actualMastered} / {nextLevelRequired}</span>
              </div>
              <div className="h-2.5 bg-ink-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-brand-400 to-brand-600 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${levelProgress}%` }}
                  transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                />
              </div>
            </>
          ) : (
            <p className="text-sm text-center font-semibold text-ink-600 py-1">
              🎉 已达到最高等级！你是真正的词汇大师
            </p>
          )}
        </div>
      </motion.div>

      {/* ---- Today's Progress + Check-in ---- */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="rounded-3xl bg-white border border-ink-100 card-shadow p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-ink-800">今日学习</h3>
          {checkedInToday && (
            <span className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2.5 py-1 rounded-full">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              今日已打卡
            </span>
          )}
        </div>

        {/* Progress ring */}
        <div className="flex items-center gap-6">
          <div className="relative w-28 h-28 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#f1f5f9" strokeWidth="8" />
              <motion.circle
                cx="50" cy="50" r="42" fill="none"
                stroke={goalMet ? '#22c55e' : '#ed7611'}
                strokeWidth="8" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 42}
                initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - progressPercent / 100) }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-ink-800">{todayStudied}</span>
              <span className="text-xs text-ink-400">/ {dailyGoal}</span>
            </div>
          </div>

          <div className="flex-1 space-y-3">
            {/* Stats row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-ink-50 rounded-2xl p-3 text-center">
                <p className="text-xl font-bold text-brand-500">{todayMastered}</p>
                <p className="text-xs text-ink-400 mt-0.5">今日掌握</p>
              </div>
              <div className="bg-ink-50 rounded-2xl p-3 text-center">
                <p className="text-xl font-bold text-orange-500">{streak}</p>
                <p className="text-xs text-ink-400 mt-0.5">连续天数</p>
              </div>
            </div>

            {/* Check-in button */}
            {!checkedInToday && (
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleCheckIn}
                disabled={!canCheckIn}
                className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                  canCheckIn
                    ? 'bg-gradient-to-r from-brand-400 to-brand-600 text-white shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/30'
                    : 'bg-ink-100 text-ink-300 cursor-not-allowed'
                }`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {canCheckIn ? '打卡' : '学习后才能打卡'}
              </motion.button>
            )}
          </div>
        </div>

        {/* Goal met celebration */}
        <AnimatePresence>
          {goalMet && !checkedInToday && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 bg-green-50 rounded-xl px-4 py-2.5 flex items-center gap-2"
            >
              <span className="text-lg">🎉</span>
              <p className="text-sm text-green-600 font-medium">
                太棒了！已完成今日目标，记得打卡哦
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Check-in success animation */}
        <AnimatePresence>
          {checkInAnim && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="mt-3 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl px-4 py-3 flex items-center gap-3 border border-orange-100"
            >
              <motion.span
                initial={{ rotate: -20, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                className="text-3xl"
              >
                🔥
              </motion.span>
              <div>
                <p className="text-sm font-bold text-orange-600">打卡成功！</p>
                <p className="text-xs text-orange-400">
                  连续 {streak} 天，继续保持！
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ---- Daily Goal Setting ---- */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-3xl bg-white border border-ink-100 card-shadow p-5"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            <h3 className="text-sm font-bold text-ink-800">每日目标</h3>
          </div>
          <button
            onClick={() => setShowGoalPicker((v) => !v)}
            className="text-sm font-semibold text-brand-500 hover:text-brand-600 transition-colors"
          >
            {dailyGoal} 个/天
          </button>
        </div>

        <AnimatePresence>
          {showGoalPicker && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-4 flex items-center gap-2 flex-wrap">
                {[10, 15, 20, 30, 50, 80].map((g) => (
                  <button
                    key={g}
                    onClick={() => {
                      onSetDailyGoal(g)
                      setShowGoalPicker(false)
                    }}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                      dailyGoal === g
                        ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
                        : 'bg-ink-50 text-ink-500 hover:bg-ink-100'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ---- Check-in Calendar (last 7 days) ---- */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="rounded-3xl bg-white border border-ink-100 card-shadow p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <svg className="w-5 h-5 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="text-sm font-bold text-ink-800">打卡记录</h3>
          <span className="ml-auto text-xs text-ink-400">最近 7 天</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          {recentCheckIns.map((day, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
              <span className="text-xs text-ink-400 font-medium">{dayLabel(day.date)}</span>
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${
                  day.checked
                    ? 'bg-gradient-to-br from-brand-400 to-brand-600 text-white shadow-md shadow-brand-500/20'
                    : 'bg-ink-50 text-ink-300'
                }`}
              >
                {day.checked ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  new Date(day.date + 'T00:00:00').getDate()
                )}
              </motion.div>
              {day.record && (
                <span className="text-[10px] text-ink-400">{day.record.wordsStudied}词</span>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* ---- Today's Words Preview ---- */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-3xl bg-white border border-ink-100 card-shadow p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <h3 className="text-sm font-bold text-ink-800">今日单词</h3>
          </div>
          <span className="text-xs text-ink-400">{todayWords.length} 个待学</span>
        </div>

        {todayWords.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">📚</div>
            <p className="text-sm text-ink-400 mb-3">
              {actualMastered === words.length && words.length > 0
                ? '所有单词都已掌握，去添加更多吧！'
                : '暂无可学习的单词，先去导入单词'}
            </p>
          </div>
        ) : (
          <>
            {/* Word chips preview */}
            <div className="flex flex-wrap gap-2 mb-4">
              {todayWords.slice(0, 12).map((w) => (
                <span
                  key={w.id}
                  className="px-3 py-1.5 rounded-lg bg-ink-50 text-sm font-medium text-ink-600 border border-ink-100"
                >
                  {w.emoji} {w.word}
                </span>
              ))}
              {todayWords.length > 12 && (
                <span className="px-3 py-1.5 rounded-lg bg-brand-50 text-sm font-medium text-brand-600">
                  +{todayWords.length - 12} 更多
                </span>
              )}
            </div>

            {/* Start studying button */}
            <button
              onClick={() => setStudying(true)}
              className="w-full py-3.5 bg-gradient-to-r from-brand-400 to-brand-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/30 transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              开始今日学习
            </button>
          </>
        )}
      </motion.div>
    </div>
  )
}
