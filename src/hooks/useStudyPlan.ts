import { useCallback, useState, useEffect, useMemo } from 'react'
import type { StudyPlan, CheckInRecord, LevelInfo, WordEntry } from '../types'
import { loadPlan, savePlan } from '../lib/storage'

/** Level definitions — progress milestones based on total mastered words */
export const LEVELS: LevelInfo[] = [
  { level: 1, name: '初学者',     requiredMastered: 0,   icon: '🌱', color: 'from-green-300 to-green-500' },
  { level: 2, name: '小有所成',   requiredMastered: 20,  icon: '⭐', color: 'from-blue-300 to-blue-500' },
  { level: 3, name: '勤学之士',   requiredMastered: 50,  icon: '🔥', color: 'from-orange-300 to-orange-500' },
  { level: 4, name: '词汇达人',   requiredMastered: 100, icon: '💎', color: 'from-purple-300 to-purple-500' },
  { level: 5, name: '词汇大师',   requiredMastered: 200, icon: '👑', color: 'from-yellow-300 to-yellow-500' },
]

/** Get today's date as YYYY-MM-DD (local time) */
function getTodayStr(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Hash a string into a 32-bit integer (for PRNG seeding) */
function hashString(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Mulberry32 — tiny deterministic PRNG */
function mulberry32(seed: number) {
  let a = seed
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Seeded Fisher-Yates shuffle — deterministic for a given seed */
function seededShuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr]
  const rng = mulberry32(seed)
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Calculate days between two YYYY-MM-DD strings */
function daysBetween(a: string, b: string): number {
  const da = new Date(a + 'T00:00:00')
  const db = new Date(b + 'T00:00:00')
  return Math.round((db.getTime() - da.getTime()) / 86400000)
}

/** Get the date string N days ago */
function daysAgoStr(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Default plan for new users */
function createDefaultPlan(): StudyPlan {
  return {
    dailyGoal: 20,
    currentLevel: 1,
    totalMastered: 0,
    lastCheckInDate: null,
    streak: 0,
    checkIns: [],
  }
}

export function useStudyPlan(userId: string | undefined, words: WordEntry[]) {
  const [plan, setPlan] = useState<StudyPlan | null>(null)
  const [todayStudied, setTodayStudied] = useState(0)
  const [todayMastered, setTodayMastered] = useState(0)

  // Load plan on mount / user change
  useEffect(() => {
    if (!userId) {
      setPlan(null)
      return
    }
    const loaded = loadPlan(userId)
    if (loaded) {
      // Reset daily counters if it's a new day
      const today = getTodayStr()
      if (loaded.lastCheckInDate !== today) {
        setTodayStudied(0)
        setTodayMastered(0)
      }
      setPlan(loaded)
    } else {
      setPlan(createDefaultPlan())
    }
  }, [userId])

  // Sync totalMastered with actual word data
  const actualMastered = useMemo(
    () => words.filter((w) => w.mastered).length,
    [words],
  )

  // Derive current level from mastered count
  const currentLevelInfo = useMemo(() => {
    let info = LEVELS[0]
    for (const lvl of LEVELS) {
      if (actualMastered >= lvl.requiredMastered) info = lvl
    }
    return info
  }, [actualMastered])

  const nextLevel = useMemo(() => {
    return LEVELS.find((l) => l.requiredMastered > actualMastered) || null
  }, [actualMastered])

  // Persist plan helper
  const persistPlan = useCallback(
    (updated: StudyPlan) => {
      setPlan(updated)
      if (userId) {
        savePlan(userId, updated)
      }
    },
    [userId],
  )

  /** Update daily goal */
  const setDailyGoal = useCallback(
    (goal: number) => {
      if (!plan) return
      persistPlan({ ...plan, dailyGoal: Math.max(1, Math.min(100, goal)) })
    },
    [plan, persistPlan],
  )

  /** Record that a word was studied (called from StudyMode navigation) */
  const recordStudy = useCallback(() => {
    setTodayStudied((s) => s + 1)
  }, [])

  /** Record that a word was mastered today */
  const recordMastery = useCallback(() => {
    setTodayMastered((m) => m + 1)
  }, [])

  /** Whether the user can check in today */
  const canCheckIn = useMemo(() => {
    if (!plan) return false
    const today = getTodayStr()
    if (plan.lastCheckInDate === today) return false
    // Must have studied at least 1 word today, or have some mastered words
    return todayStudied > 0 || todayMastered > 0
  }, [plan, todayStudied, todayMastered])

  /** Whether the daily goal is met */
  const goalMet = useMemo(() => {
    if (!plan) return false
    return todayStudied >= plan.dailyGoal
  }, [plan, todayStudied])

  /** Check in for today */
  const checkIn = useCallback(() => {
    if (!plan || !canCheckIn) return false
    const today = getTodayStr()
    const record: CheckInRecord = {
      date: today,
      wordsStudied: todayStudied,
      wordsMastered: todayMastered,
      checkedAt: Date.now(),
    }

    // Calculate streak
    let newStreak = 1
    if (plan.lastCheckInDate) {
      const gap = daysBetween(plan.lastCheckInDate, today)
      if (gap === 1) {
        newStreak = plan.streak + 1
      } else if (gap === 0) {
        // Same day (shouldn't happen due to canCheckIn check, but safety)
        newStreak = plan.streak
      }
      // gap > 1 means streak broken, reset to 1
    }

    const updated: StudyPlan = {
      ...plan,
      lastCheckInDate: today,
      streak: newStreak,
      totalMastered: actualMastered,
      currentLevel: currentLevelInfo.level,
      checkIns: [...plan.checkIns, record],
    }
    persistPlan(updated)
    return true
  }, [plan, canCheckIn, todayStudied, todayMastered, actualMastered, currentLevelInfo, persistPlan])

  /** Has the user already checked in today? */
  const checkedInToday = useMemo(() => {
    if (!plan) return false
    return plan.lastCheckInDate === getTodayStr()
  }, [plan])

  /** Get check-in status for the last N days (for calendar display) */
  const recentCheckIns = useMemo(() => {
    if (!plan) return []
    const days: { date: string; checked: boolean; record?: CheckInRecord }[] = []
    for (let i = 6; i >= 0; i--) {
      const dateStr = daysAgoStr(i)
      const record = plan.checkIns.find((c) => c.date === dateStr)
      days.push({ date: dateStr, checked: !!record, record })
    }
    return days
  }, [plan])

  /** Get today's target words — randomly selected from unmastered words.
   *  Uses a seed based on date + userId so the selection is stable within
   *  the same day for the same user, but changes each new day. */
  const todayWords = useMemo(() => {
    if (!plan) return []
    const unmastered = words.filter((w) => !w.mastered)
    if (unmastered.length <= plan.dailyGoal) return unmastered
    const seed = hashString(getTodayStr() + '|' + (userId ?? ''))
    return seededShuffle(unmastered, seed).slice(0, plan.dailyGoal)
  }, [words, plan, userId])

  return {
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
  }
}
