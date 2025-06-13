import { supabase } from './supabase'
import { Payment } from '@/types'

export async function getPayments(): Promise<Payment[]> {
  const { data, error } = await supabase
    .from('payments')
    .select(`
      *,
      profiles!inner(name, phone)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data || []
}

export async function updatePaymentStatus(
  stripePaymentIntentId: string,
  status: string
): Promise<void> {
  const { error } = await supabase
    .from('payments')
    .update({ status })
    .eq('stripe_payment_intent_id', stripePaymentIntentId)

  if (error) {
    throw new Error(error.message)
  }
}

// These functions should be moved to API routes for security
// Keeping stubs here for now to prevent component errors

export async function createPaymentIntent(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  ..._args: [number, string, string, number?]
) {
  // This should be an API call to /api/payments/create
  throw new Error('Payment creation should be done through API routes')
}

export async function refundPayment(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  ..._args: [string]
): Promise<void> {
  // This should be an API call to /api/payments/refund
  throw new Error('Payment refund should be done through API routes')
}