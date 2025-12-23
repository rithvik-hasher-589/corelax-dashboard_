import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'

export type TimePeriod = 'monthly' | 'quarterly' | 'yearly'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const franchiseId = searchParams.get('franchiseId') || undefined
    const locationId = searchParams.get('locationId') || undefined
    const period = (searchParams.get('period') as TimePeriod) || 'monthly'

    console.log('Fetching stats for:', { franchiseId, locationId, period })

    const supabase = createAdminClient

    // Get period dates
    const { startDate, previousStartDate } = getPeriodDates(period)
    console.log('Period dates:', { startDate, previousStartDate })

    // Fetch all stats in parallel
    const [userStats, revenueStats, sessionStats, chairStats] = await Promise.all([
      getUserStats(supabase, franchiseId, startDate, previousStartDate),
      getRevenueStats(supabase, franchiseId, locationId, startDate, previousStartDate),
      getSessionsToday(supabase, franchiseId, locationId),
      getChairUtilization(supabase, franchiseId, locationId)
    ])

    const stats = {
      totalUsers: userStats,
      revenue: revenueStats,
      sessionsToday: sessionStats,
      chairUtilization: chairStats
    }

    console.log('Stats result:', stats)
    return NextResponse.json(stats)
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getUserStats(supabase: any, franchiseId?: string, startDate?: Date, previousStartDate?: Date) {
  try {
    // Current period users
    let currentQuery = supabase
      .from('profiles')
      .select('user_id', { count: 'exact' })
      .eq('role', 'customer')

    if (startDate) {
      currentQuery = currentQuery.gte('created_at', startDate.toISOString())
    }
    if (franchiseId) {
      currentQuery = currentQuery.eq('franchise_id', franchiseId)
    }

    // Previous period users
    let previousQuery = supabase
      .from('profiles')
      .select('user_id', { count: 'exact' })
      .eq('role', 'customer')

    if (previousStartDate && startDate) {
      previousQuery = previousQuery
        .gte('created_at', previousStartDate.toISOString())
        .lt('created_at', startDate.toISOString())
    }
    if (franchiseId) {
      previousQuery = previousQuery.eq('franchise_id', franchiseId)
    }

    const [currentResult, previousResult] = await Promise.all([
      currentQuery,
      previousQuery
    ])

    const current = currentResult.count || 0
    const previous = previousResult.count || 0
    const changePercent = previous > 0 ? ((current - previous) / previous) * 100 : 0

    return { current, previousPeriod: previous, changePercent }
  } catch (error) {
    console.error('Error in getUserStats:', error)
    return { current: 0, previousPeriod: 0, changePercent: 0 }
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getRevenueStats(supabase: any, franchiseId?: string, locationId?: string, startDate?: Date, previousStartDate?: Date) {
  try {
    // Current period revenue
    let currentQuery = supabase
      .from('payments')
      .select('amount_cents')
      .eq('status', 'completed')

    if (startDate) {
      currentQuery = currentQuery.gte('created_at', startDate.toISOString())
    }
    if (franchiseId) {
      currentQuery = currentQuery.eq('franchise_id', franchiseId)
    }
    if (locationId) {
      currentQuery = currentQuery.eq('location_id', locationId)
    }

    // Previous period revenue
    let previousQuery = supabase
      .from('payments')
      .select('amount_cents')
      .eq('status', 'completed')

    if (previousStartDate && startDate) {
      previousQuery = previousQuery
        .gte('created_at', previousStartDate.toISOString())
        .lt('created_at', startDate.toISOString())
    }
    if (franchiseId) {
      previousQuery = previousQuery.eq('franchise_id', franchiseId)
    }
    if (locationId) {
      previousQuery = previousQuery.eq('location_id', locationId)
    }

    const [currentResult, previousResult] = await Promise.all([
      currentQuery,
      previousQuery
    ])

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const current = currentResult.data?.reduce((sum: number, payment: any) => sum + payment.amount_cents, 0) || 0
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const previous = previousResult.data?.reduce((sum: number, payment: any) => sum + payment.amount_cents, 0) || 0
    const changePercent = previous > 0 ? ((current - previous) / previous) * 100 : 0

    return { 
      current: Math.round(current / 100),
      previousPeriod: Math.round(previous / 100), 
      changePercent 
    }
  } catch (error) {
    console.error('Error in getRevenueStats:', error)
    return { current: 0, previousPeriod: 0, changePercent: 0 }
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getSessionsToday(supabase: any, franchiseId?: string, locationId?: string) {
  try {
    // Use JST timezone for "today" calculation
    const { getJSTStartOfDay, getJSTEndOfDay } = await import('@/lib/jst-utils')
    const todayStart = getJSTStartOfDay()
    const todayEnd = getJSTEndOfDay()
    
    const yesterdayStart = new Date(todayStart)
    yesterdayStart.setTime(yesterdayStart.getTime() - (24 * 60 * 60 * 1000))
    const yesterdayEnd = new Date(todayStart)

    // Note: machine_sessions doesn't have franchise_id/location_id directly
    // It has visit_id which links to location_visits → locations
    // For now, we'll get all sessions and filter in memory if needed
    // TODO: Optimize with proper join query if performance becomes an issue
    
    // Today's sessions (using JST)
    // use any-cast as `machine_sessions` may not exist in generated types
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const todayQuery = (supabase as any)
      .from('machine_sessions')
      .select('id, visit_id, location_visits(location_id, locations(franchise_id))', { count: 'exact' })
      .gte('start_time', todayStart.toISOString())
      .lte('start_time', todayEnd.toISOString())

    // Yesterday's sessions (using JST)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const yesterdayQuery = (supabase as any)
      .from('machine_sessions')
      .select('id, visit_id, location_visits(location_id, locations(franchise_id))', { count: 'exact' })
      .gte('start_time', yesterdayStart.toISOString())
      .lt('start_time', todayStart.toISOString())

    const [todayResult, yesterdayResult] = await Promise.all([
      todayQuery,
      yesterdayQuery
    ])

    // Filter by franchise/location if needed
    let todaySessions = todayResult.data || []
    let yesterdaySessions = yesterdayResult.data || []

    if (franchiseId || locationId) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      todaySessions = todaySessions.filter((session: any) => {
        const visit = session.location_visits
        if (!visit) return false
        if (locationId && visit.location_id !== locationId) return false
        if (franchiseId && visit.locations?.franchise_id !== franchiseId) return false
        return true
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      yesterdaySessions = yesterdaySessions.filter((session: any) => {
        const visit = session.location_visits
        if (!visit) return false
        if (locationId && visit.location_id !== locationId) return false
        if (franchiseId && visit.locations?.franchise_id !== franchiseId) return false
        return true
      })
    }

    const current = todaySessions.length
    const previous = yesterdaySessions.length
    const changePercent = previous > 0 ? ((current - previous) / previous) * 100 : 0

    return { current, previousDay: previous, changePercent }
  } catch (error) {
    console.error('Error in getSessionsToday:', error)
    // Fallback: just count all sessions without filtering (using JST)
    try {
      const { getJSTStartOfDay, getJSTEndOfDay } = await import('@/lib/jst-utils')
      const todayStart = getJSTStartOfDay()
      const todayEnd = getJSTEndOfDay()
      const { count } = await supabase
        .from('machine_sessions')
        .select('id', { count: 'exact' })
        .gte('start_time', todayStart.toISOString())
        .lte('start_time', todayEnd.toISOString())
      return { current: count || 0, previousDay: 0, changePercent: 0 }
    } catch {
      return { current: 0, previousDay: 0, changePercent: 0 }
    }
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getChairUtilization(supabase: any, franchiseId?: string, locationId?: string) {
  try {
    let query = supabase
      .from('chairs')
      .select('status')

    if (locationId) {
      query = query.eq('location_id', locationId)
    } else if (franchiseId) {
      query = query
        .select('status, locations!inner(franchise_id)')
        .eq('locations.franchise_id', franchiseId)
    }

    const { data: chairs } = await query

    if (!chairs) return { occupied: 0, total: 0, percentage: 0 }

    const total = chairs.length
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const occupied = chairs.filter((chair: any) => chair.status === 'occupied').length
    const percentage = total > 0 ? Math.round((occupied / total) * 100) : 0

    return { occupied, total, percentage }
  } catch (error) {
    console.error('Error in getChairUtilization:', error)
    return { occupied: 0, total: 0, percentage: 0 }
  }
}

function getPeriodDates(period: TimePeriod) {
  const now = new Date()
  const startDate = new Date()
  const previousStartDate = new Date()

  switch (period) {
    case 'monthly':
      startDate.setDate(1)
      startDate.setHours(0, 0, 0, 0)
      previousStartDate.setMonth(now.getMonth() - 1, 1)
      previousStartDate.setHours(0, 0, 0, 0)
      break
    case 'quarterly':
      const quarter = Math.floor(now.getMonth() / 3)
      startDate.setMonth(quarter * 3, 1)
      startDate.setHours(0, 0, 0, 0)
      previousStartDate.setMonth((quarter - 1) * 3, 1)
      previousStartDate.setHours(0, 0, 0, 0)
      break
    case 'yearly':
      startDate.setMonth(0, 1)
      startDate.setHours(0, 0, 0, 0)
      previousStartDate.setFullYear(now.getFullYear() - 1, 0, 1)
      previousStartDate.setHours(0, 0, 0, 0)
      break
  }

  return { startDate, previousStartDate }
}