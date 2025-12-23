import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'
import { getJSTStartOfDay, getJSTEndOfDay, getJSTDateString } from '@/lib/jst-utils'

interface MachineSessionRow {
  id: string
  start_time: string
  machine_id: string | null
  machines?: {
    machine_type: string
  } | Array<{ machine_type: string }> | null
}

interface WeeklySessionRow {
  start_time: string
  machine_id: string | null
  machines?: {
    machine_type: string
  } | Array<{ machine_type: string }> | null
}

// Comprehensive data verification endpoint
export async function GET() {
  try {
    const supabase = createAdminClient

    // Get today's date range in JST
    const todayStart = getJSTStartOfDay()
    const todayEnd = getJSTEndOfDay()

    // Step 1: Get raw count from machine_sessions for today (JST)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const countQueryResult = await (supabase as any)
      .from('machine_sessions')
      .select('*', { count: 'exact', head: true })
      .gte('start_time', todayStart.toISOString())
      .lte('start_time', todayEnd.toISOString()) as { count: number | null; error: { message: string } | null }

    const { count: rawCountToday, error: countError } = countQueryResult

    // Step 2: Get all sessions with machine details for today
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sessionsQueryResult = await (supabase as any)
      .from('machine_sessions')
      .select(`
        id,
        start_time,
        machine_id,
        machines(machine_type)
      `)
      .gte('start_time', todayStart.toISOString())
      .lte('start_time', todayEnd.toISOString()) as { data: MachineSessionRow[] | null; error: { message: string } | null }

    const { data: sessionsWithMachines, error: sessionsError } = sessionsQueryResult

    // Step 3: Verify machines table name by trying both
    let machinesTableName = 'machines'
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const machinesTestResult = await (supabase as any)
      .from('machines')
      .select('id')
      .limit(1) as { error: { message: string } | null }
    
    if (machinesTestResult.error) {
      machinesTableName = 'machines_test'
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const machinesTestResult2 = await (supabase as any)
        .from('machines_test')
        .select('id')
        .limit(1) as { error: { message: string } | null }
      if (machinesTestResult2.error) {
        return NextResponse.json({ 
          error: 'Cannot find machines table',
          machinesError: machinesTestResult.error.message,
          machinesTestError: machinesTestResult2.error.message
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

    allSessions.forEach((session) => {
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

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const weeklyQueryResult = await (supabase as any)
      .from('machine_sessions')
      .select(`
        start_time,
        machine_id,
        machines(machine_type)
      `)
      .gte('start_time', startDate.toISOString())
      .lte('start_time', endDate.toISOString()) as { data: WeeklySessionRow[] | null; error: { message: string } | null }

    const { data: weeklySessions, error: weeklyError } = weeklyQueryResult

    // Step 6: Aggregate weekly data
    const weeklyByDay: Record<string, { all: number, massage_chair: number, oxygen_capsule: number }> = {}
    weeklySessions?.forEach((session) => {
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
          sampleSessions: allSessions.slice(0, 5).map((s) => ({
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
