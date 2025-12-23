import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'
import { getJSTStartOfDay, getJSTEndOfDay, getJSTDateString, getJSTHour, getJSTDayName, parseJSTDateRange } from '@/lib/jst-utils'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get('type') // 'weekly' or 'hourly'
    const franchiseId = searchParams.get('franchiseId') || undefined
    const locationId = searchParams.get('locationId') || undefined
    const machineType = searchParams.get('machineType') || 'all' // 'all', 'massage_chair', 'oxygen_capsule'
    const dateStr = searchParams.get('date') // YYYY-MM-DD for hourly drill-down

    const supabase = createAdminClient
    const tableName = 'machine_sessions'

    if (type === 'weekly') {
      // Get the last 7 days including today (using JST - Japan Standard Time)
      const endDate = getJSTEndOfDay() // End of today in JST (converted to UTC for query)
      const startDate = getJSTStartOfDay()
      // Subtract 6 days to get 7 days total
      startDate.setTime(startDate.getTime() - (6 * 24 * 60 * 60 * 1000))

      // Fetch sessions for the period. We'll fetch machines separately for reliability.
      let query = (supabase as any)
        .from(tableName)
        .select(`
          start_time,
          machine_id,
          location_visits(
            location_id,
            locations(franchise_id)
          )
        `)
        .gte('start_time', startDate.toISOString())
        .lte('start_time', endDate.toISOString())

      const { data, error } = await query
      if (error) {
        console.error('Analytics API: Error fetching weekly sessions:', error)
        throw error
      }

      console.log(`Analytics API: Fetched ${data?.length || 0} sessions for weekly view (JST range: ${startDate.toISOString()} to ${endDate.toISOString()})`)

      // Fetch machines separately (more reliable than join)
      const machineIds = [...new Set((data || []).map((row: any) => row.machine_id).filter(Boolean))]
      const machineMap = new Map<string, { machine_type: string }>()
      
      if (machineIds.length > 0) {
        // Try machines table first, fallback to machines_test
        let machinesTableName = 'machines'
        const { data: machines, error: machinesError } = await (supabase as any)
          .from(machinesTableName)
          .select('id, machine_type')
          .in('id', machineIds)
        
        if (machinesError) {
          machinesTableName = 'machines_test'
          const { data: machinesTest, error: machinesTestError } = await (supabase as any)
            .from(machinesTableName)
            .select('id, machine_type')
            .in('id', machineIds)
          
          if (!machinesTestError && machinesTest) {
            machinesTest.forEach((m: any) => machineMap.set(m.id, m))
          }
        } else if (machines) {
          machines.forEach((m: any) => machineMap.set(m.id, m))
        }
      }

      console.log(`Analytics API: Loaded ${machineMap.size} machines for filtering`)

      // Initialize daily buckets (using JST dates)
      const dailyData: Record<string, { date: string, day: string, count: number }> = {}
      for (let i = 0; i < 7; i++) {
        const d = new Date(startDate)
        d.setTime(d.getTime() + (i * 24 * 60 * 60 * 1000))
        const dateKey = getJSTDateString(d.toISOString())
        // Use getJSTDayName to get correct day name in JST
        const dayName = getJSTDayName(dateKey)
        dailyData[dateKey] = {
          date: dateKey,
          day: dayName,
          count: 0
        }
      }

      // Filter and fill buckets
      data?.forEach((session: any) => {
        const visit = session.location_visits
        const machine = machineMap.get(session.machine_id)
        
        if (locationId && visit?.location_id !== locationId) return
        if (franchiseId && visit?.locations?.franchise_id !== franchiseId) return
        if (machineType && machineType !== 'all') {
          if (!machine || machine.machine_type !== machineType) return
        }

        const dateKey = getJSTDateString(session.start_time)
        if (dailyData[dateKey]) {
          dailyData[dateKey].count++
        }
      })

      const result = Object.values(dailyData)
      console.log(`Analytics API: Weekly aggregation complete. Total sessions: ${result.reduce((acc, curr) => acc + curr.count, 0)}`)
      return NextResponse.json(result)
    } 
    
    if (type === 'hourly') {
      if (!dateStr) return NextResponse.json({ error: 'Date is required for hourly analytics' }, { status: 400 })

      // Parse date in JST and get start/end of day in UTC
      const { start, end } = parseJSTDateRange(dateStr)

      let query = (supabase as any)
        .from(tableName)
        .select(`
          start_time,
          machine_id,
          location_visits(
            location_id,
            locations(franchise_id)
          )
        `)
        .gte('start_time', start.toISOString())
        .lte('start_time', end.toISOString())

      const { data, error } = await query
      if (error) {
        console.error('Analytics API: Error fetching hourly sessions:', error)
        throw error
      }

      // Fetch machines separately
      const machineIds = [...new Set((data || []).map((row: any) => row.machine_id).filter(Boolean))]
      const machineMap = new Map<string, { machine_type: string }>()
      
      if (machineIds.length > 0) {
        let machinesTableName = 'machines'
        const { data: machines, error: machinesError } = await (supabase as any)
          .from(machinesTableName)
          .select('id, machine_type')
          .in('id', machineIds)
        
        if (machinesError) {
          machinesTableName = 'machines_test'
          const { data: machinesTest, error: machinesTestError } = await (supabase as any)
            .from(machinesTableName)
            .select('id, machine_type')
            .in('id', machineIds)
          
          if (!machinesTestError && machinesTest) {
            machinesTest.forEach((m: any) => machineMap.set(m.id, m))
          }
        } else if (machines) {
          machines.forEach((m: any) => machineMap.set(m.id, m))
        }
      }

      // Initialize hourly buckets (0-23) in JST
      const hourlyData = Array.from({ length: 24 }, (_, i) => ({
        hour: i,
        label: `${i}:00`,
        count: 0
      }))

      // Filter and fill buckets
      data?.forEach((session: any) => {
        const visit = session.location_visits
        const machine = machineMap.get(session.machine_id)
        
        if (locationId && visit?.location_id !== locationId) return
        if (franchiseId && visit?.locations?.franchise_id !== franchiseId) return
        if (machineType && machineType !== 'all') {
          if (!machine || machine.machine_type !== machineType) return
        }

        const hour = getJSTHour(session.start_time)
        if (hour >= 0 && hour < 24 && hourlyData[hour]) {
          hourlyData[hour].count++
        } else {
          console.warn(`Analytics API: Invalid hour ${hour} for session ${session.start_time}`)
        }
      })

      // Verify total count matches
      const totalHourlySessions = hourlyData.reduce((sum, hour) => sum + hour.count, 0)
      const nonZeroHours = hourlyData.filter(h => h.count > 0).map(h => `${h.label}: ${h.count}`)
      console.log(`Analytics API: Hourly aggregation for ${dateStr}. Total: ${totalHourlySessions}, Non-zero hours:`, nonZeroHours.join(', '))
      
      if (machineType && machineType !== 'all') {
        console.log(`Analytics API: Filtered by machine type: ${machineType}`)
      }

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
