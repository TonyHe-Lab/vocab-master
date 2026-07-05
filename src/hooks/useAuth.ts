import { useState, useEffect, useCallback } from 'react'
import type { User } from '../types'

const AUTH_KEY = 'vocabmaster_auth_v1'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTH_KEY)
      if (raw) {
        setUser(JSON.parse(raw) as User)
      }
    } catch {
      // ignore
    }
    setLoading(false)
  }, [])

  const login = useCallback((user: User) => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user))
    setUser(user)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_KEY)
    setUser(null)
  }, [])

  return { user, loading, login, logout }
}
