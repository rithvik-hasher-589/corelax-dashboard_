
jest.mock('next/server', () => ({
  NextResponse: {
    json: (body: any, init?: any) => ({ body, status: init?.status ?? 200 }),
  },
  NextRequest: class {},
}))

// Mutable mock object for createAdminClient so tests can reshape .from per-test
const createAdminClientMockObj: any = { from: jest.fn() }
jest.mock('@/lib/supabaseAdmin', () => ({ createAdminClient: createAdminClientMockObj }))

import { GET as getMachines, POST as postMachine } from '@/app/api/machines/route'
import { GET as getMachineById, PATCH as patchMachine, DELETE as deleteMachine } from '@/app/api/machines/[id]/route'

describe('Machines API (unit)', () => {
  beforeEach(() => {
    // reset mock between tests
    createAdminClientMockObj.from.mockReset()
  })

  test('GET /api/machines - returns machines list (200)', async () => {
    const fakeData = [{ id: 'c0f59575-2721-47df-8830-56cabc09ca3e', device_id: 'esp-chair-01' }]
    // mock shape: (supabase as any).from(...).select(...).order(...) -> { data, error }
    createAdminClientMockObj.from.mockImplementation(() => ({
      select: () => ({ order: async () => ({ data: fakeData, error: null }) }),
    }))

    const res: any = await getMachines()
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body.machines)).toBe(true)
    expect(res.body.machines).toEqual(fakeData)
  })

  test('GET /api/machines - handles supabase error (500)', async () => {
    createAdminClientMockObj.from.mockImplementation(() => ({
      select: () => ({ order: async () => ({ data: null, error: { message: 'boom' } }) }),
    }))

    const res: any = await getMachines()
    expect(res.status).toBe(500)
    expect(res.body.error).toMatch(/boom/)
  })

  test('GET /api/machines/[id] - returns machine when found (200)', async () => {
    const id = 'found-id'
    const fakeMachine = { id, device_id: 'esp-found' }
    // match chain: from(...).select(...).eq(...).maybeSingle()
    createAdminClientMockObj.from.mockImplementation(() => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: fakeMachine, error: null }) }) }),
    }))

    const res: any = await getMachineById({} as any, { params: { id } } as any)
    expect(res.status).toBe(200)
    expect(res.body.machine).toEqual(fakeMachine)
  })

  test('GET /api/machines/[id] - not found (404)', async () => {
    const id = 'not-found'
    createAdminClientMockObj.from.mockImplementation(() => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
    }))

    const res: any = await getMachineById({} as any, { params: { id } } as any)
    expect(res.status).toBe(404)
    expect(res.body.error).toMatch(/Not found/)
  })

  test('GET /api/machines/[id] - supabase error (500)', async () => {
    const id = 'err-id'
    createAdminClientMockObj.from.mockImplementation(() => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: { message: 'db error' } }) }) }),
    }))

    const res: any = await getMachineById({} as any, { params: { id } } as any)
    expect(res.status).toBe(500)
    expect(res.body.error).toMatch(/db error/)
  })

  test('POST /api/machines - validates required fields (400)', async () => {
    // If validation fails, createAdminClient should not be called - make it throw if called
    createAdminClientMockObj.from.mockImplementation(() => { throw new Error('should not be called') })

    const req: any = { json: async () => ({ machine_type: 'x' }) }
    const res: any = await postMachine(req)
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/location_id is required/)
  })

  test('POST /api/machines - foreign key error for device_id (400)', async () => {
    const body = { location_id: 'loc', machine_number: 1, machine_type: 'type', status: 'available', device_id: 'bad-device' }

    createAdminClientMockObj.from.mockImplementation(() => ({
      insert: () => ({ select: () => ({ single: async () => ({ data: null, error: { code: '23503', message: 'foreign key violation' } }) }) }),
    }))

    const req: any = { json: async () => body }
    const res: any = await postMachine(req)
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/Invalid device_id/)
  })

  test('POST /api/machines - success (201)', async () => {
    const body = { location_id: 'loc', machine_number: 2, machine_type: 'type', status: 'available' }
    const created = { id: 'new-id', ...body }

    createAdminClientMockObj.from.mockImplementation(() => ({
      insert: () => ({ select: () => ({ single: async () => ({ data: created, error: null }) }) }),
    }))

    const req: any = { json: async () => body }
    const res: any = await postMachine(req)
    expect(res.status).toBe(201)
    expect(res.body.machine).toEqual(created)
  })

  test('PATCH /api/machines/:id - nothing to update (400)', async () => {
    const id = 'abc'
    const req: any = { json: async () => ({}) }
    const res: any = await patchMachine(req, { params: { id } } as any)
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/Nothing to update/)
  })

  test('PATCH /api/machines/:id - foreign key error on update (400)', async () => {
    const id = 'abc'
    createAdminClientMockObj.from.mockImplementation(() => ({
      update: () => ({ eq: () => ({ select: () => ({ single: async () => ({ data: null, error: { code: '23503', message: 'fk' } }) }) }) }),
    }))

    const req: any = { json: async () => ({ device_id: 'bad' }) }
    const res: any = await patchMachine(req, { params: { id } } as any)
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/Invalid device_id/)
  })

  test('PATCH /api/machines/:id - success (200)', async () => {
    const id = 'upd-id'
    const updated = { id, device_id: 'esp-updated', status: 'occupied' }

    createAdminClientMockObj.from.mockImplementation(() => ({
      update: () => ({ eq: () => ({ select: () => ({ single: async () => ({ data: updated, error: null }) }) }) }),
    }))

    const req: any = { json: async () => ({ device_id: 'esp-updated', status: 'occupied' }) }
    const res: any = await patchMachine(req, { params: { id } } as any)
    expect(res.status).toBe(200)
    expect(res.body.machine).toEqual(updated)
  })

  test('DELETE /api/machines/:id - success (200)', async () => {
    const id = 'del-id'
    createAdminClientMockObj.from.mockImplementation(() => ({
      delete: () => ({ eq: async () => ({ data: null, error: null }) }),
    }))

    const req: any = {}
    const res: any = await deleteMachine(req, { params: { id } } as any)
    expect(res.status).toBe(200)
    expect(res.body.success).toBe(true)
  })

  test('DELETE /api/machines/:id - supabase error (500)', async () => {
    const id = 'del-err'
    createAdminClientMockObj.from.mockImplementation(() => ({
      delete: () => ({ eq: async () => ({ data: null, error: { message: 'cannot delete' } }) }),
    }))

    const req: any = {}
    const res: any = await deleteMachine(req, { params: { id } } as any)
    expect(res.status).toBe(500)
    expect(res.body.error).toMatch(/cannot delete/)
  })
})
