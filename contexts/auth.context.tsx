"use client"

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { authApi } from '@/lib/api'

interface User {
  id: string
  name: string
  email: string
  image?: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>
  register: (name: string, email: string, password: string, confirmPassword: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string }>
  resetPassword: (token: string, password: string, confirmPassword: string) => Promise<{ success: boolean; error?: string }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Check if user is logged in on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token')
    if (storedToken) {
      setToken(storedToken)
      // Verify token and get user data
      authApi.getProfile().then(response => {
        if (response.success && response.data) {
          setUser(response.data as User)
        } else {
          // Token is invalid, remove it
          localStorage.removeItem('token')
          setToken(null)
        }
        setIsLoading(false)
      }).catch(() => {
        localStorage.removeItem('token')
        setToken(null)
        setIsLoading(false)
      })
    } else {
      setIsLoading(false)
    }
  }, [])

  const login = async (email: string, password: string, rememberMe?: boolean) => {
    try {
      const response = await authApi.login(email, password, rememberMe)
      
      if (response.success && response.data) {
        const responseData = response.data as { user: User; token: string }
        const { user: userData, token: userToken } = responseData
        
        setUser(userData)
        setToken(userToken)
        
        if (rememberMe) {
          localStorage.setItem('token', userToken)
        } else {
          sessionStorage.setItem('token', userToken)
        }
        
        return { success: true }
      } else {
        return { success: false, error: response.error || 'Login failed' }
      }
    } catch (error) {
      return { success: false, error: 'Network error' }
    }
  }

  const register = async (name: string, email: string, password: string, confirmPassword: string) => {
    try {
      const response = await authApi.register(name, email, password, confirmPassword)
      
      if (response.success) {
        return { success: true }
      } else {
        return { success: false, error: response.error || 'Registration failed' }
      }
    } catch (error) {
      return { success: false, error: 'Network error' }
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('token')
    sessionStorage.removeItem('token')
  }

  const forgotPassword = async (email: string) => {
    try {
      const response = await authApi.forgotPassword(email)
      
      if (response.success) {
        return { success: true }
      } else {
        return { success: false, error: response.error || 'Failed to send reset email' }
      }
    } catch (error) {
      return { success: false, error: 'Network error' }
    }
  }

  const resetPassword = async (token: string, password: string, confirmPassword: string) => {
    try {
      const response = await authApi.resetPassword(token, password, confirmPassword)
      
      if (response.success) {
        return { success: true }
      } else {
        return { success: false, error: response.error || 'Failed to reset password' }
      }
    } catch (error) {
      return { success: false, error: 'Network error' }
    }
  }

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}