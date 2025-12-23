import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'

interface MachineSessionRow {
  start_time: string
}

// Comprehensive verification endpoint to ensure data accuracy
export async function GET() {
  try {
    const supabase = createAdminClient
    const tableName = 'machine_sessions'

    // Get the exact same date range as the analytics API
    const endDate = new Date()
    endDate.setHours(23, 59, 59, 999)
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 6)
    startDate.setHours(0, 0, 0, 0)

    // Step 1: Get RAW count from database (no joins, just count)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const countQueryResult = await (supabase as any)
      .from(tableName)
      .select('*', { count: 'exact', head: true })
      .gte('start_time', startDate.toISOString())
      .lte('start_time', endDate.toISOString()) as { count: number | null; error: { message: string } | null }

    const { count: rawCount, error: countError } = countQueryResult

    // Step 2: Get all sessions with their start_time (same query as analytics API)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sessionsQueryResult = await (supabase as any)
      .from(tableName)
      .select('start_time')
      .gte('start_time', startDate.toISOString())
      .lte('start_time', endDate.toISOString()) as { data: MachineSessionRow[] | null; error: { message: string } | null }

    const { data: allSessions, error: sessionsError } = sessionsQueryResult

    // Step 3: Manual aggregation (same logic as analytics API)
    const dailyBuckets: Record<string, number> = {}
    for (let i = 0; i < 7; i++) {
      const d = new Date(startDate)
      d.setDate(d.getDate() + i)
      const dateKey = d.toISOString().split('T')[0]
      dailyBuckets[dateKey] = 0
    }

    allSessions?.forEach((session) => {
      const dateKey = session.start_time.split('T')[0]
      if (dailyBuckets[dateKey] !== undefined) {
        dailyBuckets[dateKey]++
      }
    })

    // Step 4: Calculate totals
    const manualTotal = Object.values(dailyBuckets).reduce((sum, count) => sum + count, 0)

    // Step 5: Verify one specific day (Monday from the graph - 2025-12-15)
    const mondayDate = '2025-12-15'
    const mondayStart = new Date(mondayDate + 'T00:00:00Z')
    const mondayEnd = new Date(mondayDate + 'T23:59:59Z')
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mondayQueryResult = await (supabase as any)
      .from(tableName)
      .select('*', { count: 'exact', head: true })
      .gte('start_time', mondayStart.toISOString())
      .lte('start_time', mondayEnd.toISOString()) as { count: number | null }

    const { count: mondayCount } = mondayQueryResult

    return NextResponse.json({
      verification: {
        dateRange: {
          start: startDate.toISOString(),
          end: endDate.toISOString()
        },
        rawDatabaseCount: rawCount,
        manualAggregationTotal: manualTotal,
        match: rawCount === manualTotal,
        dailyBreakdown: dailyBuckets,
        mondayVerification: {
          date: mondayDate,
          count: mondayCount,
          expectedFromGraph: 58 // From your screenshot
        },
        errors: {
          countError: countError?.message || null,
          sessionsError: sessionsError?.message || null
        },
        dataSource: 'machine_sessions table in Supabase',
        calculationMethod: 'Direct database query + client-side aggregation'
      }
    })
  } catch (error) {
    return NextResponse.json({ 
      error: 'Verification failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
