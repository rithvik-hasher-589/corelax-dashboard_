// import { supabase } from './supabase'
// import { Payment } from '@/types'

// export async function getPayments(): Promise<Payment[]> {
//   const { data, error } = await supabase
//     .from('payments')
//     .select(`
//       *,
//       profiles!inner(name, phone)
//     `)
//     .order('created_at', { ascending: false })

//   if (error) {
//     throw new Error(error.message)
//   }

//   return data || []
// }

// export async function updatePaymentStatus(
//   stripePaymentIntentId: string,
//   status: string
// ): Promise<void> {
//   const { error } = await supabase
//     .from('payments')
//     .update({ status })
//     .eq('stripe_payment_intent_id', stripePaymentIntentId)

//   if (error) {
//     throw new Error(error.message)
//   }
// }

// // These functions should be moved to API routes for security
// // Keeping stubs here for now to prevent component errors

// export async function createPaymentIntent(
//   // eslint-disable-next-line @typescript-eslint/no-unused-vars
//   ..._args: [number, string, string, number?]
// ) {
//   // This should be an API call to /api/payments/create
//   throw new Error('Payment creation should be done through API routes')
// }

// export async function refundPayment(
//   // eslint-disable-next-line @typescript-eslint/no-unused-vars
//   ..._args: [string]
// ): Promise<void> {
//   // This should be an API call to /api/payments/refund
//   throw new Error('Payment refund should be done through API routes')
// }
// lib/payments.ts
import { Payment } from '@/types'

interface PaymentWithUser extends Payment {
  users: { name: string; email: string | null }
}

export async function getPayments(): Promise<PaymentWithUser[]> {
  const res = await fetch('/api/payments', {
    method: 'GET',
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Failed to fetch payments: ${body}`)
  }

  const { payments } = await res.json()
  return payments as PaymentWithUser[]
}

export async function updatePaymentStatus(
  stripePaymentIntentId: string,
  status: string
): Promise<void> {
  // optional: if you still need this somewhere, route it via a dedicated API endpoint
  const res = await fetch('/api/payments/update-status', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stripePaymentIntentId, status }),
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Failed to update payment: ${body}`)
  }
}

export async function createPaymentIntent(
  ..._args: [number, string, string, number?]
) {
  const res = await fetch('/api/payments/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(_args),
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Failed to create payment intent: ${body}`)
  }

  return res.json()
}

export async function refundPayment(paymentId: string): Promise<void> {
  const res = await fetch('/api/payments/refund', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paymentId }),
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Failed to refund payment: ${body}`)
  }
}
