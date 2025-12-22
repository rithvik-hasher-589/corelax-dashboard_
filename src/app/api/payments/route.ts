// app/api/payments/route.ts
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Server-side supabase client (service key – do NOT expose to client)
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey)

type DBPaymentRow = {
  id: string
  user_id: string
  franchise_id: string | null
  location_id: string | null
  amount: number
  currency: string
  status: string | null
  stripe_payment_intent_id: string | null
  stripe_customer_id: string | null // JSON string
  payment_category: string | null
  commission: number | null
  created_at: string | null
  updated_at: string | null
  addon_product_id: string | null
  location_pricing_id: string | null
  metadata: string | null // JSON string
}

type PaymentForUI = DBPaymentRow & {
  session_type: string
  session_duration: number | null
  users: {
    name: string
    email: string | null
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function safeParseJson<T = any>(value: string | null): T | null {
  if (!value) return null
  try {
    return JSON.parse(value) as T
  } catch {
    return null
  }
}

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error loading payments:', error)
      return NextResponse.json(
        { error: 'Failed to load payments' },
        { status: 500 }
      )
    }

    const payments: PaymentForUI[] =
      (data as DBPaymentRow[]).map((row) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const stripeCustomer = safeParseJson<any>(row.stripe_customer_id)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const meta = safeParseJson<any>(row.metadata)

        const name =
          stripeCustomer?.name ??
          stripeCustomer?.metadata?.name ??
          'Unknown User'
        const email =
          stripeCustomer?.email ??
          stripeCustomer?.metadata?.email ??
          null

        const sessionType =
          meta?.product_type ??
          row.payment_category ??
          'one_time'

        const sessionDuration = meta?.session_minutes
          ? Number(meta.session_minutes)
          : null

        return {
          ...row,
          session_type: sessionType,
          session_duration: sessionDuration,
          users: {
            name,
            email,
          },
        }
      }) ?? []

    return NextResponse.json({ payments })
  } catch (err) {
    console.error('Unexpected error in GET /api/payments:', err)
    return NextResponse.json(
      { error: 'Unexpected server error' },
      { status: 500 }
    )
  }
}
