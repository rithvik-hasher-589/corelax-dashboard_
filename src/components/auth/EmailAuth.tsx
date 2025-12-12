'use client'

import { FC, useState } from 'react'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface EmailAuthProps {
  // No props needed for this component
}

const EmailAuth: FC<EmailAuthProps> = () => {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    
    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string
    
    console.log('Attempting to sign in with client-side auth...')
    
    try {
      const result = await supabase.auth.signInWithPassword({ email, password })
      console.log('signInWithPassword result:', result)

      if (result.error) {
        console.log('Sign in error:', result.error)
        setError(result.error.message ?? String(result.error))
        setLoading(false)
        return
      }

      // verify session was created
      const { data: sessionData, error: sessionErr } = await supabase.auth.getSession()
      console.log('post-signin session:', { sessionData, sessionErr })

      if (sessionErr || !sessionData.session) {
        setError('Signed in but session not established. Check browser storage or cookies.')
        setLoading(false)
        return
      }

      console.log('Sign in successful, redirecting...')
      router.push('/')
    } catch (err) {
      console.log('Unexpected error:', err)
      setError('An unexpected error occurred')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col justify-center gap-6 text-foreground">
      {error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}
      
      <div className="flex flex-col gap-4">
        <Input 
          id="email" 
          name="email" 
          type="email"
          placeholder="Email" 
          required 
          className="h-11" 
        />
        <Input
          id="password"
          type="password"
          name="password"
          placeholder="Password"
          required
          className="h-11"
        />
      </div>

      <Button 
        type="submit"
        variant="default" 
        className="h-11 bg-blue-600 hover:bg-blue-700"
        disabled={loading}
      >
        {loading ? 'Signing In...' : 'Sign In'}
      </Button>

      <Link
        href="/forgot-password"
        className="text-sm text-blue-600 text-center hover:underline"
      >
        Forgot password?
      </Link>

      <div className="text-xs text-center text-gray-500">
        <p>
          Need access?{' '}
          <span className="text-gray-700 font-medium">Contact your administrator</span>
        </p>
        <p className="mt-2">
          By proceeding you agree to our{' '}
          <Link href="/terms" className="text-blue-600 hover:underline">
            Terms
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="text-blue-600 hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  )
}

export default EmailAuth