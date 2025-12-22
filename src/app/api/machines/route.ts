import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'


export async function GET() {
  try {
    const supabase = createAdminClient
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('machines_test')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('GET /api/machines error', error)
      return NextResponse.json({ error: error.message ?? 'Failed to load machines' }, { status: 500 })
    }
    return NextResponse.json({ machines: data ?? [] }, { status: 200 })
  } catch (err) {
    console.error('Unexpected GET /api/machines', err)
    return NextResponse.json({ error: 'Unexpected' }, { status: 500 })
  }
}


export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    // device_id is optional at creation time; validate required core fields
    const required = ['location_id', 'machine_number', 'machine_type', 'status']
    for (const k of required) {
      if (!body[k] && body[k] !== 0) {
        return NextResponse.json({ error: `${k} is required` }, { status: 400 })
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const insertPayload: Record<string, any> = {
      location_id: body.location_id,
      machine_number: body.machine_number,
      machine_type: body.machine_type,
      status: body.status,
      last_maintenance: body.last_maintenance ?? null,
      total_usage_minutes: body.total_usage_minutes ?? 0,
    }
    if (body.device_id) insertPayload.device_id = body.device_id

    const supabase = createAdminClient
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any)
      .from('machines_test')
      .insert(insertPayload)
      .select('*')
      .single()

    if (error) {
      console.error('POST /api/machines error', error)
      // Postgres foreign key violation code is 23503
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((error as any)?.code === '23503' || /foreign key/i.test(error.message || '')) {
        return NextResponse.json({ error: 'Invalid device_id: referenced device not found or invalid' }, { status: 400 })
      }
      return NextResponse.json({ error: error.message ?? 'Failed to create machine' }, { status: 500 })
    }

    return NextResponse.json({ machine: data }, { status: 201 })
  } catch (err) {
    console.error('Unexpected POST /api/machines', err)
    return NextResponse.json({ error: 'Unexpected' }, { status: 500 })
  }
}
