'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import axios from 'axios'

const API_URL = () => process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
const TOKEN_KEY = 'tcf_user_token'

const AuthContext = createContext(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}

export function getAuthHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState('')
  const [me, setMe] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshAccount = useCallback(async (overrideToken) => {
    const activeToken = overrideToken ?? token
    if (!activeToken) {
      setMe(null)
      setLoading(false)
      return null
    }
    try {
      const res = await axios.get(`${API_URL()}/account/me`, {
        headers: getAuthHeaders(activeToken),
      })
      if (res.data?.success) {
        setMe(res.data.data)
        return res.data.data
      }
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 400 || err.response?.status === 403) {
        if (typeof window !== 'undefined') localStorage.removeItem(TOKEN_KEY)
        setToken('')
        setMe(null)
      }
    } finally {
      setLoading(false)
    }
    return null
  }, [token])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const saved = localStorage.getItem(TOKEN_KEY)
    if (saved) {
      setToken(saved)
      refreshAccount(saved)
    } else {
      setLoading(false)
    }
  }, [refreshAccount])

  const login = async (identifier, password) => {
    const res = await axios.post(`${API_URL()}/auth/login`, { identifier, password })
    const newToken = res.data.token
    localStorage.setItem(TOKEN_KEY, newToken)
    setToken(newToken)
    await refreshAccount(newToken)
    return res.data
  }

  const register = async (username, email, password) => {
    const res = await axios.post(`${API_URL()}/auth/register`, { username, email, password })
    const newToken = res.data.token
    localStorage.setItem(TOKEN_KEY, newToken)
    setToken(newToken)
    await refreshAccount(newToken)
    return res.data
  }

  const logout = () => {
    if (typeof window !== 'undefined') localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setMe(null)
  }

  return (
    <AuthContext.Provider value={{
      token,
      me,
      account: me?.account || null,
      profile: me?.profile || null,
      handles: me?.handles || [],
      activeChallenges: me?.active_challenges || [],
      platforms: me?.platforms || [],
      isAuthenticated: Boolean(token && me?.account),
      loading,
      login,
      register,
      logout,
      refreshAccount,
      apiUrl: API_URL(),
    }}>
      {children}
    </AuthContext.Provider>
  )
}
