import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'
import { getJSTStartOfDay, getJSTEndOfDay, getJSTDateString } from '@/lib/jst-utils'

// Comprehensive data verification endpoint
export async function GET(request: NextRequest) {
  try {
    const supabase = createAdminClient
    const searchParams = request.nextUrl.searchParams
    const machineType = searchParams.get('machineType') || 'all'

    // Get today's date range in JST
    const todayStart = getJSTStartOfDay()
    const todayEnd = getJSTEndOfDay()

    // Step 1: Get raw count from machine_sessions for today (JST)
    const { count: rawCountToday, error: countError } = await (supabase as any)
      .from('machine_sessions')
      .select('*', { count: 'exact', head: true })
      .gte('start_time', todayStart.toISOString())
      .lte('start_time', todayEnd.toISOString())

    // Step 2: Get all sessions with machine details for today
    const { data: sessionsWithMachines, error: sessionsError } = await (supabase as any)
      .from('machine_sessions')
      .select(`
        id,
        start_time,
        machine_id,
        machines(machine_type)
      `)
      .gte('start_time', todayStart.toISOString())
      .lte('start_time', todayEnd.toISOString())

    // Step 3: Verify machines table name by trying both
    let machinesTableName = 'machines'
    const { error: machinesTestError } = await (supabase as any)
      .from('machines')
      .select('id')
      .limit(1)
    
    if (machinesTestError) {
      machinesTableName = 'machines_test'
      const { error: machinesTestError2 } = await (supabase as any)
        .from('machines_test')
        .select('id')
        .limit(1)
      if (machinesTestError2) {
        return NextResponse.json({ 
          error: 'Cannot find machines table',
          machinesError: machinesTestError.message,
          machinesTestError: machinesTestError2.message
        }, { status: 500 })
      }
    }

    // Step 4: Count sessions by machine type
    const allSessions = sessionsWithMachines || []
    const sessionsByType: Record<string, number> = {
      all: allSessions.length,
      massage_chair: 0,
      oxygen_capsule: 0,
      unknown: 0,
      no_machine: 0
    }

    allSessions.forEach((session: any) => {
      const machine = Array.isArray(session.machines) ? session.machines[0] : session.machines
      if (!machine) {
        sessionsByType.no_machine++
        return
      }
      const type = machine.machine_type
      if (type === 'massage_chair') {
        sessionsByType.massage_chair++
      } else if (type === 'oxygen_capsule') {
        sessionsByType.oxygen_capsule++
      } else {
        sessionsByType.unknown++
      }
    })

    // Step 5: Get last 7 days data
    const endDate = getJSTEndOfDay()
    const startDate = getJSTStartOfDay()
    startDate.setTime(startDate.getTime() - (6 * 24 * 60 * 60 * 1000))

    const { data: weeklySessions, error: weeklyError } = await (supabase as any)
      .from('machine_sessions')
      .select(`
        start_time,
        machine_id,
        machines(machine_type)
      `)
      .gte('start_time', startDate.toISOString())
      .lte('start_time', endDate.toISOString())

    // Step 6: Aggregate weekly data
    const weeklyByDay: Record<string, { all: number, massage_chair: number, oxygen_capsule: number }> = {}
    weeklySessions?.forEach((session: any) => {
      const dateKey = getJSTDateString(session.start_time)
      if (!weeklyByDay[dateKey]) {
        weeklyByDay[dateKey] = { all: 0, massage_chair: 0, oxygen_capsule: 0 }
      }
      weeklyByDay[dateKey].all++
      const machine = Array.isArray(session.machines) ? session.machines[0] : session.machines
      if (machine?.machine_type === 'massage_chair') {
        weeklyByDay[dateKey].massage_chair++
      } else if (machine?.machine_type === 'oxygen_capsule') {
        weeklyByDay[dateKey].oxygen_capsule++
      }
    })

    return NextResponse.json({
      verification: {
        dateRange: {
          todayStart: todayStart.toISOString(),
          todayEnd: todayEnd.toISOString(),
          weeklyStart: startDate.toISOString(),
          weeklyEnd: endDate.toISOString()
        },
        rawCounts: {
          todayRawCount: rawCountToday,
          todayWithJoins: allSessions.length,
          weeklyTotal: weeklySessions?.length || 0
        },
        machinesTable: machinesTableName,
        todayBreakdown: {
          byType: sessionsByType,
          sampleSessions: allSessions.slice(0, 5).map((s: any) => ({
            id: s.id,
            start_time: s.start_time,
            machine_id: s.machine_id,
            machine_type: Array.isArray(s.machines) ? s.machines[0]?.machine_type : s.machines?.machine_type
          }))
        },
        weeklyBreakdown: weeklyByDay,
        errors: {
          countError: countError?.message || null,
          sessionsError: sessionsError?.message || null,
          weeklyError: weeklyError?.message || null
        },
        dataSource: 'machine_sessions table in Supabase (REAL DATA)',
        calculationMethod: 'Direct database queries with JST timezone conversion'
      }
    })
  } catch (error) {
    return NextResponse.json({ 
      error: 'Verification failed',
      details: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 })
  }
}


