import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient, queryUntypedTable } from '@/lib/supabaseAdmin'

export interface RecentActivity {
  id: string
  type: 'user_registration' | 'payment' | 'session_start' | 'session_end' | 'chair_maintenance'
  description: string
  timestamp: string
  metadata?: Record<string, unknown>
}

type UserRow = {
  user_id: string
  name: string | null
  created_at: string | null
}

type PaymentRow = {
  id: string
  amount_cents: number
  created_at: string | null
  profiles?: { name?: string | null } | null
}

type SessionRow = {
  id: string
  status: string
  start_time: string
  end_time?: string | null
  profiles?: { name?: string | null } | null
  location_visits?: {
    location_id?: string | null
    locations?: { franchise_id?: string | null } | null
  } | null
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const franchiseId = searchParams.get('franchiseId') || undefined
    const locationId = searchParams.get('locationId') || undefined
    const limit = parseInt(searchParams.get('limit') || '10')

    console.log('Fetching activities for:', { franchiseId, locationId, limit })

    const supabase = createAdminClient
    const activities: RecentActivity[] = []

    // Get recent user registrations
    let userQuery = supabase
      .from('profiles')
      .select('user_id, name, created_at')
      .eq('role', 'customer')
      .order('created_at', { ascending: false })
      .limit(3)

    if (franchiseId) {
      userQuery = userQuery.eq('franchise_id', franchiseId)
    }

    // Get recent payments
    let paymentQuery = supabase
      .from('payments')
      .select('id, amount_cents, created_at, profiles!inner(name)')
      .eq('status', 'completed')
      .order('created_at', { ascending: false })
      .limit(3)

    if (franchiseId) {
      paymentQuery = paymentQuery.eq('franchise_id', franchiseId)
    }
    if (locationId) {
      paymentQuery = paymentQuery.eq('location_id', locationId)
    }

    // Get recent sessions - join through location_visits to filter by location/franchise
    // Note: We'll fetch more and filter in memory if needed
    const sessionQuery = queryUntypedTable<SessionRow>('machine_sessions')
      .select('id, status, start_time, end_time, profiles!inner(name), location_visits(location_id, locations(franchise_id))')
      .in('status', ['completed', 'active'])
      .order('start_time', { ascending: false })
      .limit(20) // Fetch more to filter if needed

    const [userResult, paymentResult, sessionResult] = await Promise.all([
      userQuery,
      paymentQuery,
      sessionQuery
    ])

    // Filter sessions by franchise/location if needed
    let sessions = (sessionResult.data || []) as SessionRow[]
    if (franchiseId || locationId) {
      sessions = sessions.filter((session) => {
        const visit = session.location_visits
        if (!visit) return false
        if (locationId && visit.location_id !== locationId) return false
        if (franchiseId && visit.locations?.franchise_id !== franchiseId) return false
        return true
      })
    }
    sessions = sessions.slice(0, 4) // Limit to 4 after filtering

    // Process user registrations
    const users = (userResult.data || []) as UserRow[]
    users.forEach((user) => {
      activities.push({
        id: `user_${user.user_id}`,
        type: 'user_registration',
        description: `New user registration: ${user.name || 'Unknown user'}`,
        timestamp: user.created_at!,
        metadata: { userId: user.user_id, name: user.name }
      })
    })

    // Process payments
    const payments = (paymentResult.data || []) as unknown as PaymentRow[]
    payments.forEach((payment) => {
      activities.push({
        id: `payment_${payment.id}`,
        type: 'payment',
        description: `Payment received - ¥${Math.round(payment.amount_cents / 100)} from ${payment.profiles?.name || 'Unknown user'}`,
        timestamp: payment.created_at!,
        metadata: { paymentId: payment.id, amount: payment.amount_cents }
      })
    })

    // Process sessions
    sessions.forEach((session) => {
      const isActive = session.status === 'active'
      activities.push({
        id: `session_${session.id}`,
        type: isActive ? 'session_start' : 'session_end',
        description: isActive 
          ? `Session started by ${session.profiles?.name || 'Unknown user'}`
          : `Session completed by ${session.profiles?.name || 'Unknown user'}`,
        timestamp: isActive ? session.start_time : (session.end_time || session.start_time),
        metadata: { sessionId: session.id, status: session.status }
      })
    })

    // Sort by timestamp and limit
    const sortedActivities = activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit)

    console.log('Activities result:', sortedActivities)
    return NextResponse.json(sortedActivities)
  } catch (error) {
    console.error('Recent activities error:', error)
    return NextResponse.json({ 
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}