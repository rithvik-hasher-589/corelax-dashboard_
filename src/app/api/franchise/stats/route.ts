import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { FranchiseStats } from '@/lib/franchise-analytics-client'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const period = searchParams.get('period') || 'monthly'

    const supabase = await createClient()

    const { startDate, previousStartDate } = getDateRanges(period)

    const [
      franchiseCountsResult,
      currentRevenueResult,
      previousRevenueResult,
      usersResult,
      sessionsResult,
      newFranchisesResult
    ] = await Promise.all([
      getFranchiseCounts(supabase),
      getTotalRevenue(supabase, startDate),
      getTotalRevenue(supabase, previousStartDate, startDate),
      getTotalUsers(supabase),
      getTotalSessions(supabase),
      getNewFranchises(supabase, startDate)
    ])

    const currentRevenue = currentRevenueResult / 100
    const previousRevenue = previousRevenueResult / 100
    const revenueGrowth = previousRevenue > 0 
      ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 
      : 0

    const stats: FranchiseStats = {
      totalFranchises: franchiseCountsResult.total,
      activeFranchises: franchiseCountsResult.active,
      inactiveFranchises: franchiseCountsResult.inactive,
      suspendedFranchises: franchiseCountsResult.suspended,
      totalRevenue: currentRevenue,
      totalUsers: usersResult,
      totalSessions: sessionsResult,
      newFranchisesThisMonth: newFranchisesResult,
      revenueGrowth
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error in GET /api/franchise/stats:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function getDateRanges(period: string) {
  const now = new Date()
  let startDate: Date
  let previousStartDate: Date

  switch (period) {
    case 'yearly':
      startDate = new Date(now.getFullYear(), 0, 1)
      previousStartDate = new Date(now.getFullYear() - 1, 0, 1)
      break
    case 'quarterly':
      const quarter = Math.floor(now.getMonth() / 3)
      startDate = new Date(now.getFullYear(), quarter * 3, 1)
      previousStartDate = new Date(now.getFullYear(), (quarter - 1) * 3, 1)
      if (quarter === 0) {
        previousStartDate = new Date(now.getFullYear() - 1, 9, 1)
      }
      break
    case 'monthly':
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      previousStartDate = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      if (now.getMonth() === 0) {
        previousStartDate = new Date(now.getFullYear() - 1, 11, 1)
      }
      break
  }

  return { startDate, previousStartDate }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getFranchiseCounts(supabase: any) {
  const { data, error } = await supabase
    .from('franchises')
    .select('status')

  if (error) {
    console.error('Error fetching franchise counts:', error)
    return { total: 0, active: 0, inactive: 0, suspended: 0 }
  }

  const counts = {
    total: data.length,
    active: 0,
    inactive: 0,
    suspended: 0
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data.forEach((franchise: any) => {
    switch (franchise.status) {
      case 'active':
        counts.active++
        break
      case 'inactive':
        counts.inactive++
        break
      case 'suspended':
        counts.suspended++
        break
    }
  })

  return counts
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getTotalRevenue(supabase: any, startDate?: Date, endDate?: Date) {
  let query = supabase
    .from('payments')
    .select('amount_cents')
    .eq('status', 'completed')

  if (startDate) {
    query = query.gte('created_at', startDate.toISOString())
  }

  if (endDate) {
    query = query.lt('created_at', endDate.toISOString())
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching revenue:', error)
    return 0
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return data.reduce((sum: number, payment: any) => sum + payment.amount_cents, 0)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getTotalUsers(supabase: any) {
  const { count, error } = await supabase
    .from('profiles')
    .select('user_id', { count: 'exact' })
    .eq('role', 'customer')

  if (error) {
    console.error('Error fetching user count:', error)
    return 0
  }

  return count || 0
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getTotalSessions(supabase: any) {
  const { count, error } = await supabase
    .from('machine_sessions')
    .select('id', { count: 'exact' })

  if (error) {
    console.error('Error fetching session count:', error)
    return 0
  }

  return count || 0
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getNewFranchises(supabase: any, startDate: Date) {
  const { count, error } = await supabase
    .from('franchises')
    .select('id', { count: 'exact' })
    .gte('created_at', startDate.toISOString())

  if (error) {
    console.error('Error fetching new franchises:', error)
    return 0
  }

  return count || 0
}