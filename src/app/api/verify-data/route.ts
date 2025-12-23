import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'

export async function GET() {
  try {
    const supabase = createAdminClient
    const endDate = new Date()
    endDate.setHours(23, 59, 59, 999)
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 6)
    startDate.setHours(0, 0, 0, 0)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const queryResult = await (supabase as any)
      .from('machine_sessions')
      .select('*', { count: 'exact', head: true })
      .gte('start_time', startDate.toISOString())
      .lte('start_time', endDate.toISOString()) as { count: number | null; error: { message: string } | null }

    const { count, error } = queryResult

    console.log(`VERIFY TOTAL: Period ${startDate.toISOString()} to ${endDate.toISOString()} has ${count} sessions. Error: ${error?.message || 'none'}`)
    return NextResponse.json({ startDate, endDate, count, error: error?.message })
  } catch {
    return NextResponse.json({ error: 'fatal' }, { status: 500 })
  }
}
