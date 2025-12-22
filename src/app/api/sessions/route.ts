// app/api/sessions/route.ts
import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'

type Session = {
  id: string
  user_id: string
  machine_id: string
  start_time: string
  end_time: string | null
  duration_minutes: number | null
  status: 'active' | 'completed' | 'cancelled' | 'expired' | 'error'
  profiles?: { name: string; email: string }
  machines?: { chair_number?: number; chair_type?: string; machine_number?: number }
}

// GET /api/sessions?status=active|completed|all
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status') // optional, for server-side filtering

    const supabase = createAdminClient

    // Query the correct table name 'machine_sessions'
    // Note: user_id is TEXT, machine_id references machines table
    // Join with profiles (via user_id as text) and machines table
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let query = (supabase as any)
      .from('machine_sessions')
      .select(
        `
        id,
        user_id,
        machine_id,
        duration_minutes,
        start_time,
        end_time,
        status,
        visit_id
      `
      )
      .order('start_time', { ascending: false })
      .limit(100) // Limit to prevent large queries

    if (status && status !== 'all') {
      query = query.eq('status', status)
    }

    const { data, error } = await query

    if (error) {
      console.error('Supabase error loading sessions:', error)
      console.error('Error details:', JSON.stringify(error, null, 2))
      console.error('Query attempted:', {
        table: 'machine_sessions',
        columns: ['id', 'user_id', 'chair_id', 'duration_minutes', 'start_time', 'end_time', 'status'],
        joins: ['profiles', 'chairs']
      })
      return NextResponse.json(
        { error: 'Failed to load sessions', details: error.message, code: error.code },
        { status: 500 }
      )
    }

    // Get machine IDs to fetch machine details
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const machineIds = [...new Set((data || []).map((row: any) => row.machine_id).filter(Boolean))]
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const machineMap = new Map<string, any>()
    
    if (machineIds.length > 0) {
      // Fetch machines separately
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: machines, error: machinesError } = await (supabase as any)
        .from('machines')
        .select('id, machine_number, machine_type, chair_number, chair_type')
        .in('id', machineIds)
      
      if (!machinesError && machines) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        machines.forEach((machine: any) => {
          machineMap.set(machine.id, machine)
        })
      } else if (machinesError) {
        console.warn('Could not fetch machines:', machinesError)
      }
    }
    
    // Get user profiles - user_id is TEXT in machine_sessions, but UUID in profiles
    // We need to fetch profiles separately and match by casting
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const userIds: string[] = [...new Set((data || []).map((row: any) => row.user_id).filter(Boolean))] as string[]
    const profileMap = new Map<string, { name: string; phone: string }>()
    const emailMap = new Map<string, string>()
    
    if (userIds.length > 0) {
      // Fetch all profiles and match by casting user_id to text
      const { data: allProfiles, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, name, phone')
      
      if (!profilesError && allProfiles) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        allProfiles.forEach((profile: any) => {
          const profileUserIdStr = profile.user_id.toString()
          if (userIds.includes(profileUserIdStr)) {
            profileMap.set(profileUserIdStr, {
              name: profile.name || 'Unknown',
              phone: profile.phone || ''
            })
          }
        })
      } else if (profilesError) {
        console.warn('Could not fetch profiles:', profilesError)
      }
      
      // Get emails from auth.users - try each userId as UUID
      if (userIds.length <= 50) {
        const emailPromises = userIds.map(async (userId: string) => {
          try {
            // Try as UUID (user_id might be UUID string)
            const { data: authUser } = await supabase.auth.admin.getUserById(userId)
            if (authUser?.user?.email) {
              return [userId, authUser.user.email] as [string, string]
            }
          } catch {
            // If userId is not a valid UUID, skip silently
          }
          return null
        })
        
        const emailResults = await Promise.all(emailPromises)
        emailResults.forEach((result) => {
          if (result) {
            emailMap.set(result[0], result[1])
          }
        })
      }
    }

    // Transform the data to match the expected Session type
    const sessions: Session[] =
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (data || []).map((row: any) => {
        const profile = profileMap.get(row.user_id) || { name: 'Unknown', phone: '' }
        const machine = machineMap.get(row.machine_id)
        return {
          id: row.id,
          user_id: row.user_id,
          machine_id: row.machine_id,
          start_time: row.start_time,
          end_time: row.end_time,
          duration_minutes: row.duration_minutes,
          status: row.status as Session['status'],
          profiles: {
            name: profile.name,
            email: emailMap.get(row.user_id) || profile.phone || 'No email'
          },
          machines: machine ? {
            chair_number: machine.chair_number || machine.machine_number || 0,
            chair_type: machine.chair_type || machine.machine_type || 'unknown',
            machine_number: machine.machine_number
          } : undefined,
        }
      })

    return NextResponse.json({ sessions })
  } catch (err) {
    console.error('Unexpected error in GET /api/sessions:', err)
    return NextResponse.json(
      { error: 'Unexpected server error', details: err instanceof Error ? err.message : 'Unknown error' },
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

    const supabase = createAdminClient

    // Get current session to compute duration
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: session, error: fetchError } = await (supabase as any)
      .from('machine_sessions')
      .select('id,start_time,end_time,status')
      .eq('id', sessionId)
      .single()

    if (fetchError || !session) {
      console.error('Error fetching session to end:', fetchError)
      return NextResponse.json(
        { error: 'Session not found', details: fetchError?.message },
        { status: 404 }
      )
    }

    const now = new Date()
    const start = new Date(session.start_time)
    const durationMinutes = Math.max(
      0,
      Math.round((now.getTime() - start.getTime()) / 1000 / 60)
    )

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: updated, error: updateError } = await (supabase as any)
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
        { error: 'Failed to end session', details: updateError?.message },
        { status: 500 }
      )
    }

    const responseSession: Session = {
      id: updated.id,
      user_id: updated.user_id,
      machine_id: updated.machine_id,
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
