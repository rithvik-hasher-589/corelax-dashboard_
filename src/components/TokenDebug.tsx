'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function TokenDebug() {
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    ;(async () => {
      const { data: { session } = {} as any } = await supabase.auth.getSession()
      if (!mounted) return
      setToken(session?.access_token ?? null)
      console.log('access token', session?.access_token)
    })()

    const { data: { subscription } = {} as any } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return
      setToken(session?.access_token ?? null)
    })

    return () => {
      mounted = false
      subscription?.unsubscribe?.()
    }
  }, [])

  return null
}
