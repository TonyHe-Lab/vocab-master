export interface Phonetic {
  text: string
  audio?: string
}

export interface Definition {
  partOfSpeech: string
  meanings: string[]
  examples: string[]
}

export interface EtymologyPart {
  type: 'prefix' | 'root' | 'suffix'
  part: string
  meaning: string
  origin: string
}

export interface WordEntry {
  id: string
  word: string
  phonetics: Phonetic[]
  definitions: Definition[]
  etymology: EtymologyPart[]
  etymologyNote: string
  exampleSentence: string
  exampleTranslation: string
  emoji: string
  colorSeed: number
  mastered: boolean
  createdAt: number
}

export type AppView = 'upload' | 'library' | 'study' | 'plan'

export type OcrStatus = 'idle' | 'processing' | 'done' | 'error'

export interface User {
  id: string
  nickname: string
  avatar: string
  loginMethod: 'wechat' | 'phone'
  phone?: string
  loginAt: number
}

// ---- Plan Mode Types ----

/** A single check-in record (one per day) */
export interface CheckInRecord {
  /** Date string: YYYY-MM-DD */
  date: string
  /** Words studied that day */
  wordsStudied: number
  /** Words mastered that day */
  wordsMastered: number
  /** Timestamp of check-in */
  checkedAt: number
}

/** Study plan configuration */
export interface StudyPlan {
  /** Daily word goal */
  dailyGoal: number
  /** Current level (1-based) */
  currentLevel: number
  /** Total words mastered across all time */
  totalMastered: number
  /** Date string of last check-in: YYYY-MM-DD */
  lastCheckInDate: string | null
  /** Consecutive check-in days */
  streak: number
  /** All check-in records */
  checkIns: CheckInRecord[]
}

/** Level definition */
export interface LevelInfo {
  level: number
  name: string
  requiredMastered: number
  icon: string
  color: string
}
