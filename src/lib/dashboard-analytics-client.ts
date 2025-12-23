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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  metadata?: Record<string, any>
}

export interface WeeklyAnalyticsData {
  date: string
  day: string
  count: number
}

export interface HourlyAnalyticsData {
  hour: number
  label: string
  count: number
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
    try {
      const response = await fetch(`/api/dashboard/stats?${params.toString()}`)
      if (!response.ok) {
        // try to read error body
        let bodyText = ''
        try {
          const json = await response.json().catch(() => null)
          bodyText = json?.error || json?.message || JSON.stringify(json) || response.statusText
        } catch {
          bodyText = response.statusText
        }
        throw new Error(`Failed to fetch dashboard stats: ${response.status} ${bodyText}`)
      }
      return await response.json()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      // Network or parsing errors
      throw new Error(`Network error fetching dashboard stats: ${err?.message || String(err)}`)
    }
  }

  async getWeeklyAnalytics(franchiseId?: string, locationId?: string, machineType?: string): Promise<WeeklyAnalyticsData[]> {
    const params = new URLSearchParams()
    params.set('type', 'weekly')
    if (franchiseId) params.set('franchiseId', franchiseId)
    if (locationId) params.set('locationId', locationId)
    if (machineType) params.set('machineType', machineType)

    try {
      const response = await fetch(`/api/dashboard/analytics?${params.toString()}`)
      if (!response.ok) throw new Error('Failed to fetch weekly analytics')
      return await response.json()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      throw new Error(`Network error fetching weekly analytics: ${err?.message || String(err)}`)
    }
  }

  async getHourlyAnalytics(date: string, franchiseId?: string, locationId?: string, machineType?: string): Promise<HourlyAnalyticsData[]> {
    const params = new URLSearchParams()
    params.set('type', 'hourly')
    params.set('date', date)
    if (franchiseId) params.set('franchiseId', franchiseId)
    if (locationId) params.set('locationId', locationId)
    if (machineType) params.set('machineType', machineType)

    try {
      const response = await fetch(`/api/dashboard/analytics?${params.toString()}`)
      if (!response.ok) throw new Error('Failed to fetch hourly analytics')
      return await response.json()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      throw new Error(`Network error fetching hourly analytics: ${err?.message || String(err)}`)
    }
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

    try {
      const response = await fetch(`/api/dashboard/activities?${params.toString()}`)
      if (!response.ok) {
        let bodyText = ''
        try {
          const json = await response.json().catch(() => null)
          bodyText = json?.error || json?.message || JSON.stringify(json) || response.statusText
        } catch {
          bodyText = response.statusText
        }
        throw new Error(`Failed to fetch recent activities: ${response.status} ${bodyText}`)
      }
      return await response.json()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      throw new Error(`Network error fetching recent activities: ${err?.message || String(err)}`)
    }
  }
}

// Singleton instance
export const dashboardAnalytics = new DashboardAnalyticsClient()