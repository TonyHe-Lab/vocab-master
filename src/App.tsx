import { useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { AppView } from './types'
import { Header } from './components/Header'
import { UploadPanel } from './components/UploadPanel'
import { WordList } from './components/WordList'
import { StudyMode } from './components/StudyMode'
import { PlanMode } from './components/PlanMode'
import { Login } from './components/Login'
import { useSpeech } from './hooks/useSpeech'
import { useWordData } from './hooks/useWordData'
import { useAuth } from './hooks/useAuth'
import { useStudyPlan } from './hooks/useStudyPlan'
import { generatePresetWords } from './data/presetWords'

export default function App() {
  const { user, loading: authLoading, login, logout } = useAuth()
  const [view, setView] = useState<AppView>('upload')
  const { speak, playAudio, speakingText } = useSpeech()
  const {
    words,
    loading,
    progress,
    addWords,
    addSingleWord,
    addPresetWords,
    toggleMastered,
    removeWord,
    clearAll,
  } = useWordData(user?.id)

  const {
    plan,
    todayStudied,
    todayMastered,
    actualMastered,
    currentLevelInfo,
    nextLevel,
    canCheckIn,
    checkedInToday,
    goalMet,
    recentCheckIns,
    todayWords,
    setDailyGoal,
    recordStudy,
    recordMastery,
    checkIn,
  } = useStudyPlan(user?.id, words)

  const handleWordsRecognized = useCallback(async (rawWords: string[]) => {
    const count = await addWords(rawWords)
    if (count > 0) {
      setView('library')
    }
  }, [addWords])

  const handleManualAdd = useCallback(async (word: string) => {
    return addSingleWord(word)
  }, [addSingleWord])

  const handleImportPreset = useCallback((): number => {
    const entries = generatePresetWords()
    const count = addPresetWords(entries)
    if (count > 0) {
      setView('library')
    }
    return count
  }, [addPresetWords])

  if (authLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-ink-50">
        <div className="w-10 h-10 rounded-full border-3 border-ink-100 border-t-brand-500 animate-spin" />
      </div>
    )
  }

  if (!user) {
    return <Login onLogin={login} />
  }

  const dailyGoal = plan?.dailyGoal ?? 20
  const streak = plan?.streak ?? 0

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <Header view={view} onViewChange={setView} wordCount={words.length} user={user} onLogout={logout} />

      <main className="flex-1 relative">
        {/* Loading overlay for batch import */}
        <AnimatePresence>
          {loading && progress && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[70] bg-ink-900/40 backdrop-blur-sm flex items-center justify-center p-6"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl"
              >
                <div className="w-12 h-12 mx-auto mb-4 rounded-full border-3 border-brand-200 border-t-brand-500 animate-spin" />
                <p className="text-sm font-semibold text-ink-700 mb-1">
                  正在导入单词...
                </p>
                <p className="text-xs text-ink-400">
                  {progress.current} / {progress.total} — 查词典 + 拆词源
                </p>
                <div className="h-1.5 bg-ink-100 rounded-full mt-4 overflow-hidden">
                  <div
                    className="h-full bg-brand-500 rounded-full transition-all"
                    style={{ width: `${(progress.current / progress.total) * 100}%` }}
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {view === 'upload' && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <UploadPanel
                onWordsRecognized={handleWordsRecognized}
                onManualAdd={handleManualAdd}
                onImportPreset={handleImportPreset}
                existingWordCount={words.length}
                loading={loading}
              />
            </motion.div>
          )}

          {view === 'library' && (
            <motion.div
              key="library"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <WordList
                words={words}
                onSpeak={speak}
                onPlayAudio={playAudio}
                onToggleMastered={toggleMastered}
                onRemove={removeWord}
                onClearAll={clearAll}
                speakingText={speakingText}
              />
            </motion.div>
          )}

          {view === 'study' && (
            <motion.div
              key="study"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <StudyMode
                words={words}
                onSpeak={speak}
                onPlayAudio={playAudio}
                onToggleMastered={toggleMastered}
                speakingText={speakingText}
                onStudy={recordStudy}
                onMastery={recordMastery}
              />
            </motion.div>
          )}

          {view === 'plan' && (
            <motion.div
              key="plan"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <PlanMode
                words={words}
                todayStudied={todayStudied}
                todayMastered={todayMastered}
                actualMastered={actualMastered}
                dailyGoal={dailyGoal}
                currentLevel={currentLevelInfo?.level ?? 1}
                currentLevelName={currentLevelInfo?.name ?? '初学者'}
                currentLevelIcon={currentLevelInfo?.icon ?? '🌱'}
                currentLevelColor={currentLevelInfo?.color ?? 'from-green-300 to-green-500'}
                nextLevelName={nextLevel?.name ?? null}
                nextLevelRequired={nextLevel?.requiredMastered ?? null}
                streak={streak}
                canCheckIn={canCheckIn}
                checkedInToday={checkedInToday}
                goalMet={goalMet}
                recentCheckIns={recentCheckIns}
                todayWords={todayWords}
                onSetDailyGoal={setDailyGoal}
                onRecordStudy={recordStudy}
                onRecordMastery={recordMastery}
                onCheckIn={checkIn}
                onSpeak={speak}
                onPlayAudio={playAudio}
                onToggleMastered={toggleMastered}
                speakingText={speakingText}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-ink-300">
        VocabMaster — OCR 识别 · 词典查询 · 词源拆解 · 发音朗读
      </footer>
    </div>
  )
}
