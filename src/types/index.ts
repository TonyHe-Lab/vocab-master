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

export type AppView = 'upload' | 'library' | 'study'

export type OcrStatus = 'idle' | 'processing' | 'done' | 'error'

export interface User {
  id: string
  nickname: string
  avatar: string
  loginMethod: 'wechat' | 'phone'
  phone?: string
  loginAt: number
}
