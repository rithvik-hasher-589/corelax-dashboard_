jest.mock('next/server', () => ({
  NextResponse: {
    json: (body: any, init?: any) => ({ body, status: init?.status ?? 200 }),
  },
  NextRequest: class {},
}))

// Mutable mock object for createAdminClient so tests can reshape .from per-test
const createAdminClientMockObj: any = { from: jest.fn() }
jest.mock('@/lib/supabaseAdmin', () => ({ createAdminClient: createAdminClientMockObj }))

// Mock server client used to attempt cookie-based session resolution in getCurrentUserRole
const createServerClientMock = jest.fn(async () => ({ auth: { getUser: async () => ({ data: { user: null }, error: null }) } }))
jest.mock('@/lib/supabase/server', () => ({ createClient: createServerClientMock }))

import { GET as getLocations, POST as postLocation } from '@/app/api/locations/route'
import { PATCH as patchLocation, DELETE as deleteLocation } from '@/app/api/locations/[id]/route'

describe('Locations API (unit)', () => {
  beforeEach(() => {
    createAdminClientMockObj.from.mockReset()
    createServerClientMock.mockClear()
  })

  test('GET /api/locations - returns list (200)', async () => {
    const fake = [{ id: 'loc-1', name: 'Store A' }]
    createAdminClientMockObj.from.mockImplementation(() => ({
      select: () => ({ order: async () => ({ data: fake, error: null }), eq: () => ({ order: async () => ({ data: fake, error: null }) }) }),
    }))

    const req: any = { url: 'http://localhost/api/locations' }
    const res: any = await getLocations(req)
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body.locations)).toBe(true)
    expect(res.body.locations).toEqual(fake)
  })

  test('GET /api/locations - supabase error (500)', async () => {
    createAdminClientMockObj.from.mockImplementation(() => ({
      select: () => ({ order: async () => ({ data: null, error: { message: 'boom' } }), eq: () => ({ order: async () => ({ data: null, error: { message: 'boom' } }) }) }),
    }))

    const req: any = { url: 'http://localhost/api/locations' }
    const res: any = await getLocations(req)
    expect(res.status).toBe(500)
    expect(res.body.error).toMatch(/boom/)
  })

  test('GET /api/locations?franchiseId= - filters by franchiseId', async () => {
    const fake = [{ id: 'loc-2', name: 'Franchise Store' }]
    createAdminClientMockObj.from.mockImplementation(() => ({
      select: () => ({ eq: () => ({ order: async () => ({ data: fake, error: null }) }), order: async () => ({ data: fake, error: null }) }),
    }))

    const req: any = { url: 'http://localhost/api/locations?franchiseId=fr1' }
    const res: any = await getLocations(req)
    expect(res.status).toBe(200)
    expect(res.body.locations).toEqual(fake)
  })

  test('POST /api/locations - validation fails (400)', async () => {
    // createAdminClient should not be invoked on validation failure
    createAdminClientMockObj.from.mockImplementation(() => { throw new Error('should not be called') })

    const req: any = { json: async () => ({ franchiseId: '123e4567-e89b-12d3-a456-426614174000' }) }
    const res: any = await postLocation(req as any)
    expect(res.status).toBe(400)
    expect(res.body.error).toBeDefined()
  })

  test('POST /api/locations - success (201)', async () => {
    const payload = {
      name: 'New Store',
      address: '123 Main St',
      capacity: 20,
      timezone: 'UTC',
      maxVisitMinutes: 120,
      franchiseId: '123e4567-e89b-12d3-a456-426614174000',
      operatingHours: { monday: { open: '09:00', close: '17:00' } },
    }
    const created = { id: 'created-loc', name: payload.name }

    createAdminClientMockObj.from.mockImplementation(() => ({
      insert: () => ({ select: () => ({ single: async () => ({ data: created, error: null }) }) }),
    }))

    const req: any = { json: async () => payload }
    const res: any = await postLocation(req as any)
    // debug print to see validation errors if any
    // debug complete - validation now uses a proper UUID
    expect(res.status).toBe(201)
    expect(res.body.location).toEqual(created)
  })

  test('PATCH /api/locations/:id - success (200)', async () => {
    const id = 'loc-upd'
    const updated = { id, name: 'Updated Name' }
    createAdminClientMockObj.from.mockImplementation(() => ({
      update: () => ({ eq: () => ({ select: () => ({ single: async () => ({ data: updated, error: null }) }) }) }),
    }))

    const req: any = { json: async () => ({ name: 'Updated Name' }) }
    const res: any = await patchLocation(req as any, { params: { id } } as any)
    expect(res.status).toBe(200)
    expect(res.body.location).toEqual(updated)
  })

  test('PATCH /api/locations/:id - supabase error (500)', async () => {
    const id = 'loc-upd-err'
    createAdminClientMockObj.from.mockImplementation(() => ({
      update: () => ({ eq: () => ({ select: () => ({ single: async () => ({ data: null, error: { message: 'update failed' } }) }) }) }),
    }))

    const req: any = { json: async () => ({ name: 'Valid Name' }) }
    const res: any = await patchLocation(req as any, { params: { id } } as any)
    expect(res.status).toBe(500)
    expect(res.body.error).toMatch(/update failed/)
  })

  test('DELETE /api/locations/:id - success (200)', async () => {
    const id = 'loc-del'
    createAdminClientMockObj.from.mockImplementation(() => ({
      delete: () => ({ eq: async () => ({ data: null, error: null }) }),
    }))

    const req: any = {}
    const res: any = await deleteLocation(req as any, { params: { id } } as any)
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  test('DELETE /api/locations/:id - supabase error (500)', async () => {
    const id = 'loc-del-err'
    createAdminClientMockObj.from.mockImplementation(() => ({
      delete: () => ({ eq: async () => ({ data: null, error: { message: 'cannot delete' } }) }),
    }))

    const req: any = {}
    const res: any = await deleteLocation(req as any, { params: { id } } as any)
    expect(res.status).toBe(500)
    expect(res.body.error).toMatch(/cannot delete/)
  })
})
