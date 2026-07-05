import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { AppView, User } from '../types'

interface HeaderProps {
  view: AppView
  onViewChange: (view: AppView) => void
  wordCount: number
  user: User
  onLogout: () => void
}

export function Header({ view, onViewChange, wordCount, user, onLogout }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [menuOpen])

  const tabs: { id: AppView; label: string; icon: string }[] = [
    { id: 'upload', label: '导入', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { id: 'library', label: '词库', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
    { id: 'study', label: '学习', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' },
    { id: 'plan', label: '计划', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
  ]

  return (
    <header className="sticky top-0 z-50 glass border-b border-white/30">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
              <span className="text-white font-extrabold text-xl">V</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold tracking-tight text-ink-900">VocabMaster</h1>
              <p className="text-xs text-ink-500 -mt-0.5">智能背单词</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center gap-1 bg-ink-100/80 rounded-2xl p-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => onViewChange(tab.id)}
                className={`relative px-3 sm:px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  view === tab.id ? 'text-white' : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                {view === tab.id && (
                  <motion.div
                    layoutId="active-tab"
                    className="absolute inset-0 bg-brand-500 rounded-xl shadow-sm"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
                <span className="relative flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d={tab.icon} />
                  </svg>
                  <span className="hidden sm:inline">{tab.label}</span>
                </span>
              </button>
            ))}
          </nav>

          {/* Right section: word count + user menu */}
          <div className="flex items-center gap-3">
            {wordCount > 0 && (
              <div className="hidden md:flex items-center gap-2 bg-brand-50 text-brand-700 px-3 py-1.5 rounded-full text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
                {wordCount} 个单词
              </div>
            )}

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full hover:bg-ink-100/60 py-1 pl-1 pr-2 transition-colors"
              >
                <img
                  src={user.avatar}
                  alt={user.nickname}
                  className="w-8 h-8 rounded-full bg-ink-100 object-cover"
                />
                <span className="hidden sm:block text-sm font-medium text-ink-700 max-w-[100px] truncate">
                  {user.nickname}
                </span>
                <svg className={`w-4 h-4 text-ink-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-52 bg-white rounded-2xl shadow-xl shadow-ink-900/8 border border-ink-100 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-ink-50">
                      <p className="text-sm font-semibold text-ink-900 truncate">{user.nickname}</p>
                      <p className="text-xs text-ink-400 mt-0.5">
                        {user.loginMethod === 'wechat' ? '微信登录' : `手机号 ${user.phone}`}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setMenuOpen(false)
                        onLogout()
                      }}
                      className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium text-ink-600 hover:bg-ink-50 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      退出登录
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
