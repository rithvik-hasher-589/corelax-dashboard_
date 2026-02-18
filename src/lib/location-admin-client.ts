
import type { CreateLocationPayload } from '@/lib/validation/location'

export const LocationAdminClient = {
  async listLocations() {
    try {
      const res = await fetch('/api/locations', { headers: { 'Content-Type': 'application/json' } })
      if (!res.ok) throw new Error('Failed to load locations')
      const body = await res.json()
      return body.locations ?? []
    } catch (err) {
      console.error('listLocations error', err)
      return []
    }
  },

  async createLocation(payload: CreateLocationPayload) {
    const res = await fetch('/api/locations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body.error ?? 'Failed to create location')
    }

    const body = await res.json()
    return body.location
  },

  async updateLocation(id: string, payload: CreateLocationPayload) {
    const res = await fetch(`/api/locations/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body.error ?? 'Failed to update location')
    }

    const body = await res.json()
    return body.location
  },

  async deleteLocation(id: string) {
    const res = await fetch(`/api/locations/${id}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
    })

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw new Error(body.error ?? 'Failed to delete location')
    }

    return true
  },
}
