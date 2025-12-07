"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import { Eye, EyeOff, ArrowRight, CheckCircle, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { useTheme } from "next-themes"
import { useAuth } from "@/contexts/auth.context"

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isSuccess, setIsSuccess] = useState(false)
  const [token, setToken] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()
  const searchParams = useSearchParams()
  const { theme } = useTheme()
  const { resetPassword: resetUserPassword } = useAuth()
  const { resetPassword } = useAuth()

  // Password validation criteria
  const hasMinLength = password.length >= 8
  const hasUppercase = /[A-Z]/.test(password)
  const hasLowercase = /[a-z]/.test(password)
  const hasNumber = /[0-9]/.test(password)
  const hasSpecialChar = /[^A-Za-z0-9]/.test(password)
  const passwordsMatch = password === confirmPassword

  // Calculate password strength
  useEffect(() => {
    let strength = 0
    if (hasMinLength) strength += 20
    if (hasUppercase) strength += 20
    if (hasLowercase) strength += 20
    if (hasNumber) strength += 20
    if (hasSpecialChar) strength += 20
    // setPasswordStrength(strength)
  }, [password, hasMinLength, hasUppercase, hasLowercase, hasNumber, hasSpecialChar])

  // Get token from URL
  useEffect(() => {
    const tokenFromUrl = searchParams.get('token')
    if (tokenFromUrl) {
      setToken(tokenFromUrl)
    } else {
      setError("Invalid reset token")
    }
  }, [searchParams])

  const getStrengthColor = () => {
    // const strength = passwordStrength
    // if (strength <= 20) return "bg-red-500"
    // if (strength <= 60) return "bg-yellow-500"
    // return "bg-green-500"
    return "bg-green-500"
  }

  const getStrengthText = () => {
    // const strength = passwordStrength
    // if (strength <= 20) return "Weak"
    // if (strength <= 60) return "Medium"
    // return "Strong"
    return "Strong"
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!passwordsMatch) {
      setError("Passwords do not match")
      return
    }

    setIsLoading(true)
    setError("")

    // Simulate loading progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 10
      })
    }, 100)

    try {
      const result = await resetUserPassword(token, password, confirmPassword)
      
      clearInterval(interval)
      setIsLoading(false)
      setProgress(0)
      
      if (result.success) {
        setIsSuccess(true)
      } else {
        setError(result.error || 'Failed to reset password')
      }
    } catch (error) {
      clearInterval(interval)
      setIsLoading(false)
      setProgress(0)
      setError('An error occurred')
    }
  }

  if (error && !token) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="w-full border-b bg-background/95 backdrop-blur-sm">
          <div className="container flex h-16 items-center justify-between">
            <div className="flex items-center gap-2 font-bold">
              <div className="size-8 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground">
                S
              </div>
              <span>SaaSify</span>
            </div>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 md:p-8">
          <div className="w-full max-w-md">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="space-y-6 text-center"
            >
              <div className="rounded-lg border bg-card p-6">
                <h1 className="text-2xl font-bold mb-4 text-red-500">Invalid Reset Link</h1>
                <p className="text-muted-foreground mb-6">
                  The password reset link is invalid or has expired.
                </p>
                <Button
                  className="w-full rounded-lg h-11"
                  onClick={() => router.push("/forgot-password")}
                >
                  Request New Reset Link
                </Button>
              </div>
            </motion.div>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="w-full border-b bg-background/95 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <div className="size-8 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground">
              S
            </div>
            <span>SaaSify</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" className="rounded-full" asChild>
              <a href="/login">
                Back to Login
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <div className="space-y-2 text-center">
              <h1 className="text-3xl font-bold">Reset Password</h1>
              <p className="text-muted-foreground">
                {isSuccess
                  ? "Your password has been reset successfully"
                  : "Enter your new password below"}
              </p>
            </div>

            {isLoading && <Progress value={progress} className="h-1 w-full" />}

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/20">
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              </div>
            )}

            {!isSuccess ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">New Password</Label>
                    <span className="text-xs text-muted-foreground">
                      Strength:{" "}
                      <span className="text-green-500">
                        {getStrengthText()}
                      </span>
                    </span>
                  </div>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="rounded-lg h-11 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      <span className="sr-only">{showPassword ? "Hide password" : "Show password"}</span>
                    </button>
                  </div>
                  <div className="w-full bg-muted rounded-full h-1.5 mt-2">
                    <div
                      className={`h-1.5 rounded-full ${getStrengthColor()}`}
                      style={{ width: `${100}%` }}
                    ></div>
                  </div>
                  <ul className="grid grid-cols-2 gap-x-4 gap-y-1 mt-2 text-xs">
                    <li
                      className={`flex items-center gap-1 ${hasMinLength ? "text-green-500" : "text-muted-foreground"}`}
                    >
                      {hasMinLength ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <span className="h-3 w-3 rounded-full border border-muted-foreground inline-block"></span>
                      )}
                      At least 8 characters
                    </li>
                    <li
                      className={`flex items-center gap-1 ${hasUppercase ? "text-green-500" : "text-muted-foreground"}`}
                    >
                      {hasUppercase ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <span className="h-3 w-3 rounded-full border border-muted-foreground inline-block"></span>
                      )}
                      Uppercase letter
                    </li>
                    <li
                      className={`flex items-center gap-1 ${hasLowercase ? "text-green-500" : "text-muted-foreground"}`}
                    >
                      {hasLowercase ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <span className="h-3 w-3 rounded-full border border-muted-foreground inline-block"></span>
                      )}
                      Lowercase letter
                    </li>
                    <li className={`flex items-center gap-1 ${hasNumber ? "text-green-500" : "text-muted-foreground"}`}>
                      {hasNumber ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <span className="h-3 w-3 rounded-full border border-muted-foreground inline-block"></span>
                      )}
                      Number
                    </li>
                    <li
                      className={`flex items-center gap-1 ${hasSpecialChar ? "text-green-500" : "text-muted-foreground"}`}
                    >
                      {hasSpecialChar ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <span className="h-3 w-3 rounded-full border border-muted-foreground inline-block"></span>
                      )}
                      Special character
                    </li>
                  </ul>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      className={`rounded-lg h-11 pr-10 ${confirmPassword && !passwordsMatch ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      <span className="sr-only">{showConfirmPassword ? "Hide password" : "Show password"}</span>
                    </button>
                  </div>
                  {confirmPassword && !passwordsMatch && <p className="text-xs text-red-500">Passwords do not match</p>}
                </div>

                <Button
                  type="submit"
                  className="w-full rounded-lg h-11"
                  disabled={isLoading || !passwordsMatch}
                >
                  {isLoading ? "Resetting..." : "Reset Password"}
                </Button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="rounded-lg border bg-card p-6 text-center">
                  <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Password Reset Successful</h3>
                  <p className="text-muted-foreground mb-4">
                    Your password has been reset successfully. You can now log in with your new password.
                  </p>
                  <Button
                    className="w-full rounded-lg h-11"
                    onClick={() => router.push("/login")}
                  >
                    Go to Login
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t">
        <div className="container flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} SaaSify. All rights reserved.
          </p>
          <div className="flex gap-4">
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Terms of Service
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}