'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Location } from '@/types'
import { LocationAdminClient } from '@/lib/location-admin-client'
import AddStoreDialog from './AddStoreDialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export default function StoreManagement() {
  const [locations, setLocations] = useState<Location[]>([])
  const [open, setOpen] = useState(false)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loading, setLoading] = useState(false)

  const refresh = async () => {
    setLoading(true)
    try {
      const data = await LocationAdminClient.listLocations()
      setLocations(data || [])
    } catch (err) {
      console.error('Failed to load locations', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { refresh() }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Stores</h1>
          <p className="text-sm text-muted-foreground">Manage Corelax locations.</p>
        </div>
        <Button onClick={() => setOpen(true)}>Add store</Button>
      </div>

      <div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Capacity</TableHead>
              <TableHead>Timezone</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {locations.map((loc) => (
              <TableRow key={loc.id}>
                <TableCell className="font-medium">{loc.name}</TableCell>
                <TableCell>{loc.address || '—'}</TableCell>
                <TableCell>{loc.capacity ?? '—'}</TableCell>
                <TableCell>{loc.timezone || '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AddStoreDialog open={open} onOpenChange={setOpen} onCreated={() => { setOpen(false); refresh() }} />
    </div>
  )
}
