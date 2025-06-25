'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Loader2 } from 'lucide-react'

export default function AuthCallback() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Handle the auth callback from URL parameters
        const hashParams = new URLSearchParams(window.location.hash.substring(1))
        const searchParamsFromUrl = new URLSearchParams(window.location.search)
        
        const accessToken = hashParams.get("access_token") || searchParamsFromUrl.get("access_token")
        const refreshToken = hashParams.get("refresh_token") || searchParamsFromUrl.get("refresh_token")
        const type = hashParams.get("type") || searchParamsFromUrl.get("type")

        console.log("Auth callback params:", { accessToken: !!accessToken, refreshToken: !!refreshToken, type })
        console.log("Full URL:", window.location.href)

        // If this is a recovery (password reset), always go to password setup
        if (type === "recovery") {
          console.log("Password recovery detected, redirecting to password setup")
          router.push("/auth/setup-password")
          return
        }

        if (accessToken && refreshToken) {
          // Set the session from the callback tokens
          const { data, error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          })

          if (sessionError) {
            console.error("Session setting error:", sessionError)
            setError("Failed to establish session. Please try again.")
            return
          }

          console.log("Session set successfully:", data.session?.user?.email)

          // Check if this is an invite callback - be more explicit about detection
          const isInvite = type === "invite" || window.location.href.includes("type=invite")
          
          console.log("Is invite?", isInvite, "Type:", type)

          if (isInvite) {
            console.log("Detected invite callback, redirecting to password setup")
            router.push("/auth/setup-password")
          } else {
            // Regular callback, redirect to dashboard
            console.log("Regular callback, redirecting to dashboard")
            router.push("/")
          }
        } else {
          // No tokens in URL, try to get existing session
          const { data: sessionData, error: authError } = await supabase.auth.getSession()
          
          if (authError) {
            console.error("Auth callback error:", authError)
            setError("Authentication failed. Please try again.")
            return
          }

          if (sessionData.session?.user) {
            console.log("Found existing session for user:", sessionData.session.user.email)
            // Check if user needs password setup
            if (sessionData.session.user.user_metadata?.needs_password_setup) {
              router.push("/auth/setup-password")
            } else {
              router.push("/")
            }
          } else {
            // No session found, redirect to login
            console.log("No session found, redirecting to login")
            router.push("/login")
          }
        }
      } catch (err) {
        console.error("Callback handling error:", err)
        setError("Something went wrong. Please try again.")
      } finally {
        setIsLoading(false)
      }
    }

    handleAuthCallback()
  }, [router])

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button 
            onClick={() => router.push("/login")}
            className="text-blue-600 hover:underline"
          >
            Return to Login
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p>Setting up your account...</p>
      </div>
    </div>
  )
}