// src/app/api/commands/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'

async function isAdmin(req: NextRequest) {
  // Short example: header-based secret. Replace with real session+role check.
  const secret = req.headers.get('x-admin-secret')
  return secret && secret === process.env.ADMIN_DASH_SECRET
}

export async function POST(req: NextRequest) {
  try {
    if (!await isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { service, command, payload } = body ?? {}

    if (!service || !command) {
      return NextResponse.json({ error: 'service and command required' }, { status: 400 })
    }

    if (payload !== undefined && typeof payload !== 'object') {
      return NextResponse.json({ error: 'payload must be JSON object' }, { status: 400 })
    }

    // Basic safety: limit payload size (example)
    const payloadSize = Buffer.byteLength(JSON.stringify(payload ?? {}))
    if (payloadSize > 50_000) return NextResponse.json({ error: 'payload too large' }, { status: 400 })

    // call RPC using admin client
    // Adjust param names if your DB function expects different keys
    // use any to call a custom RPC name not present in generated types
    const { data, error } = await (createAdminClient as unknown as { rpc: (name: string, params: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }> }).rpc('enqueue_command', {
      service_name: service,
      command,
      payload: payload ?? {}
    })

    if (error) {
      console.error('enqueue_command rpc error', error)
      const errorMessage = error && typeof error === 'object' && 'message' in error 
        ? String(error.message) 
        : 'enqueue_error'
      return NextResponse.json({ error: errorMessage }, { status: 500 })
    }

    // Optionally log/audit here (write to audit table)
    return NextResponse.json({ result: data }, { status: 200 })
  } catch (err) {
    console.error('POST /api/commands error', err)
    return NextResponse.json({ error: 'unexpected' }, { status: 500 })
  }
}