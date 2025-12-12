'use server'

import { supabase } from '@/lib/supabase'
import { redirect } from 'next/navigation'

export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut()
    
    if (error) {
      console.error('Logout error:', error)
    }
  } catch (error) {
    console.error('Logout error:', error)
  }

  redirect('/login')
}