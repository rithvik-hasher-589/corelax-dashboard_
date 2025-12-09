

'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Search, Plus, Edit, Trash2, MapPin, Clock, RefreshCw } from 'lucide-react'
import AddStoreDialog from '@/components/AddStoreDialog'
import { LocationAdminClient } from '@/lib/location-admin-client'

interface Location {
  id: string
  name: string
  address?: string | null
  timezone: string
  created_at: string
  chair_count?: number
  capacity?: number | null
  franchise_id?: string | null
}

interface DoorEvent {
  id: string
  user_id?: string
  location_id: string
  event_type: 'entry' | 'exit' | 'denied'
  event_time: string
  profiles?: { name: string; email: string }
}

export default function LocationManagement() {
  const [locations, setLocations] = useState<Location[]>([])
  const [doorEvents, setDoorEvents] = useState<DoorEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [editingLocation, setEditingLocation] = useState<Location | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/locations')
      if (res.ok) {
        const body = await res.json()
        setLocations(body.locations || [])
      } else {
        console.warn('Failed to load locations from API, falling back to mock data')
        const mockLocations: Location[] = [
          {
            id: '1',
            name: 'Downtown Parlor',
            address: '123 Main Street, Tokyo',
            timezone: 'Asia/Tokyo',
            created_at: new Date().toISOString(),
            chair_count: 4,
          },
          {
            id: '2',
            name: 'Shibuya Branch',
            address: '456 Shibuya Street, Tokyo',
            timezone: 'Asia/Tokyo',
            created_at: new Date().toISOString(),
            chair_count: 3,
          },
        ]
        setLocations(mockLocations)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteLocation = async (id: string) => {
    if (!confirm('Are you sure you want to delete this location?')) return

    try {
      await LocationAdminClient.deleteLocation(id)
      setLocations(prev => prev.filter(location => location.id !== id))
    } catch (error) {
      console.error('Error deleting location:', error)
      alert('Failed to delete location')
    }
  }

  const getEventBadgeVariant = (eventType: string) => {
    switch (eventType) {
      case 'entry':
        return 'default'
      case 'exit':
        return 'secondary'
      case 'denied':
        return 'destructive'
      default:
        return 'outline'
    }
  }

  const filteredLocations = locations.filter((location) =>
    location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.address?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredDoorEvents = selectedLocation
    ? doorEvents.filter((event) => event.location_id === selectedLocation)
    : doorEvents

  if (loading) {
    return <div className="flex justify-center p-8">Loading locations...</div>
  }

  const dialogInitialValues =
    editingLocation && {
      id: editingLocation.id,
      name: editingLocation.name,
      address: editingLocation.address ?? '',
      capacity: editingLocation.capacity ?? 4,
      timezone: editingLocation.timezone,
      maxVisitMinutes: 60,
      franchiseId: editingLocation.franchise_id ?? '',
      operatingHours: {},
      isActive: true,
      isDev: false,
    }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Location Management</h1>
          <p className="text-muted-foreground">Manage parlors and monitor door access</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={loadData} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button
            onClick={() => {
              setEditingLocation(null)
              setOpen(true)
            }}
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Location
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Locations</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{locations.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Chairs</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {locations.reduce((sum, loc) => sum + (loc.capacity || 0), 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recent Door Events</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{doorEvents.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Locations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Locations</CardTitle>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Timezone</TableHead>
                <TableHead>Chairs</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLocations.map((location) => (
                <TableRow key={location.id}>
                  <TableCell className="font-medium">{location.name}</TableCell>
                  <TableCell>{location.address || 'No address'}</TableCell>
                  <TableCell>{location.timezone}</TableCell>
                  <TableCell>{location.capacity || 0}</TableCell>
                  <TableCell>
                    {new Date(location.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingLocation(location)
                          setOpen(true)
                        }}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setSelectedLocation(
                            selectedLocation === location.id ? null : location.id
                          )
                        }
                      >
                        <Clock className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteLocation(location.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Door Events Timeline */}
      {selectedLocation && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Door Events Timeline
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedLocation(null)}
              >
                Close
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Event Type</TableHead>
                  <TableHead>Location</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDoorEvents.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell>
                      {new Date(event.event_time).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      {event.profiles ? (
                        <div>
                          <div className="font-medium">{event.profiles.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {event.profiles.email}
                          </div>
                        </div>
                      ) : (
                        'Unknown'
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getEventBadgeVariant(event.event_type)}>
                        {event.event_type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {locations.find((l) => l.id === event.location_id)?.name}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {filteredDoorEvents.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                No door events found for this location.
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Create/Edit Location Dialog */}
      <AddStoreDialog
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) setEditingLocation(null)
          setOpen(isOpen)
        }}
        initialValues={dialogInitialValues ?? undefined}
        onCreated={() => {
          setOpen(false)
          setEditingLocation(null)
          loadData()
        }}
        onUpdated={() => {
          setOpen(false)
          setEditingLocation(null)
          loadData()
        }}
      />
    </div>
  )
}
