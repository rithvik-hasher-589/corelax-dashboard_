import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'
import { createLocationSchema } from '@/lib/validation/location'

const supabase = createAdminClient

// UPDATE (partial)
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    const body = await req.json()

    // allow partial updates
    const parsed = createLocationSchema.partial().parse(body)

    const updatePayload: Record<string, unknown> = {}

    if (parsed.name !== undefined) updatePayload.name = parsed.name
    if (parsed.address !== undefined) updatePayload.address = parsed.address ?? null
    if (parsed.capacity !== undefined) updatePayload.capacity = parsed.capacity ?? null
    if (parsed.timezone !== undefined) updatePayload.timezone = parsed.timezone ?? null
    if (parsed.maxVisitMinutes !== undefined)
      updatePayload.max_visit_minutes = parsed.maxVisitMinutes ?? null
    if (parsed.operatingHours !== undefined)
      updatePayload.operating_hours = parsed.operatingHours ?? null
    if (parsed.isActive !== undefined) updatePayload.is_active = parsed.isActive
    if (parsed.isDev !== undefined) updatePayload.is_dev = parsed.isDev
    if (parsed.franchiseId !== undefined)
      updatePayload.franchise_id = parsed.franchiseId ?? null

    // NOTE: we're not touching pricing on update for now – keeps life simple

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('locations_test')
      .update(updatePayload)
      .eq('id', id)
      .select('*')
      .single()

    if (error) {
      console.error('PATCH /api/locations/:id error:', error)
      return NextResponse.json(
        { error: error.message || 'Update failed' },
        { status: 500 }
      )
    }

    return NextResponse.json({ location: data })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    console.error('Unexpected error in PATCH /api/locations/:id', err)
    if (err?.issues) {
      return NextResponse.json({ error: err.issues }, { status: 400 })
    }
    return NextResponse.json({ error: 'Unexpected' }, { status: 500 })
  }
}

// DELETE
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('locations_test')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('DELETE /api/locations/:id error:', error)
      return NextResponse.json(
        { error: error.message || 'Delete failed' },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Unexpected error in DELETE /api/locations/:id', err)
    return NextResponse.json({ error: 'Unexpected' }, { status: 500 })
  }
}
