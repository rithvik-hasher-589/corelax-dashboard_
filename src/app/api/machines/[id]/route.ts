import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = createAdminClient
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('machines_test')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) {
      console.error('GET /api/machines/[id] error', error)
      return NextResponse.json({ error: error.message ?? 'Failed to load machine' }, { status: 500 })
    }
    if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ machine: data }, { status: 200 })
  } catch (err) {
    console.error('Unexpected GET /api/machines/[id]', err)
    return NextResponse.json({ error: 'Unexpected' }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await req.json()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updatePayload: Record<string, any> = {}
    const allowed = ['location_id', 'machine_number', 'machine_type', 'status', 'last_maintenance', 'total_usage_minutes', 'device_id']
    for (const k of allowed) {
      if (body[k] !== undefined) updatePayload[k] = body[k]
    }

    if (Object.keys(updatePayload).length === 0) {
      return NextResponse.json({ error: 'Nothing to update' }, { status: 400 })
    }

    const supabase = createAdminClient
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('machines_test')
      .update(updatePayload)
      .eq('id', id)
      .select('*')
      .single()

    if (error) {
      console.error('PATCH /api/machines/[id] error', error)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((error as any)?.code === '23503' || /foreign key/i.test(error.message || '')) {
        return NextResponse.json({ error: 'Invalid device_id: referenced device not found or invalid' }, { status: 400 })
      }
      return NextResponse.json({ error: error.message ?? 'Failed to update machine' }, { status: 500 })
    }

    return NextResponse.json({ machine: data }, { status: 200 })
  } catch (err) {
    console.error('Unexpected PATCH /api/machines/[id]', err)
    return NextResponse.json({ error: 'Unexpected' }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = createAdminClient
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any)
      .from('machines_test')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('DELETE /api/machines/[id] error', error)
      return NextResponse.json({ error: error.message ?? 'Failed to delete machine' }, { status: 500 })
    }
    return NextResponse.json({ success: true }, { status: 200 })
  } catch (err) {
    console.error('Unexpected DELETE /api/machines/[id]', err)
    return NextResponse.json({ error: 'Unexpected' }, { status: 500 })
  }
}
