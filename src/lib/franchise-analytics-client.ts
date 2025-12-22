import { TimePeriod } from '@/lib/dashboard-analytics-client'

export interface FranchiseStats {
  totalFranchises: number
  activeFranchises: number
  inactiveFranchises: number
  suspendedFranchises: number
  totalRevenue: number
  totalUsers: number
  totalSessions: number
  newFranchisesThisMonth: number
  revenueGrowth: number
}

export interface FranchiseDetails {
  id: string
  name: string
  owner_name: string
  owner_type: 'individual' | 'business'
  business_registration_number?: string | null
  tax_id?: string | null
  contact_email: string
  contact_phone?: string | null
  contract_start: string
  contract_end?: string | null
  commission_type: 'percentage' | 'fixed'
  commission_rate?: number | null
  commission_fixed_amount?: number | null
  status: 'active' | 'inactive' | 'suspended' | 'terminated'
  address?: string | null
  created_at: string
  updated_at: string
  locations: FranchiseLocation[]
  stats: FranchiseLocationStats
}

export interface FranchiseLocation {
  id: string
  franchise_id: string
  name: string
  address?: string | null
  capacity: number | null
  created_at: string | null
  updated_at: string | null
}

export interface FranchiseLocationStats {
  totalUsers: number
  totalRevenue: number
  totalSessions: number
  chairCount: number
  monthlyRevenue: number
  userGrowth: number
  revenueGrowth: number
  utilizationRate: number
}

export interface CreateFranchiseRequest {
  name: string
  owner_name: string
  owner_type: 'individual' | 'business'
  business_registration_number?: string
  tax_id?: string
  contact_email: string
  contact_phone?: string
  contract_start: string
  contract_end?: string
  commission_type: 'percentage' | 'fixed'
  commission_rate?: number
  commission_fixed_amount?: number
  address?: string
}

export interface UpdateFranchiseRequest extends Partial<CreateFranchiseRequest> {
  id: string
  status?: 'active' | 'inactive' | 'suspended' | 'terminated'
}

export class FranchiseAnalyticsClient {
  async getFranchiseStats(period: TimePeriod = 'monthly'): Promise<FranchiseStats> {
    const params = new URLSearchParams()
    params.set('period', period)

    const response = await fetch(`/api/franchise/stats?${params.toString()}`)
    
    if (!response.ok) {
      throw new Error(`Failed to fetch franchise stats: ${response.statusText}`)
    }

    return response.json()
  }

  async getFranchises(): Promise<FranchiseDetails[]> {
    const response = await fetch('/api/franchise')
    
    if (!response.ok) {
      throw new Error(`Failed to fetch franchises: ${response.statusText}`)
    }

    return response.json()
  }

  async getFranchiseById(id: string): Promise<FranchiseDetails> {
    const response = await fetch(`/api/franchise/${id}`)
    
    if (!response.ok) {
      throw new Error(`Failed to fetch franchise: ${response.statusText}`)
    }

    return response.json()
  }

  async createFranchise(data: CreateFranchiseRequest): Promise<FranchiseDetails> {
    const response = await fetch('/api/franchise', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    
    if (!response.ok) {
      throw new Error(`Failed to create franchise: ${response.statusText}`)
    }

    return response.json()
  }

  async updateFranchise(data: UpdateFranchiseRequest): Promise<FranchiseDetails> {
    const response = await fetch(`/api/franchise/${data.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })
    
    if (!response.ok) {
      throw new Error(`Failed to update franchise: ${response.statusText}`)
    }

    return response.json()
  }

  async deleteFranchise(id: string): Promise<void> {
    const response = await fetch(`/api/franchise/${id}`, {
      method: 'DELETE',
    })
    
    if (!response.ok) {
      throw new Error(`Failed to delete franchise: ${response.statusText}`)
    }
  }
}

export const franchiseAnalyticsClient = new FranchiseAnalyticsClient()