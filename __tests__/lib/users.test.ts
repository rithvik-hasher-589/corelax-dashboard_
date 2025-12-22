// Mock the client used by src/lib/users.ts
const supabaseMock: any = {
  from: jest.fn(),
  auth: { getUser: jest.fn() },
}

jest.mock('@/lib/supabase', () => ({ supabase: supabaseMock }))

import {
  getUsers,
  getUsersForCurrentUser,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from '@/lib/users'

describe('users lib', () => {
  beforeEach(() => {
    supabaseMock.from.mockReset()
    supabaseMock.auth.getUser.mockReset()
  })

  test('getUsers returns list on success', async () => {
    const fake = [{ user_id: 'u1', name: 'A' }]
    supabaseMock.from.mockImplementation(() => ({ select: () => ({ order: async () => ({ data: fake, error: null }) }) }))

    const res = await getUsers()
    expect(res).toEqual(fake)
  })

  test('getUsers throws on supabase error', async () => {
    supabaseMock.from.mockImplementation(() => ({ select: () => ({ order: async () => ({ data: null, error: { message: 'boom' } }) }) }))
    await expect(getUsers()).rejects.toThrow(/boom/)
  })

  test('getUsersForCurrentUser - master_admin returns customers', async () => {
    const currentUser = { user: { id: 'admin-1' } }
    supabaseMock.auth.getUser.mockResolvedValue({ data: currentUser, error: null })

    // profile lookup returns master_admin — implement eq to return single() for user_id, order() for role
    supabaseMock.from.mockImplementation((table: string) => {
      if (table === 'profiles') {
        return {
          select: (_cols?: any) => ({
            eq: (col: string, val: any) => {
              if (col === 'user_id') {
                return { single: async () => ({ data: { role: 'master_admin', franchise_id: null }, error: null }) }
              }
              if (col === 'role') {
                return { order: async () => ({ data: [{ user_id: 'c1', name: 'Cust' }], error: null }) }
              }
              return { order: async () => ({ data: [], error: null }) }
            },
            order: async () => ({ data: [{ user_id: 'c1', name: 'Cust' }], error: null }),
            in: (_c: any, _vals: any) => ({ order: async () => ({ data: [], error: null }) }),
            single: async () => ({ data: null, error: null }),
          }),
        }
      }
      // fallback
      return { select: () => ({ order: async () => ({ data: [], error: null }) }) }
    })

    const res = await getUsersForCurrentUser()
    expect(Array.isArray(res)).toBe(true)
    expect(res[0].user_id).toBe('c1')
  })

  test('getUsersForCurrentUser - franchisee flow', async () => {
    const currentUser = { user: { id: 'fr-1' } }
    supabaseMock.auth.getUser.mockResolvedValue({ data: currentUser, error: null })

    // Implement behavior per table for franchisee: profiles initial fetch, locations_test, machine_sessions, then profiles.in
    supabaseMock.from.mockImplementation((table: string) => {
      if (table === 'profiles') {
        return {
          select: (_cols?: any) => ({
            eq: (col: string, _val: any) => {
              if (col === 'user_id') return { single: async () => ({ data: { role: 'franchisee', franchise_id: 'fr-123' }, error: null }) }
              if (col === 'role') return { in: (_col2: any, _vals: any) => ({ order: async () => ({ data: [{ user_id: 'u-A', name: 'A' }, { user_id: 'u-B', name: 'B' }], error: null }) }) }
              return { single: async () => ({ data: null, error: null }) }
            },
            in: (_c: any, _vals: any) => ({ order: async () => ({ data: [{ user_id: 'u-A', name: 'A' }, { user_id: 'u-B', name: 'B' }], error: null }) }),
            order: async () => ({ data: [], error: null }),
          }),
        }
      }
      if (table === 'locations_test') {
        return { select: (_cols?: any) => ({ eq: async (_col: any, _val: any) => ({ data: [{ id: 'loc-1' }], error: null }) }) }
      }
      if (table === 'machine_sessions') {
        return { select: () => ({ in: async () => ({ data: [{ user_id: 'u-A' }, { user_id: 'u-B' }], error: null }) }) }
      }
      return { select: () => ({ order: async () => ({ data: [], error: null }) }) }
    })

    const res = await getUsersForCurrentUser()
    expect(Array.isArray(res)).toBe(true)
  })

  test('getUserById returns user', async () => {
    const fake = { user_id: 'u1', name: 'User One' }
    supabaseMock.from.mockImplementation(() => ({ select: () => ({ eq: () => ({ single: async () => ({ data: fake, error: null }) }) }) }))
    const res = await getUserById('u1')
    expect(res?.user_id).toBe('u1')
  })

  test('createUser inserts and returns user', async () => {
    const payload = { user_id: 'new', name: 'New' }
    supabaseMock.from.mockImplementation(() => ({ insert: () => ({ select: () => ({ single: async () => ({ data: payload, error: null }) }) }) }))
    const res = await createUser(payload as any)
    expect(res.user_id).toBe('new')
  })

  test('updateUser updates and returns user', async () => {
    const updated = { user_id: 'u2', name: 'Updated' }
    supabaseMock.from.mockImplementation(() => ({ update: () => ({ eq: () => ({ select: () => ({ single: async () => ({ data: updated, error: null }) }) }) }) }))
    const res = await updateUser('u2', { name: 'Updated' })
    expect(res.name).toBe('Updated')
  })

  test('deleteUser deletes without error', async () => {
    supabaseMock.from.mockImplementation(() => ({ delete: () => ({ eq: async () => ({ data: null, error: null }) }) }))
    await expect(deleteUser('u3')).resolves.toBeUndefined()
  })

})
