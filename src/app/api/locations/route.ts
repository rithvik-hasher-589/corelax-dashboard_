import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'
import { createClient as createServerClient } from '@/lib/supabase/server'
import { createLocationSchema } from '@/lib/validation/location'


// async function getCurrentUserRole(req: NextRequest) {
//   try {
//     const supabase = await createServerClient()

//     const {
//       data: { user },
//       error: userError,
//     } = await supabase.auth.getUser()

//     if (userError) {
//       console.error('getCurrentUserRole: auth error', userError)
//       return { user: null, role: null }
//     }

//     if (!user) {
//       return { user: null, role: null }
//     }

//     // 🔑 read from profiles table
//     const { data: profile, error: profileError } = await supabase
//       .from('profiles')
//       .select('role')
//       .eq('user_id', user.id)
//       .maybeSingle()

//     if (profileError) {
//       console.error('getCurrentUserRole: profile error', profileError)
//       return { user, role: null }
//     }

//     const role = profile?.role ?? null
//     return { user, role }
//   } catch (err) {
//     console.error('getCurrentUserRole: unexpected error', err)
//     return { user: null, role: null }
//   }
// }

async function getCurrentUserRole(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let user: any = null

    // If a bearer token is provided, resolve the user from it
    if (token) {
      try {
        const { data: tokenUser, error: tokenErr } = await createAdminClient.auth.getUser(token)
        if (tokenErr) {
          console.warn('getCurrentUserRole: token auth error', tokenErr)
        } else if (tokenUser?.user) {
          user = tokenUser.user
        }
      } catch (e) {
        console.warn('getCurrentUserRole: token lookup failed', e)
      }
    }

    // If no user from token, try server cookie-based session
    if (!user) {
      try {
        const serverSupabase = await createServerClient()
        const { data: cookieUser, error: cookieErr } = await serverSupabase.auth.getUser()
        if (cookieErr) {
          console.warn('getCurrentUserRole: cookie auth error', cookieErr)
        } else if (cookieUser?.user) {
          user = cookieUser.user
        }
      } catch (e) {
        console.warn('getCurrentUserRole: server client lookup failed', e)
      }
    }

    if (!user) {
      return { user: null, role: null, franchiseId: null }
    }

    // read role and franchise_id from profiles using admin client
    try {
      const { data: profile, error: profileError } = await createAdminClient
        .from('profiles')
        .select('role, franchise_id')
        .eq('user_id', user.id)
        .maybeSingle()

      if (profileError) {
        console.warn('getCurrentUserRole: profile lookup error', profileError)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return { user, role: (user.user_metadata as any)?.role ?? null, franchiseId: null }
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return { user, role: profile?.role ?? (user.user_metadata as any)?.role ?? null, franchiseId: profile?.franchise_id ?? null }
    } catch (e) {
      console.warn('getCurrentUserRole: profile lookup thrown', e)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return { user, role: (user.user_metadata as any)?.role ?? null, franchiseId: null }
    }
  } catch (err) {
    console.error('getCurrentUserRole: unexpected error', err)
    return { user: null, role: null, franchiseId: null }
  }
}
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = createLocationSchema.parse(body)

    // Auth & RBAC: ensure user is admin/franchise owner
    const { role, franchiseId } = await getCurrentUserRole(req)
    console.log('User role in POST /api/locations:', role, 'franchiseId:', franchiseId)
    // RBAC: uncomment and adapt if you want to enforce role checks
    // if (!role || !['master_admin', 'franchisee', 'staff'].includes(role)) {
    //   return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    // }

    const supabase = createAdminClient

    const insertPayload: Record<string, unknown> = {
      name: parsed.name,
      address: parsed.address ?? null,
      capacity: parsed.capacity ?? null,
      timezone: parsed.timezone ?? null,
      franchise_id: parsed.franchiseId ?? null,
      operating_hours: parsed.operatingHours ?? null,
      pricing: {
    membership: {},
    sessions: {
      rate_per_minute_cents: 100,
      minimum_charge_cents: 100
    },
    addons: []
  }
    }

    // Role-aware franchise resolution
    // Client may send parsed.franchiseId. If not:
    // - For non-master_admin (franchisee/staff) try to infer from profile (franchiseId)
    // - For master_admin, require franchiseId in the request (they must pick a franchise)

    let finalFranchiseId: string | null = parsed.franchiseId ?? null

    if (!finalFranchiseId) {
      if (role === 'master_admin') {
        return NextResponse.json({ error: 'franchise_id is required for master_admin (please select a franchise)' }, { status: 400 })
      }

      // non-master_admin: try to use franchiseId from profile (franchiseId variable returned earlier)
      if (franchiseId) {
        finalFranchiseId = franchiseId
      }
    }

    // runtime guard: ensure required DB fields are present for non-master_admin
    if (!finalFranchiseId) {
      return NextResponse.json({ error: 'franchise_id is required' }, { status: 400 })
    }

    insertPayload.franchise_id = finalFranchiseId

    // Cast to any to avoid strict Postgrest typing overload issues in TS
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('locations_test')
      .insert(insertPayload)
      .select('*')
      .single()

    if (error) {
      console.error('Error creating location:', error)
      return NextResponse.json({ error: error.message || 'Create failed' }, { status: 500 })
    }

    return NextResponse.json({ location: data }, { status: 201 })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    if (err?.issues) {
      return NextResponse.json({ error: err.issues }, { status: 400 })
    }
    console.error('Unexpected error in POST /api/locations:', err)
    return NextResponse.json({ error: 'Unexpected' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const supabase = createAdminClient
    const url = new URL(req.url)
    const franchiseId = url.searchParams.get('franchiseId')
    // onlyActive/is_active not present in current DB schema
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let q: any = supabase.from('locations_test').select('*')
    if (franchiseId) q = q.eq('franchise_id', franchiseId)

    const { data, error } = await q.order('created_at', { ascending: false })
    if (error) return NextResponse.json({ error: error.message || 'Fetch failed' }, { status: 500 })

    return NextResponse.json({ locations: data })
  } catch (err) {
    console.error('Unexpected error in GET /api/locations:', err)
    return NextResponse.json({ error: 'Unexpected' }, { status: 500 })
  }
}
