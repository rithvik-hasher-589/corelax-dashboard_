jest.mock('next/server', () => ({
  NextResponse: {
    json: (body: any, init?: any) => ({ body, status: init?.status ?? 200 }),
  },
  NextRequest: class {},
}))

// Mutable mock object for createAdminClient so tests can reshape .from per-test
const createAdminClientMockObj: any = { from: jest.fn(), auth: { admin: { getUserById: jest.fn() } } }
jest.mock('@/lib/supabaseAdmin', () => ({ createAdminClient: createAdminClientMockObj }))

import { GET as getSessions, PATCH as patchSession } from '@/app/api/sessions/route'

describe('Sessions API (unit)', () => {
  beforeEach(() => {
    createAdminClientMockObj.from.mockReset()
    createAdminClientMockObj.auth.admin.getUserById.mockReset()
  })

  test('GET /api/sessions - returns sessions with machines and profiles (200)', async () => {
    const userId = '11111111-1111-1111-1111-111111111111'
    const machineId = 'mach-1'
    const sessionRow = {
      id: 'sess-1',
      user_id: userId,
      machine_id: machineId,
      duration_minutes: null,
      start_time: '2025-01-01T10:00:00Z',
      end_time: null,
      status: 'active',
      visit_id: null,
    }

    const machineRow = {
      id: machineId,
      machine_number: 5,
      machine_type: 'massage_chair',
      chair_number: 5,
      chair_type: 'massage_chair',
    }

    const profileRow = { user_id: userId, name: 'Bob', phone: '123' }

    createAdminClientMockObj.from.mockImplementation((table: string) => {
      if (table === 'machine_sessions') {
        return {
          select: () => ({
            order: (_col: any, _opts?: any) => ({
              limit: async (_n?: number) => ({ data: [sessionRow], error: null }),
              eq: (_col2: any, _val: any) => Promise.resolve({ data: [sessionRow], error: null }),
            }),
            eq: (_col2: any, _val: any) => Promise.resolve({ data: [sessionRow], error: null }),
          }),
        }
      }
      if (table === 'machines') {
        return { select: () => ({ in: async () => ({ data: [machineRow], error: null }) }) }
      }
      if (table === 'profiles') {
        return { select: async () => ({ data: [profileRow], error: null }) }
      }
      return { select: () => ({ order: async () => ({ data: [], error: null }) }) }
    })

    createAdminClientMockObj.auth.admin.getUserById.mockImplementation(async (id: string) => ({ data: { user: { email: 'bob@example.com' } }, error: null }))

    const req: any = { url: 'http://localhost/api/sessions' }
    const res: any = await getSessions(req as any)
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body.sessions)).toBe(true)
    const s = res.body.sessions[0]
    expect(s.id).toBe('sess-1')
    expect(s.profiles.name).toBe('Bob')
    expect(s.profiles.email).toBe('bob@example.com')
    expect(s.machines.chair_number).toBe(5)
  })

  test('GET /api/sessions - supabase error returns 500', async () => {
    createAdminClientMockObj.from.mockImplementation(() => ({ select: () => ({ order: (_c?: any) => ({ limit: async () => ({ data: null, error: { message: 'boom', code: 'E' } }) }) }) }))
    const req: any = { url: 'http://localhost/api/sessions' }
    const res: any = await getSessions(req as any)
    expect(res.status).toBe(500)
    expect(res.body.error).toMatch(/Failed to load sessions/)
  })

  test('PATCH /api/sessions - end session success (200)', async () => {
    const sessionId = 'sess-end-1'
    const startTime = new Date(Date.now() - 5 * 60 * 1000).toISOString() // 5 minutes ago
    const existing = { id: sessionId, start_time: startTime, end_time: null, status: 'active', user_id: 'u1', machine_id: 'm1' }

    // updated should reflect completed status and some duration_minutes
    const updated = { ...existing, end_time: new Date().toISOString(), duration_minutes: 5, status: 'completed' }

    createAdminClientMockObj.from.mockImplementation((table: string) => {
      if (table === 'machine_sessions') {
        return {
          select: () => ({ eq: (_col: any, _val: any) => ({ single: async () => ({ data: existing, error: null }) }) }),
          update: (_payload: any) => ({ eq: (_col: any, _val: any) => ({ select: () => ({ single: async () => ({ data: updated, error: null }) }) }) }),
        }
      }
      return { select: () => ({ order: async () => ({ data: [], error: null }) }) }
    })

    const req: any = { json: async () => ({ sessionId }) }
    const res: any = await patchSession(req as any)
    expect(res.status).toBe(200)
    expect(res.body.session.id).toBe(sessionId)
    expect(res.body.session.status).toBe('completed')
    expect(typeof res.body.session.duration_minutes).toBe('number')
  })

  test('PATCH /api/sessions - session not found (404)', async () => {
    createAdminClientMockObj.from.mockImplementation(() => ({ select: () => ({ eq: () => ({ single: async () => ({ data: null, error: { message: 'not found' } }) }) }) }))
    const req: any = { json: async () => ({ sessionId: 'missing' }) }
    const res: any = await patchSession(req as any)
    expect(res.status).toBe(404)
    expect(res.body.error).toMatch(/Session not found/)
  })

})
