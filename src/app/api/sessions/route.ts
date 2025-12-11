// app/api/sessions/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Server-side Supabase client (service role – DO NOT expose this to the client)
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey)

type DBSessionRow = {
  id: string
  user_id: string
  machine_id: string
  duration_minutes: number | null
  start_time: string
  end_time: string | null
  status: 'active' | 'completed' | 'cancelled' | 'expired' | 'error' | string
  // if you later join profiles/chairs, extend this type
}

type Session = {
  id: string
  user_id: string
  chair_id: string
  start_time: string
  end_time: string | null
  duration_minutes: number | null
  status: 'active' | 'completed' | 'cancelled' | 'expired' | 'error'
  profiles?: { name: string; email: string }
  chairs?: { chair_number: number; chair_type: string }
}

// GET /api/sessions?status=active|completed|all
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') // optional, for server-side filtering

    let query = supabase
      .from('machine_sessions')
      .select(
        `
        id,
        user_id,
        machine_id,
        duration_minutes,
        start_time,
        end_time,
        status
      `
        // If you have relationships, you can extend this select:
        // , profiles(name,email), chairs(chair_number,chair_type)
      )
      .order('start_time', { ascending: false })

    if (status && status !== 'all') {
      query = query.eq('status', status)
    }

    const { data, error } = await query

    if (error) {
      console.error('Supabase error loading sessions:', error)
      return NextResponse.json(
        { error: 'Failed to load sessions' },
        { status: 500 }
      )
    }

    const sessions: Session[] =
      (data as DBSessionRow[]).map((row) => ({
        id: row.id,
        user_id: row.user_id,
        chair_id: row.machine_id, // map machine_id -> chair_id for your UI
        start_time: row.start_time,
        end_time: row.end_time,
        duration_minutes: row.duration_minutes,
        status: row.status as Session['status'],
        // profiles: row.profiles ? { ... } : undefined,
        // chairs: row.chairs ? { ... } : undefined,
      })) ?? []

    return NextResponse.json({ sessions })
  } catch (err) {
    console.error('Unexpected error in GET /api/sessions:', err)
    return NextResponse.json(
      { error: 'Unexpected server error' },
      { status: 500 }
    )
  }
}

// PATCH /api/sessions
// body: { sessionId: string }
export async function PATCH(req: Request) {
  try {
    const body = await req.json()
    const { sessionId } = body as { sessionId?: string }

    if (!sessionId) {
      return NextResponse.json(
        { error: 'sessionId is required' },
        { status: 400 }
      )
    }

    // Get current session to compute duration
    const { data: session, error: fetchError } = await supabase
      .from('machine_sessions')
      .select('id,start_time,end_time,status')
      .eq('id', sessionId)
      .single()

    if (fetchError || !session) {
      console.error('Error fetching session to end:', fetchError)
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      )
    }

    const now = new Date()
    const start = new Date(session.start_time)
    const durationMinutes = Math.max(
      0,
      Math.round((now.getTime() - start.getTime()) / 1000 / 60)
    )

    const { data: updated, error: updateError } = await supabase
      .from('machine_sessions')
      .update({
        end_time: now.toISOString(),
        duration_minutes: durationMinutes,
        status: 'completed',
        updated_at: now.toISOString(),
      })
      .eq('id', sessionId)
      .select(
        `
        id,
        user_id,
        machine_id,
        duration_minutes,
        start_time,
        end_time,
        status
      `
      )
      .single()

    if (updateError || !updated) {
      console.error('Error updating session:', updateError)
      return NextResponse.json(
        { error: 'Failed to end session' },
        { status: 500 }
      )
    }

    const responseSession: Session = {
      id: updated.id,
      user_id: updated.user_id,
      chair_id: updated.machine_id,
      start_time: updated.start_time,
      end_time: updated.end_time,
      duration_minutes: updated.duration_minutes,
      status: updated.status as Session['status'],
    }

    return NextResponse.json({ session: responseSession })
  } catch (err) {
    console.error('Unexpected error in PATCH /api/sessions:', err)
    return NextResponse.json(
      { error: 'Unexpected server error' },
      { status: 500 }
    )
  }
}
