export type UserRole = 'master_admin' | 'franchisee' | 'staff' | 'customer'

export interface User {
  user_id: string
  role: UserRole
  franchise_id?: string | null
  name: string
  phone?: string | null
  membership_type: string | null
  is_approved: boolean
  approved_by?: string | null
  approved_at?: string | null
  created_at: string | null
  updated_at: string | null
}

export interface Franchise {
  id: string
  name: string
  owner_name: string
  contact_email: string
  contact_phone?: string | null
  contract_start: string
  contract_end?: string | null
  commission_rate: number
  status: 'active' | 'inactive' | 'suspended' | 'terminated'
  address?: string | null
  created_at: string
  updated_at: string
}

export interface Location {
  id: string
  franchise_id: string
  name: string
  address?: string | null
  timezone: string
  operating_hours?: Record<string, { open: string; close: string }>
  capacity: number
  created_at: string
  updated_at: string
}

export interface CreateLocationPayload {
  name: string
  address?: string | null
  capacity: number
  timezone?: string | null
  maxVisitMinutes?: number
  franchiseId?: string | null
  operatingHours?: Record<string, { open: string; close: string }>
  isActive?: boolean
  isDev?: boolean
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