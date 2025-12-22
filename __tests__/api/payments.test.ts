jest.mock('next/server', () => ({
  NextResponse: {
    json: (body: any, init?: any) => ({ body, status: init?.status ?? 200 }),
  },
  NextRequest: class {},
}))

// Mutable mock object for createClient so tests can reshape .from per-test
const createClientMockObj: any = { from: jest.fn() }
jest.mock('@supabase/supabase-js', () => ({ createClient: () => createClientMockObj }))

import { GET as getPayments } from '@/app/api/payments/route'

describe('Payments API (unit)', () => {
  beforeEach(() => {
    createClientMockObj.from.mockReset()
  })

  test('GET /api/payments - returns parsed payments (200)', async () => {
    const fakeRow = {
      id: 'pay-1',
      user_id: 'user-1',
      franchise_id: null,
      location_id: null,
      amount: 1200,
      currency: 'USD',
      status: 'succeeded',
      stripe_payment_intent_id: 'pi_123',
      stripe_customer_id: JSON.stringify({ name: 'Alice', email: 'alice@example.com' }),
      payment_category: 'membership',
      commission: null,
      created_at: '2025-01-01T00:00:00Z',
      updated_at: null,
      addon_product_id: null,
      location_pricing_id: null,
      metadata: JSON.stringify({ product_type: 'membership', session_minutes: 45 }),
    }

    createClientMockObj.from.mockImplementation(() => ({
      select: () => ({ order: async () => ({ data: [fakeRow], error: null }) }),
    }))

    const res: any = await getPayments()
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body.payments)).toBe(true)
    const p = res.body.payments[0]
    expect(p.id).toBe('pay-1')
    expect(p.users.name).toBe('Alice')
    expect(p.users.email).toBe('alice@example.com')
    expect(p.session_type).toBe('membership')
    expect(p.session_duration).toBe(45)
  })

  test('GET /api/payments - gracefully handles invalid JSON and missing fields', async () => {
    const fakeRow = {
      id: 'pay-2',
      user_id: 'user-2',
      franchise_id: null,
      location_id: null,
      amount: 500,
      currency: 'USD',
      status: null,
      stripe_payment_intent_id: null,
      stripe_customer_id: 'not a json',
      payment_category: null,
      commission: null,
      created_at: '2025-01-02T00:00:00Z',
      updated_at: null,
      addon_product_id: null,
      location_pricing_id: null,
      metadata: null,
    }

    createClientMockObj.from.mockImplementation(() => ({
      select: () => ({ order: async () => ({ data: [fakeRow], error: null }) }),
    }))

    const res: any = await getPayments()
    expect(res.status).toBe(200)
    const p = res.body.payments[0]
    expect(p.users.name).toBe('Unknown User')
    expect(p.users.email).toBeNull()
    expect(p.session_type).toBe('one_time')
    expect(p.session_duration).toBeNull()
  })

  test('GET /api/payments - supabase error (500)', async () => {
    createClientMockObj.from.mockImplementation(() => ({
      select: () => ({ order: async () => ({ data: null, error: { message: 'boom' } }) }),
    }))

    const res: any = await getPayments()
    expect(res.status).toBe(500)
    expect(res.body.error).toMatch(/Failed to load payments/) 
  })
})
