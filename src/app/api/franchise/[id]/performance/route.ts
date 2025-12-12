import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = createAdminClient
    const { searchParams } = new URL(request.url)
    const months = parseInt(searchParams.get('months') || '12')
    
    // Get franchise locations
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: locations, error: locationsError } = await (supabase as any)
      .from('locations')
      .select('id, name, address')
      .eq('franchise_id', id)
    
    if (locationsError) {
      console.error('Error fetching locations:', locationsError)
      return NextResponse.json({ error: 'Failed to fetch locations' }, { status: 500 })
    }

    // Get monthly performance for each location
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const performancePromises = (locations || []).map(async (location: any) => {
      // Get aggregated monthly data
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: monthlyData, error: monthlyError } = await (supabase as any)
        .from('monthly_performance')
        .select('*')
        .eq('location_id', location.id)
        .order('year', { ascending: false })
        .order('month', { ascending: false })
        .limit(months)

      if (monthlyError) {
        console.warn(`Error fetching monthly data for location ${location.id}:`, monthlyError)
      }

      // Get real-time current month data directly from transactions
      const currentDate = new Date()
      const currentYear = currentDate.getFullYear()
      const currentMonth = currentDate.getMonth() + 1
      const startOfMonth = new Date(currentYear, currentMonth - 1, 1)
      const startOfNextMonth = new Date(currentYear, currentMonth, 1)

      // Current month revenue
      const { data: currentRevenue } = await supabase
        .from('payments')
        .select('amount_cents, commission_cents')
        .eq('location_id', location.id)
        .eq('status', 'completed')
        .gte('created_at', startOfMonth.toISOString())
        .lt('created_at', startOfNextMonth.toISOString())

      // Current month sessions
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: currentSessions } = await (supabase as any)
        .from('machine_sessions')
        .select('id, user_id, duration_minutes')
        .eq('location_id', location.id)
        .gte('start_time', startOfMonth.toISOString())
        .lt('start_time', startOfNextMonth.toISOString())

      // Calculate current month metrics
      const currentMonthRevenue = currentRevenue?.reduce((sum, payment) => sum + payment.amount_cents, 0) || 0
      const currentMonthCommission = currentRevenue?.reduce((sum, payment) => sum + (payment.commission_cents ?? 0), 0) || 0
      const currentMonthSessions = currentSessions?.length || 0
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const currentMonthUniqueUsers = new Set((currentSessions || []).map((s: any) => s.user_id)).size
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const currentMonthMinutes = (currentSessions || []).reduce((sum: number, session: any) => sum + (session.duration_minutes || 0), 0) || 0

      // Combine historical and current data
      const allData = [
        // Current month (real-time)
        {
          year: currentYear,
          month: currentMonth,
          total_revenue_cents: currentMonthRevenue,
          commission_cents: currentMonthCommission,
          total_sessions: currentMonthSessions,
          unique_users: currentMonthUniqueUsers,
          total_minutes_used: currentMonthMinutes,
          is_current_month: true
        },
        // Historical months
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ...(monthlyData || []).filter((data: any) => 
          !(data.year === currentYear && data.month === currentMonth)
        )
      ].slice(0, months)

      return {
        location_id: location.id,
        location_name: location.name,
        location_address: location.address,
        monthly_data: allData
      }
    })

    const performanceData = await Promise.all(performancePromises)

    // Calculate franchise totals by month
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const franchiseTotals: Record<string, any> = {}
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    performanceData.forEach((location: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      location.monthly_data.forEach((monthData: any) => {
        const key = `${monthData.year}-${monthData.month}`
        if (!franchiseTotals[key]) {
          franchiseTotals[key] = {
            year: monthData.year,
            month: monthData.month,
            total_revenue_cents: 0,
            commission_cents: 0,
            total_sessions: 0,
            unique_users: new Set(),
            total_minutes_used: 0,
            location_count: 0
          }
        }
        
        franchiseTotals[key].total_revenue_cents += monthData.total_revenue_cents || 0
        franchiseTotals[key].commission_cents += monthData.commission_cents || 0
        franchiseTotals[key].total_sessions += monthData.total_sessions || 0
        franchiseTotals[key].total_minutes_used += monthData.total_minutes_used || 0
        franchiseTotals[key].location_count++
        
        // Note: unique_users across locations would need additional logic
      })
    })

    // Convert franchiseTotals to array and calculate final unique users
    const franchiseSummary = Object.values(franchiseTotals)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((total: any) => ({
        year: total.year,
        month: total.month,
        total_revenue_cents: total.total_revenue_cents,
        commission_cents: total.commission_cents,
        total_sessions: total.total_sessions,
        unique_users: total.unique_users.size || 0, // This would need proper calculation
        total_minutes_used: total.total_minutes_used,
        location_count: total.location_count
      }))
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year
        return b.month - a.month
      })

    return NextResponse.json({
      franchise_id: id,
      locations: performanceData,
      franchise_summary: franchiseSummary,
      period_months: months
    })

  } catch (error) {
    console.error('Error in GET /api/franchise/[id]/performance:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}