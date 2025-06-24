import { supabase } from './supabase'
import { User } from '@/types'

export async function getUsers(): Promise<User[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return (data as unknown as User[]) || []
}

export async function getUserById(id: string): Promise<User | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', id)
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as unknown as User
}

export async function createUser(userData: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User> {
  const { data, error } = await supabase
    .from('profiles')
    .insert([userData as unknown])
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as unknown as User
}

export async function updateUser(id: string, userData: Partial<User>): Promise<User> {
  const { data, error } = await supabase
    .from('profiles')
    .update({ ...userData, updated_at: new Date().toISOString() })
    .eq('user_id', id)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as unknown as User
}

export async function deleteUser(id: string): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('user_id', id)

  if (error) {
    throw new Error(error.message)
  }
}