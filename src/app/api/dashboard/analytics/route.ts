import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get('type') // 'weekly' or 'hourly'
    const franchiseId = searchParams.get('franchiseId') || undefined
    const locationId = searchParams.get('locationId') || undefined
    const dateStr = searchParams.get('date') // YYYY-MM-DD for hourly drill-down

    const supabase = createAdminClient
    const tableName = 'machine_sessions'

    if (type === 'weekly') {
      // Get the last 7 days including today
      const endDate = new Date()
      endDate.setHours(23, 59, 59, 999)
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - 6)
      startDate.setHours(0, 0, 0, 0)

      // Fetch sessions for the period. We join with location_visits to filter by franchise/location if needed.
      let query = (supabase as any)
        .from(tableName)
        .select(`
          start_time,
          location_visits(
            location_id,
            locations(franchise_id)
          )
        `)
        .gte('start_time', startDate.toISOString())
        .lte('start_time', endDate.toISOString())

      const { data, error } = await query
      if (error) throw error

      // Initialize daily buckets
      const dailyData: Record<string, { date: string, day: string, count: number }> = {}
      for (let i = 0; i < 7; i++) {
        const d = new Date(startDate)
        d.setDate(d.getDate() + i)
        const dateKey = d.toISOString().split('T')[0]
        dailyData[dateKey] = {
          date: dateKey,
          day: d.toLocaleDateString('en-US', { weekday: 'short' }),
          count: 0
        }
      }

      // Filter and fill buckets
      data?.forEach((session: any) => {
        const visit = session.location_visits
        if (locationId && visit?.location_id !== locationId) return
        if (franchiseId && visit?.locations?.franchise_id !== franchiseId) return

        const dateKey = session.start_time.split('T')[0]
        if (dailyData[dateKey]) {
          dailyData[dateKey].count++
        }
      })

      return NextResponse.json(Object.values(dailyData))
    } 
    
    if (type === 'hourly') {
      if (!dateStr) return NextResponse.json({ error: 'Date is required for hourly analytics' }, { status: 400 })

      const start = new Date(dateStr)
      start.setHours(0, 0, 0, 0)
      const end = new Date(dateStr)
      end.setHours(23, 59, 59, 999)

      let query = (supabase as any)
        .from(tableName)
        .select(`
          start_time,
          location_visits(
            location_id,
            locations(franchise_id)
          )
        `)
        .gte('start_time', start.toISOString())
        .lte('start_time', end.toISOString())

      const { data, error } = await query
      if (error) throw error

      // Initialize hourly buckets (0-23)
      const hourlyData = Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        label: `${i}:00`,
        count: 0
      }))

      // Filter and fill buckets
      data?.forEach((session: any) => {
        const visit = session.location_visits
        if (locationId && visit?.location_id !== locationId) return
        if (franchiseId && visit?.locations?.franchise_id !== franchiseId) return

        const hour = new Date(session.start_time).getHours()
        if (hourlyData[hour]) {
          hourlyData[hour].count++
        }
      })

      return NextResponse.json(hourlyData)
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 })
  } catch (error) {
    console.error('Analytics API Error:', error)
    return NextResponse.json({ 
      error: 'Internal Server Error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
