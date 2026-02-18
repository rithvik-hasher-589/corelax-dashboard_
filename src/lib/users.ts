import { supabase } from './supabase'
import { User } from '@/types'

// Sessions table exists in DB but is not in generated Database types
function fromSessions() {
  return (supabase as { from: (table: string) => ReturnType<typeof supabase['from']> }).from('sessions')
}

export async function getUsers(): Promise<User[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return (data as unknown as User[]) || []
}

// Get users filtered by current user's role and permissions
// export async function getUsersForCurrentUser(): Promise<User[]> {
//   // Get current user's profile first
//   const { data: currentUserData, error: currentUserError } = await supabase.auth.getUser()
  
//   if (currentUserError || !currentUserData.user) {
//     throw new Error('Not authenticated')
//   }

//   const { data: currentProfile, error: profileError } = await supabase
//     .from('profiles')
//     .select('role, franchise_id')
//     .eq('user_id', currentUserData.user.id)
//     .single()

//   if (profileError) {
//     throw new Error('Failed to get user profile')
//   }

//   let query = supabase.from('profiles').select('*').order('created_at', { ascending: false })

//   // Apply role-based filtering
//   if (currentProfile.role === 'master_admin') {
//     // Master admins can see all customers
//     query = query.eq('role', 'customer')
//   } else if (currentProfile.role === 'franchisee') {
//     // Franchisees can only see customers who have visited their franchise locations
//     query = query
//       .eq('role', 'customer')
//       .in('user_id', 
//         supabase
//           .from('machine_sessions')
//           .select('user_id')
//           .in('location_id', 
//             supabase
//               .from('locations')
//               .select('id')
//               .eq('franchise_id', currentProfile.franchise_id)
//           )
//       )
//   } else {
//     // Staff and customers can't access user management
//     return []
//   }

//   const { data, error } = await query

//   if (error) {
//     throw new Error(error.message)
//   }

//   return (data as unknown as User[]) || []
// }
// ...existing code...
export async function getUsersForCurrentUser(): Promise<User[]> {
  // Get current user's profile first
  const { data: currentUserData, error: currentUserError } = await supabase.auth.getUser()
  if (currentUserError || !currentUserData.user) {
    throw new Error('Not authenticated')
  }

  const { data: currentProfile, error: profileError } = await supabase
    .from('profiles')
    .select('role, franchise_id')
    .eq('user_id', currentUserData.user.id)
    .single()

  if (profileError) {
    throw new Error('Failed to get user profile')
  }

  // Master admin: all customers
  if (currentProfile.role === 'master_admin') {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'customer')
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data as unknown as User[]) || []
  }

  // Franchisee: find location IDs, then user IDs from sessions, then profiles
  if (currentProfile.role === 'franchisee') {
    if (!currentProfile.franchise_id) {
      return []
    }
    // 1) get locations for franchise
    const { data: locations, error: locErr } = await supabase
      .from('locations_test')
      .select('id')
      .eq('franchise_id', currentProfile.franchise_id)

    if (locErr) throw new Error(locErr.message)
    const locationIds = (locations || []).map((l: { id: string }) => l.id)
    if (locationIds.length === 0) return []

    // 2) get distinct user_ids from sessions at those locations
    // supabase client types don't include `machine_sessions` in generated types
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sessionRes = await (supabase as any).from('machine_sessions').select('user_id').in('location_id', locationIds)

    if (sessionRes.error) throw new Error(sessionRes.error.message)
    const sessionUsers = (sessionRes.data as unknown as Array<{ user_id: string }>) || []
    const userIds: string[] = [...new Set(sessionUsers.map((s) => s.user_id))]
    if (userIds.length === 0) return []

    // 3) get profiles for those user IDs
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'customer')
      .in('user_id', userIds)
      .order('created_at', { ascending: false })

    if (error) throw new Error(error.message)
    return (data as unknown as User[]) || []
  }

  // Other roles: no access
  return []
}
// ...existing code...
export async function getUserById(id: string): Promise<User | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', id)
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as unknown as User
}

export async function createUser(userData: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<User> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await (supabase as any).from('profiles').insert(userData as unknown).select().single()
  const { data, error } = res

  if (error) {
    throw new Error(error.message)
  }

  return data as unknown as User
}

export async function updateUser(id: string, userData: Partial<User>): Promise<User> {
  const { membership_type, ...rest } = userData
  const updateData: Partial<User> & { updated_at: string } = { ...rest, updated_at: new Date().toISOString() }
  
  // Only include membership_type if it's a valid value
  if (membership_type && ['basic', 'premium', 'vip'].includes(membership_type)) {
    updateData.membership_type = membership_type
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const res = await (supabase as any).from('profiles').update(updateData as unknown).eq('user_id', id).select().single()
  const { data, error } = res

  if (error) {
    throw new Error(error.message)
  }

  return data as unknown as User
}

export async function deleteUser(id: string): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('user_id', id)

  if (error) {
    throw new Error(error.message)
  }
}

export interface UserSession {
  id: string
  location_name: string
  franchise_name: string
  chair_type: string
  duration: number
  amount_paid: number
  created_at: string
}

export interface UserLocation {
  location_id: string
  location_name: string
  franchise_name: string
  visit_count: number
  last_visit: string
  total_spent: number
}

export async function getUserSessions(userId: string): Promise<UserSession[]> {
  const res = await fromSessions().select(`
      id,
      duration,
      created_at,
      payments (
        amount
      ),
      chairs (
        chair_type
      ),
      locations (
        name,
        franchises (
          name
        )
      )
    `).eq('user_id', userId).order('created_at', { ascending: false })

  if (res.error) {
    throw new Error(res.error.message)
  }
  const data = res.data as unknown as SupaSession[]

  // Transform the data to match UserSession interface
  type SupaSession = {
    id?: string
    duration?: number
    created_at?: string
    payments?: Array<{ amount?: number }>
    chairs?: { chair_type?: string }
    locations?: { name?: string; franchises?: { name?: string } }
  }

  return (data || []).map((session: SupaSession) => ({
    id: session.id || '',
    location_name: session.locations?.name || 'Unknown Location',
    franchise_name: session.locations?.franchises?.name || 'Unknown Franchise',
    chair_type: session.chairs?.chair_type || 'unknown',
    duration: session.duration || 0,
    amount_paid: session.payments?.[0]?.amount || 0,
    created_at: session.created_at || ''
  }))
}

export async function getUserLocations(userId: string): Promise<UserLocation[]> {
  const res = await fromSessions().select(`
      locations (
        id,
        name,
        franchises (
          name
        )
      ),
      payments (
        amount
      ),
      created_at
    `).eq('user_id', userId)

  if (res.error) {
    throw new Error(res.error.message)
  }
  const data = res.data as unknown as SupaLocationSession[]

  // Group by location and calculate statistics
  const locationStats = new Map<string, UserLocation>()

  type SupaLocationSession = {
    locations?: { id?: string; name?: string; franchises?: { name?: string } }
    payments?: Array<{ amount?: number }>
    created_at?: string
  }

  ;(data || []).forEach((session: SupaLocationSession) => {
    const locationId = session.locations?.id
    const locationName = session.locations?.name || 'Unknown Location'
    const franchiseName = session.locations?.franchises?.name || 'Unknown Franchise'
    const amount = session.payments?.[0]?.amount || 0
    const visitDate = session.created_at || ''

    if (locationId) {
      if (locationStats.has(locationId)) {
        const existing = locationStats.get(locationId)!
        existing.visit_count += 1
        existing.total_spent += amount
        if (visitDate && new Date(visitDate) > new Date(existing.last_visit)) {
          existing.last_visit = visitDate
        }
      } else {
        locationStats.set(locationId, {
          location_id: locationId,
          location_name: locationName,
          franchise_name: franchiseName,
          visit_count: 1,
          last_visit: visitDate,
          total_spent: amount
        })
      }
    }
  })

  return Array.from(locationStats.values())
}

export async function exportAllUsersCSV(): Promise<string> {
  // Get current user's role for filtering
  const { data: currentUserData, error: currentUserError } = await supabase.auth.getUser()
  
  if (currentUserError || !currentUserData.user) {
    throw new Error('Not authenticated')
  }

  const { data: currentProfile, error: profileError } = await supabase
    .from('profiles')
    .select('role, franchise_id')
    .eq('user_id', currentUserData.user.id)
    .single()

  if (profileError) {
    throw new Error('Failed to get user profile')
  }

  // Build query based on role
  let sessionsQuery = fromSessions()
    .select(`
      created_at,
      duration,
      profiles!inner (
        user_id,
        name,
        phone,
        membership_type,
        role
      ),
      locations!inner (
        name,
        franchises!inner (
          name
        )
      ),
      chairs (
        chair_type
      ),
      payments (
        amount
      )
    `)
    .eq('profiles.role', 'customer')
    .order('created_at', { ascending: false })

  // Apply role-based filtering
  if (currentProfile.role === 'franchisee') {
    // Franchisees can only export data from their franchise
    if (!currentProfile.franchise_id) {
      throw new Error('Franchisee profile missing franchise_id')
    }
    sessionsQuery = sessionsQuery.eq('locations.franchise_id', currentProfile.franchise_id)
  } else if (currentProfile.role !== 'master_admin') {
    // Staff and customers cannot export data
    throw new Error('Insufficient permissions to export data')
  }

  const sessionsRes = await sessionsQuery
  if (sessionsRes.error) throw new Error(sessionsRes.error.message)
  const sessions = (sessionsRes.data as unknown as Array<{
    created_at?: string
    duration?: number
    profiles?: { name?: string; phone?: string; membership_type?: string }
    locations?: { name?: string; franchises?: { name?: string } }
    chairs?: { chair_type?: string }
    payments?: Array<{ amount?: number }>
  }>) || []

  // Generate CSV content
  const headers = [
    'Date',
    'Customer Name',
    'Phone',
    'Membership Type',
    'Location',
    'Franchise',
    'Equipment Type',
    'Duration (minutes)',
    'Amount Paid (¥)'
  ]

  const rows = sessions.map((session) => [
    new Date(session.created_at || '').toLocaleDateString(),
    session.profiles?.name || 'Unknown',
    session.profiles?.phone || 'N/A',
    session.profiles?.membership_type || 'basic',
    session.locations?.name || 'Unknown Location',
    session.locations?.franchises?.name || 'Unknown Franchise',
    session.chairs?.chair_type?.replace('_', ' ') || 'Unknown',
    session.duration?.toString() || '0',
    session.payments?.[0]?.amount?.toString() || '0'
  ])

  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n')

  return csvContent
}