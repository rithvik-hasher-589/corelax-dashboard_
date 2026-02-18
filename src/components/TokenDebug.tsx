'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function TokenDebug() {
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    ;(async () => {
      const { data } = await supabase.auth.getSession()
      const session = data.session
      if (!mounted) return
      setToken(session?.access_token ?? null)
      console.log('access token', session?.access_token)
    })()

    const { data: authData } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return
      setToken(session?.access_token ?? null)
    })
    const subscription = authData.subscription

    return () => {
      mounted = false
      subscription?.unsubscribe?.()
    }
  }, [])

  useEffect(() => {
    if (token) {
      console.debug('access token updated')
    }
  }, [token])

  return null
}
