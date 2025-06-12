export interface User {
  id: string
  email: string
  name: string
  phone?: string | null
  membership_type: string | null
  subscription_status: string | null
  total_sessions: number | null
  total_spent: number | null
  last_visit?: string | null
  created_at: string | null
  updated_at: string | null
}

export interface Payment {
  id: string
  user_id: string | null
  amount: number
  currency: string | null
  status: string | null
  stripe_payment_intent_id: string
  session_type: string
  session_duration?: number | null
  created_at: string | null
}