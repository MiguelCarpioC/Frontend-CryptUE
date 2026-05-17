import { useState, useEffect } from 'react'
import type { User, UserRole } from '../types/user'
import { authService } from '../services/api'

const STORAGE_KEY = 'cryptue_user'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    const token = localStorage.getItem('cryptue_token')
    
    if (stored && token) {
      setUser(JSON.parse(stored))
    } else if (!token && stored) {
      localStorage.removeItem(STORAGE_KEY)
    }
    setLoading(false)
  }, [])

  const login = (userData: User) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData))
    setUser(userData)
  }

  const logout = async () => {
    try {
      await authService.logout()
    } catch (e) {
      console.error('Logout error:', e)
    }
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem('cryptue_token')
    setUser(null)
    window.location.href = '/login'
  }

  const hasRole = (roles: UserRole[]) => user && roles.includes(user.role)

  return { user, login, logout, loading, hasRole }
}