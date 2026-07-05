import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { User } from '../types'

interface LoginProps {
  onLogin: (user: User) => void
}

const WECHAT_AVATARS = [
  'https://api.dicebear.com/7.x/adventurer/svg?seed=WeChat1&backgroundColor=ffd5dc,c0aede,b6e3f4',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=WeChat2&backgroundColor=ffd5dc,c0aede,b6e3f4',
  'https://api.dicebear.com/7.x/adventurer/svg?seed=WeChat3&backgroundColor=ffd5dc,c0aede,b6e3f4',
]

const WECHAT_NICKNAMES = ['微信用户', '词汇达人', '学习小能手']

type WechatState = 'idle' | 'scanning' | 'confirming' | 'success'
type LoginMode = 'wechat' | 'phone'

export function Login({ onLogin }: LoginProps) {
  const [mode, setMode] = useState<LoginMode>('wechat')
  const [wechatState, setWechatState] = useState<WechatState>('idle')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [phoneError, setPhoneError] = useState('')
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const handleWechatLogin = useCallback(() => {
    setWechatState('scanning')
    setTimeout(() => setWechatState('confirming'), 1500)
    setTimeout(() => {
      setWechatState('success')
      setTimeout(() => {
        const idx = Math.floor(Math.random() * WECHAT_AVATARS.length)
        onLogin({
          id: `wx_${Date.now()}`,
          nickname: WECHAT_NICKNAMES[idx],
          avatar: WECHAT_AVATARS[idx],
          loginMethod: 'wechat',
          loginAt: Date.now(),
        })
      }, 600)
    }, 2800)
  }, [onLogin])

  const handleSendCode = useCallback(() => {
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setPhoneError('请输入正确的手机号')
      return
    }
    setPhoneError('')
    setCountdown(60)
    timerRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          if (timerRef.current) clearInterval(timerRef.current)
          return 0
        }
        return c - 1
      })
    }, 1000)
  }, [phone])

  const handlePhoneLogin = useCallback(() => {
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      setPhoneError('请输入正确的手机号')
      return
    }
    if (code.length !== 6) {
      setPhoneError('请输入6位验证码')
      return
    }
    setPhoneError('')
    onLogin({
      id: `phone_${phone}`,
      nickname: `用户${phone.slice(-4)}`,
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${phone}&backgroundColor=ffd5dc,c0aede,b6e3f4`,
      loginMethod: 'phone',
      phone,
      loginAt: Date.now(),
    })
  }, [phone, code, onLogin])

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-gradient-to-br from-ink-50 via-brand-50/40 to-ink-50 p-4 sm:p-6">
      {/* Decorative background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-brand-100/40 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-brand-200/30 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-4xl flex rounded-3xl overflow-hidden shadow-2xl shadow-ink-900/8 border border-white/60"
      >
        {/* Left brand panel — hidden on mobile */}
        <div className="hidden lg:flex flex-col justify-between w-[340px] bg-gradient-to-br from-brand-400 via-brand-500 to-brand-600 p-10 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-white/8 -translate-y-12 translate-x-12" />
          <div className="absolute bottom-20 -left-8 w-40 h-40 rounded-full bg-white/6" />

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-16">
              <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center">
                <span className="text-white font-extrabold text-xl">V</span>
              </div>
              <span className="text-lg font-bold tracking-tight">VocabMaster</span>
            </div>
            <h2 className="text-2xl font-bold leading-tight mb-3">
              记录每一次<br />语言的成长
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              OCR 识别 · 词典查询 · 词源拆解 · 发音朗读，一站式智能背单词平台。
            </p>
          </div>

          <div className="relative z-10 flex gap-8">
            <div>
              <div className="text-3xl font-extrabold">12万+</div>
              <div className="text-xs text-white/60 mt-1">活跃用户</div>
            </div>
            <div>
              <div className="text-3xl font-extrabold">50+</div>
              <div className="text-xs text-white/60 mt-1">语种支持</div>
            </div>
          </div>
        </div>

        {/* Right login form */}
        <div className="flex-1 bg-white p-8 sm:p-10 flex flex-col">
          <div className="mb-8">
            <div className="lg:hidden flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/20">
                <span className="text-white font-extrabold text-xl">V</span>
              </div>
              <span className="text-lg font-bold tracking-tight text-ink-900">VocabMaster</span>
            </div>
            <h1 className="text-xl font-bold text-ink-900 mb-1">欢迎回来</h1>
            <p className="text-sm text-ink-500">登录账户，继续你的学习之旅</p>
          </div>

          {/* Mode tabs */}
          <div className="flex gap-1 bg-ink-100/80 rounded-2xl p-1 mb-6">
            <button
              onClick={() => setMode('wechat')}
              className={`relative flex-1 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                mode === 'wechat' ? 'text-white' : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              {mode === 'wechat' && (
                <motion.div
                  layoutId="login-tab"
                  className="absolute inset-0 bg-[#07C160] rounded-xl shadow-sm"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <span className="relative">微信登录</span>
            </button>
            <button
              onClick={() => setMode('phone')}
              className={`relative flex-1 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                mode === 'phone' ? 'text-white' : 'text-ink-600 hover:text-ink-900'
              }`}
            >
              {mode === 'phone' && (
                <motion.div
                  layoutId="login-tab"
                  className="absolute inset-0 bg-brand-500 rounded-xl shadow-sm"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <span className="relative">手机号登录</span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            {mode === 'wechat' ? (
              <motion.div
                key="wechat"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2 }}
              >
                {wechatState === 'idle' && (
                  <div className="flex flex-col items-center py-6">
                    {/* WeChat QR placeholder */}
                    <div className="relative w-44 h-44 rounded-2xl bg-ink-50 border-2 border-dashed border-ink-200 flex items-center justify-center mb-6">
                      <svg className="w-16 h-16 text-ink-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12l4.5 4.5M12 12L7.5 7.5M12 12l-4.5 4.5M12 12l4.5-4.5M12 3a9 9 0 100 18 9 9 0 000-18z" />
                      </svg>
                      <span className="absolute bottom-3 text-xs text-ink-400">扫码登录</span>
                    </div>
                    <p className="text-sm text-ink-500 text-center mb-6">
                      请使用<span className="font-medium text-ink-700">微信</span>扫一扫<br />扫描二维码登录
                    </p>
                    <button
                      onClick={handleWechatLogin}
                      className="w-full flex items-center justify-center gap-2 bg-[#07C160] hover:bg-[#06ad56] text-white font-semibold py-3.5 rounded-2xl transition-all active:scale-[0.98] shadow-lg shadow-[#07C160]/20"
                    >
                      <WechatIcon className="w-5 h-5" />
                      微信快速登录
                    </button>
                  </div>
                )}

                {(wechatState === 'scanning' || wechatState === 'confirming' || wechatState === 'success') && (
                  <div className="flex flex-col items-center py-8">
                    <div className="relative mb-6">
                      {wechatState === 'scanning' && (
                        <>
                          <div className="w-20 h-20 rounded-full border-4 border-ink-100 border-t-[#07C160] animate-spin" />
                          <p className="text-sm text-ink-500 mt-4 text-center">等待微信扫码...</p>
                        </>
                      )}
                      {wechatState === 'confirming' && (
                        <>
                          <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="w-20 h-20 rounded-full bg-[#07C160]/10 flex items-center justify-center"
                          >
                            <div className="w-16 h-16 rounded-full bg-[#07C160]/20 flex items-center justify-center">
                              <WechatIcon className="w-8 h-8 text-[#07C160]" />
                            </div>
                          </motion.div>
                          <p className="text-sm text-ink-500 mt-4 text-center">请在微信上确认登录</p>
                        </>
                      )}
                      {wechatState === 'success' && (
                        <>
                          <motion.div
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                            className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center"
                          >
                            <svg className="w-10 h-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          </motion.div>
                          <p className="text-sm font-medium text-ink-700 mt-4 text-center">登录成功</p>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="phone"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-4"
              >
                <div>
                  <label className="text-xs font-medium text-ink-500 block mb-1.5">手机号</label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-ink-400 font-medium">+86</span>
                    <input
                      type="tel"
                      maxLength={11}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="请输入手机号"
                      className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-ink-50 border border-transparent focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100 outline-none transition-all text-sm font-medium text-ink-900 placeholder:text-ink-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-ink-500 block mb-1.5">验证码</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="请输入验证码"
                      className="flex-1 px-4 py-3.5 rounded-2xl bg-ink-50 border border-transparent focus:border-brand-400 focus:bg-white focus:ring-4 focus:ring-brand-100 outline-none transition-all text-sm font-medium text-ink-900 placeholder:text-ink-300"
                    />
                    <button
                      onClick={handleSendCode}
                      disabled={countdown > 0 || phone.length !== 11}
                      className="px-4 py-3.5 rounded-2xl text-sm font-medium whitespace-nowrap transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-brand-50 text-brand-600 hover:bg-brand-100 active:scale-95"
                    >
                      {countdown > 0 ? `${countdown}s` : '获取验证码'}
                    </button>
                  </div>
                </div>

                {phoneError && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-red-500 font-medium"
                  >
                    {phoneError}
                  </motion.p>
                )}

                <button
                  onClick={handlePhoneLogin}
                  className="w-full bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-semibold py-3.5 rounded-2xl transition-all active:scale-[0.98] shadow-lg shadow-brand-500/25 mt-2"
                >
                  登录
                </button>

                <p className="text-xs text-ink-400 text-center mt-1">
                  首次登录将自动注册账户
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer */}
          <div className="mt-auto pt-8">
            <p className="text-xs text-ink-400 text-center leading-relaxed">
              登录即代表同意
              <span className="text-brand-500 cursor-pointer hover:underline">《用户协议》</span>
              和
              <span className="text-brand-500 cursor-pointer hover:underline">《隐私政策》</span>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

function WechatIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 22" fill="currentColor">
      <path d="M9.8 0.5C4.4 0.5 0 3.7 0 7.7c0 2.3 1.4 4.3 3.6 5.6L2.5 15.5l3.5-1.7c1.2.3 2.5.5 3.8.5.3 0 .6 0 .9-.05-.1-.45-.2-.95-.2-1.45 0-3.4 3.1-6.2 7-6.2.3 0 .6.02.9.05C18 3.5 14.3 0.5 9.8 0.5z" />
      <circle cx="5.5" cy="6.5" r="1.1" fill="#07C160" />
      <circle cx="10.8" cy="6.5" r="1.1" fill="#07C160" />
      <path d="M27.5 13.5c0-2.5-2.5-4.6-5.6-4.6s-5.6 2.1-5.6 4.6 2.5 4.6 5.6 4.6c.6 0 1.1-.07 1.7-.2l2.2 1.2-.6-1.6c1.4-.8 2.3-2.1 2.3-3.8z" />
      <circle cx="18.8" cy="13.3" r="0.9" fill="#07C160" />
      <circle cx="22.5" cy="13.3" r="0.9" fill="#07C160" />
    </svg>
  )
}
