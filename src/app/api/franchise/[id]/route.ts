import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { FranchiseDetails, UpdateFranchiseRequest } from '@/lib/franchise-analytics-client'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()

    const { data: franchise, error: franchiseError } = await supabase
      .from('franchises')
      .select(`
        *,
        locations (*)
      `)
      .eq('id', id)
      .single()

    if (franchiseError) {
      console.error('Error fetching franchise:', franchiseError)
      return NextResponse.json({ error: 'Franchise not found' }, { status: 404 })
    }

    const stats = await getFranchiseStats(supabase, id)

    const result: FranchiseDetails = {
      ...franchise,
      status: franchise.status || 'active',
      created_at: franchise.created_at || new Date().toISOString(),
      updated_at: franchise.updated_at || new Date().toISOString(),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      locations: (franchise.locations as any) || [],
      stats
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error in GET /api/franchise/[id]:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()
    const body: UpdateFranchiseRequest = await request.json()

    const updateData: Record<string, unknown> = {}
    
    if (body.name !== undefined) updateData.name = body.name
    if (body.owner_name !== undefined) updateData.owner_name = body.owner_name
    if (body.owner_type !== undefined) updateData.owner_type = body.owner_type
    if (body.business_registration_number !== undefined) updateData.business_registration_number = body.business_registration_number
    if (body.tax_id !== undefined) updateData.tax_id = body.tax_id
    if (body.contact_email !== undefined) updateData.contact_email = body.contact_email
    if (body.contact_phone !== undefined) updateData.contact_phone = body.contact_phone
    if (body.contract_start !== undefined) updateData.contract_start = body.contract_start
    if (body.contract_end !== undefined) updateData.contract_end = body.contract_end
    if (body.commission_type !== undefined) updateData.commission_type = body.commission_type
    if (body.commission_rate !== undefined) updateData.commission_rate = body.commission_rate
    if (body.commission_fixed_amount !== undefined) updateData.commission_fixed_amount = body.commission_fixed_amount
    if (body.status !== undefined) updateData.status = body.status
    if (body.address !== undefined) updateData.address = body.address

    const { data: franchise, error: franchiseError } = await supabase
      .from('franchises')
      .update(updateData)
      .eq('id', id)
      .select(`
        *,
        locations (*)
      `)
      .single()

    if (franchiseError) {
      console.error('Error updating franchise:', franchiseError)
      return NextResponse.json({ error: 'Failed to update franchise' }, { status: 500 })
    }

    const stats = await getFranchiseStats(supabase, id)

    const result: FranchiseDetails = {
      ...franchise,
      status: franchise.status || 'active',
      created_at: franchise.created_at || new Date().toISOString(),
      updated_at: franchise.updated_at || new Date().toISOString(),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      locations: (franchise.locations as any) || [],
      stats
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error in PUT /api/franchise/[id]:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = await createClient()

    const { error } = await supabase
      .from('franchises')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting franchise:', error)
      return NextResponse.json({ error: 'Failed to delete franchise' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error in DELETE /api/franchise/[id]:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getFranchiseStats(supabase: any, franchiseId: string) {
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const [usersResult, revenueResult, sessionsResult, chairsResult] = await Promise.all([
    supabase
      .from('profiles')
      .select('user_id', { count: 'exact' })
      .eq('franchise_id', franchiseId)
      .eq('role', 'customer'),
    
    supabase
      .from('payments')
      .select('amount_cents')
      .eq('franchise_id', franchiseId)
      .eq('status', 'completed'),
    
    supabase
      .from('machine_sessions')
      .select('id', { count: 'exact' })
      .eq('franchise_id', franchiseId),
    
    supabase
      .from('chairs')
      .select('id', { count: 'exact' })
      .in('location_id', 
        supabase
          .from('locations')
          .select('id')
          .eq('franchise_id', franchiseId)
      )
  ])

  const monthlyRevenueResult = await supabase
    .from('payments')
    .select('amount_cents')
    .eq('franchise_id', franchiseId)
    .eq('status', 'completed')
    .gte('created_at', startOfMonth.toISOString())

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const totalRevenue = revenueResult.data?.reduce((sum: number, payment: any) => sum + payment.amount_cents, 0) || 0
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const monthlyRevenue = monthlyRevenueResult.data?.reduce((sum: number, payment: any) => sum + payment.amount_cents, 0) || 0
  
  return {
    totalUsers: usersResult.count || 0,
    totalRevenue: totalRevenue / 100,
    totalSessions: sessionsResult.count || 0,
    chairCount: chairsResult.count || 0,
    monthlyRevenue: monthlyRevenue / 100,
    userGrowth: 0,
    revenueGrowth: 0,
    utilizationRate: 0
  }
}