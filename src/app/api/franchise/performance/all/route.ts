import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'

export async function GET(request: NextRequest) {
  try {
    const supabase = createAdminClient
    const { searchParams } = new URL(request.url)
    const months = parseInt(searchParams.get('months') || '12')
    
    // Get all franchises
    const { data: franchises, error: franchisesError } = await supabase
      .from('franchises')
      .select(`
        id,
        name,
        owner_name,
        status,
        commission_type,
        commission_rate,
        commission_fixed_amount,
        created_at
      `)
      .order('name')
    
    if (franchisesError) {
      console.error('Error fetching franchises:', franchisesError)
      return NextResponse.json({ error: 'Failed to fetch franchises' }, { status: 500 })
    }

    // Calculate date range
    const startDate = new Date()
    startDate.setMonth(startDate.getMonth() - months + 1)
    startDate.setDate(1)
    startDate.setHours(0, 0, 0, 0)

    // Get performance data for each franchise
    const franchisePerformancePromises = franchises.map(async (franchise) => {
      // Get location count
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { count: locationCount } = await (supabase as any)
        .from('locations')
        .select('id', { count: 'exact' })
        .eq('franchise_id', franchise.id)

      // Get monthly aggregated data
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: monthlyData } = await (supabase as any)
        .from('monthly_performance')
        .select('*')
        .eq('franchise_id', franchise.id)
        .gte('created_at', startDate.toISOString())
        .order('year', { ascending: false })
        .order('month', { ascending: false })

      // Get real-time current month data
      const currentDate = new Date()
      const currentYear = currentDate.getFullYear()
      const currentMonth = currentDate.getMonth() + 1
      const startOfMonth = new Date(currentYear, currentMonth - 1, 1)
      const startOfNextMonth = new Date(currentYear, currentMonth, 1)

      // Current month payments
      const { data: currentPayments } = await supabase
        .from('payments')
        .select('amount_cents, commission_cents')
        .eq('franchise_id', franchise.id)
        .eq('status', 'completed')
        .gte('created_at', startOfMonth.toISOString())
        .lt('created_at', startOfNextMonth.toISOString())

      // Current month sessions
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: currentSessions } = await (supabase as any)
        .from('machine_sessions')
        .select('id, user_id')
        .eq('franchise_id', franchise.id)
        .gte('start_time', startOfMonth.toISOString())
        .lt('start_time', startOfNextMonth.toISOString())

      // Calculate current month metrics
      const currentMonthRevenue = currentPayments?.reduce((sum, p) => sum + p.amount_cents, 0) || 0
      const currentMonthCommission = currentPayments?.reduce((sum, p) => sum + (p.commission_cents ?? 0), 0) || 0
      const currentMonthSessions = currentSessions?.length || 0
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const currentMonthUniqueUsers = new Set((currentSessions || []).map((s: any) => s.user_id)).size

      // Combine current month with historical data
      const allMonthlyData = [
        {
          year: currentYear,
          month: currentMonth,
          total_revenue_cents: currentMonthRevenue,
          commission_cents: currentMonthCommission,
          total_sessions: currentMonthSessions,
          unique_users: currentMonthUniqueUsers,
          location_count: locationCount || 0,
          is_current_month: true
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ...(monthlyData || []).filter((data: any) => 
          !(data.year === currentYear && data.month === currentMonth)
        )
      ].slice(0, months)

      // Calculate totals and averages
      const totalRevenue = allMonthlyData.reduce((sum, data) => sum + (data.total_revenue_cents || 0), 0)
      const totalCommission = allMonthlyData.reduce((sum, data) => sum + (data.commission_cents || 0), 0)
      const avgMonthlyRevenue = totalRevenue / Math.max(allMonthlyData.length, 1)

      // Calculate growth rate (compare last 2 months if available)
      let growthRate = 0
      if (allMonthlyData.length >= 2) {
        const currentRevenue = allMonthlyData[0]?.total_revenue_cents || 0
        const previousRevenue = allMonthlyData[1]?.total_revenue_cents || 0
        if (previousRevenue > 0) {
          growthRate = ((currentRevenue - previousRevenue) / previousRevenue) * 100
        }
      }

      return {
        franchise_id: franchise.id,
        franchise_name: franchise.name,
        owner_name: franchise.owner_name,
        status: franchise.status,
        commission_type: franchise.commission_type,
        commission_rate: franchise.commission_rate,
        commission_fixed_amount: franchise.commission_fixed_amount,
        location_count: locationCount || 0,
        monthly_data: allMonthlyData,
        total_revenue: totalRevenue,
        total_commission: totalCommission,
        avg_monthly_revenue: avgMonthlyRevenue,
        growth_rate: growthRate
      }
    })

    const franchisePerformanceData = await Promise.all(franchisePerformancePromises)

    // Calculate industry totals for context
    const industryTotals = {
      total_franchises: franchises.length,
      total_revenue: franchisePerformanceData.reduce((sum, f) => sum + f.total_revenue, 0),
      total_commission: franchisePerformanceData.reduce((sum, f) => sum + f.total_commission, 0),
      total_locations: franchisePerformanceData.reduce((sum, f) => sum + f.location_count, 0),
      avg_revenue_per_franchise: franchisePerformanceData.length > 0 
        ? franchisePerformanceData.reduce((sum, f) => sum + f.total_revenue, 0) / franchisePerformanceData.length 
        : 0
    }

    return NextResponse.json({
      franchises: franchisePerformanceData,
      industry_totals: industryTotals,
      period_months: months
    })

  } catch (error) {
    console.error('Error in GET /api/franchise/performance/all:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}