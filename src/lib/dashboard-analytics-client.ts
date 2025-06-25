export type TimePeriod = 'monthly' | 'quarterly' | 'yearly'

export interface DashboardStats {
  totalUsers: {
    current: number
    previousPeriod: number
    changePercent: number
  }
  revenue: {
    current: number
    previousPeriod: number
    changePercent: number
  }
  sessionsToday: {
    current: number
    previousDay: number
    changePercent: number
  }
  chairUtilization: {
    occupied: number
    total: number
    percentage: number
  }
}

export interface RecentActivity {
  id: string
  type: 'user_registration' | 'payment' | 'session_start' | 'session_end' | 'chair_maintenance'
  description: string
  timestamp: string
  metadata?: Record<string, any>
}

export class DashboardAnalyticsClient {
  async getDashboardStats(
    franchiseId?: string,
    locationId?: string,
    period: TimePeriod = 'monthly'
  ): Promise<DashboardStats> {
    const params = new URLSearchParams()
    if (franchiseId) params.set('franchiseId', franchiseId)
    if (locationId) params.set('locationId', locationId)
    params.set('period', period)

    const response = await fetch(`/api/dashboard/stats?${params.toString()}`)
    
    if (!response.ok) {
      throw new Error(`Failed to fetch dashboard stats: ${response.statusText}`)
    }

    return response.json()
  }

  async getRecentActivities(
    franchiseId?: string, 
    locationId?: string, 
    limit: number = 10
  ): Promise<RecentActivity[]> {
    const params = new URLSearchParams()
    if (franchiseId) params.set('franchiseId', franchiseId)
    if (locationId) params.set('locationId', locationId)
    params.set('limit', limit.toString())

    const response = await fetch(`/api/dashboard/activities?${params.toString()}`)
    
    if (!response.ok) {
      throw new Error(`Failed to fetch recent activities: ${response.statusText}`)
    }

    return response.json()
  }
}

// Singleton instance
export const dashboardAnalytics = new DashboardAnalyticsClient()