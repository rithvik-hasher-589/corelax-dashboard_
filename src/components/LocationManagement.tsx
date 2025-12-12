

// 'use client'

// import { useState, useEffect } from 'react'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import { Badge } from '@/components/ui/badge'
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
// import { Search, Plus, Edit, Trash2, MapPin, Clock, RefreshCw } from 'lucide-react'
// import AddStoreDialog from '@/components/AddStoreDialog'
// import { LocationAdminClient } from '@/lib/location-admin-client'

// interface Location {
//   id: string
//   name: string
//   address?: string | null
//   timezone: string
//   created_at: string
//   chair_count?: number
//   capacity?: number | null
//   franchise_id?: string | null
// }

// interface DoorEvent {
//   id: string
//   user_id?: string
//   location_id: string
//   event_type: 'entry' | 'exit' | 'denied'
//   event_time: string
//   profiles?: { name: string; email: string }
// }

// export default function LocationManagement() {
//   const [locations, setLocations] = useState<Location[]>([])
//   const [doorEvents, setDoorEvents] = useState<DoorEvent[]>([])
//   const [loading, setLoading] = useState(true)
//   const [searchTerm, setSearchTerm] = useState('')
//   const [selectedLocation, setSelectedLocation] = useState<string | null>(null)
//   const [open, setOpen] = useState(false)
//   const [editingLocation, setEditingLocation] = useState<Location | null>(null)

//   useEffect(() => {
//     loadData()
//   }, [])

//   const loadData = async () => {
//     try {
//       setLoading(true)
//       const res = await fetch('/api/locations')
//       if (res.ok) {
//         const body = await res.json()
//         setLocations(body.locations || [])
//       } else {
//         console.warn('Failed to load locations from API, falling back to mock data')
//         const mockLocations: Location[] = [
//           {
//             id: '1',
//             name: 'Downtown Parlor',
//             address: '123 Main Street, Tokyo',
//             timezone: 'Asia/Tokyo',
//             created_at: new Date().toISOString(),
//             chair_count: 4,
//           },
//           {
//             id: '2',
//             name: 'Shibuya Branch',
//             address: '456 Shibuya Street, Tokyo',
//             timezone: 'Asia/Tokyo',
//             created_at: new Date().toISOString(),
//             chair_count: 3,
//           },
//         ]
//         setLocations(mockLocations)
//       }
//     } catch (error) {
//       console.error('Error loading data:', error)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleDeleteLocation = async (id: string) => {
//     if (!confirm('Are you sure you want to delete this location?')) return

//     try {
//       await LocationAdminClient.deleteLocation(id)
//       setLocations(prev => prev.filter(location => location.id !== id))
//     } catch (error) {
//       console.error('Error deleting location:', error)
//       alert('Failed to delete location')
//     }
//   }

//   const getEventBadgeVariant = (eventType: string) => {
//     switch (eventType) {
//       case 'entry':
//         return 'default'
//       case 'exit':
//         return 'secondary'
//       case 'denied':
//         return 'destructive'
//       default:
//         return 'outline'
//     }
//   }

//   const filteredLocations = locations.filter((location) =>
//     location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     location.address?.toLowerCase().includes(searchTerm.toLowerCase())
//   )

//   const filteredDoorEvents = selectedLocation
//     ? doorEvents.filter((event) => event.location_id === selectedLocation)
//     : doorEvents

//   if (loading) {
//     return <div className="flex justify-center p-8">Loading locations...</div>
//   }

//   const dialogInitialValues =
//     editingLocation && {
//       id: editingLocation.id,
//       name: editingLocation.name,
//       address: editingLocation.address ?? '',
//       capacity: editingLocation.capacity ?? 4,
//       timezone: editingLocation.timezone,
//       maxVisitMinutes: 60,
//       franchiseId: editingLocation.franchise_id ?? '',
//       operatingHours: {},
//       isActive: true,
//       isDev: false,
//     }

//   return (
//     <div className="space-y-6">
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold">Location Management</h1>
//           <p className="text-muted-foreground">Manage parlors and monitor door access</p>
//         </div>
//         <div className="flex gap-2">
//           <Button onClick={loadData} variant="outline">
//             <RefreshCw className="w-4 h-4 mr-2" />
//             Refresh
//           </Button>
//           <Button
//             onClick={() => {
//               setEditingLocation(null)
//               setOpen(true)
//             }}
//             className="bg-blue-600 text-white hover:bg-blue-700"
//           >
//             <Plus className="w-4 h-4 mr-2" />
//             Add Location
//           </Button>
//         </div>
//       </div>

//       {/* Stats */}
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Total Locations</CardTitle>
//             <MapPin className="h-4 w-4 text-muted-foreground" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold">{locations.length}</div>
//           </CardContent>
//         </Card>
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Total Chairs</CardTitle>
//             <MapPin className="h-4 w-4 text-muted-foreground" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold">
//               {locations.reduce((sum, loc) => sum + (loc.capacity || 0), 0)}
//             </div>
//           </CardContent>
//         </Card>
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Recent Door Events</CardTitle>
//             <Clock className="h-4 w-4 text-muted-foreground" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold">{doorEvents.length}</div>
//           </CardContent>
//         </Card>
//       </div>

//       {/* Locations Table */}
//       <Card>
//         <CardHeader>
//           <CardTitle>Locations</CardTitle>
//           <div className="relative">
//             <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
//             <Input
//               placeholder="Search locations..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="pl-10"
//             />
//           </div>
//         </CardHeader>
//         <CardContent>
//           <Table>
//             <TableHeader>
//               <TableRow>
//                 <TableHead>Name</TableHead>
//                 <TableHead>Address</TableHead>
//                 <TableHead>Timezone</TableHead>
//                 <TableHead>Chairs</TableHead>
//                 <TableHead>Created</TableHead>
//                 <TableHead>Actions</TableHead>
//               </TableRow>
//             </TableHeader>
//             <TableBody>
//               {filteredLocations.map((location) => (
//                 <TableRow key={location.id}>
//                   <TableCell className="font-medium">{location.name}</TableCell>
//                   <TableCell>{location.address || 'No address'}</TableCell>
//                   <TableCell>{location.timezone}</TableCell>
//                   <TableCell>{location.capacity || 0}</TableCell>
//                   <TableCell>
//                     {new Date(location.created_at).toLocaleDateString()}
//                   </TableCell>
//                   <TableCell>
//                     <div className="flex space-x-2">
//                       <Button
//                         variant="outline"
//                         size="sm"
//                         onClick={() => {
//                           setEditingLocation(location)
//                           setOpen(true)
//                         }}
//                       >
//                         <Edit className="w-4 h-4" />
//                       </Button>
//                       <Button
//                         variant="outline"
//                         size="sm"
//                         onClick={() =>
//                           setSelectedLocation(
//                             selectedLocation === location.id ? null : location.id
//                           )
//                         }
//                       >
//                         <Clock className="w-4 h-4" />
//                       </Button>
//                       <Button
//                         variant="outline"
//                         size="sm"
//                         onClick={() => handleDeleteLocation(location.id)}
//                       >
//                         <Trash2 className="w-4 h-4" />
//                       </Button>
//                     </div>
//                   </TableCell>
//                 </TableRow>
//               ))}
//             </TableBody>
//           </Table>
//         </CardContent>
//       </Card>

//       {/* Door Events Timeline */}
//       {selectedLocation && (
//         <Card>
//           <CardHeader>
//             <CardTitle className="flex items-center justify-between">
//               Door Events Timeline
//               <Button
//                 variant="outline"
//                 size="sm"
//                 onClick={() => setSelectedLocation(null)}
//               >
//                 Close
//               </Button>
//             </CardTitle>
//           </CardHeader>
//           <CardContent>
//             <Table>
//               <TableHeader>
//                 <TableRow>
//                   <TableHead>Time</TableHead>
//                   <TableHead>User</TableHead>
//                   <TableHead>Event Type</TableHead>
//                   <TableHead>Location</TableHead>
//                 </TableRow>
//               </TableHeader>
//               <TableBody>
//                 {filteredDoorEvents.map((event) => (
//                   <TableRow key={event.id}>
//                     <TableCell>
//                       {new Date(event.event_time).toLocaleString()}
//                     </TableCell>
//                     <TableCell>
//                       {event.profiles ? (
//                         <div>
//                           <div className="font-medium">{event.profiles.name}</div>
//                           <div className="text-sm text-muted-foreground">
//                             {event.profiles.email}
//                           </div>
//                         </div>
//                       ) : (
//                         'Unknown'
//                       )}
//                     </TableCell>
//                     <TableCell>
//                       <Badge variant={getEventBadgeVariant(event.event_type)}>
//                         {event.event_type}
//                       </Badge>
//                     </TableCell>
//                     <TableCell>
//                       {locations.find((l) => l.id === event.location_id)?.name}
//                     </TableCell>
//                   </TableRow>
//                 ))}
//               </TableBody>
//             </Table>
//             {filteredDoorEvents.length === 0 && (
//               <div className="text-center py-8 text-muted-foreground">
//                 No door events found for this location.
//               </div>
//             )}
//           </CardContent>
//         </Card>
//       )}

//       {/* Create/Edit Location Dialog */}
//       <AddStoreDialog
//         open={open}
//         onOpenChange={(isOpen) => {
//           if (!isOpen) setEditingLocation(null)
//           setOpen(isOpen)
//         }}
//         initialValues={dialogInitialValues ?? undefined}
//         onCreated={() => {
//           setOpen(false)
//           setEditingLocation(null)
//           loadData()
//         }}
//         onUpdated={() => {
//           setOpen(false)
//           setEditingLocation(null)
//           loadData()
//         }}
//       />
//     </div>
//   )
// }


'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Search, Plus, Edit, Trash2, MapPin, Clock, RefreshCw, X } from 'lucide-react'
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
        setDoorEvents(body.door_events || [])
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
            capacity: 8,
          },
          {
            id: '2',
            name: 'Shibuya Branch',
            address: '456 Shibuya Street, Tokyo',
            timezone: 'Asia/Tokyo',
            created_at: new Date().toISOString(),
            chair_count: 3,
            capacity: 6,
          },
        ]
        setLocations(mockLocations)
        setDoorEvents([])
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
      if (selectedLocation === id) setSelectedLocation(null)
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

  const formatDate = (d?: string) => {
    if (!d) return 'Unknown'
    try { return new Date(d).toLocaleString() } catch { return d }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-pulse text-center w-full max-w-lg">
          <div className="h-6 bg-slate-200 rounded w-3/5 mx-auto mb-4" />
          <div className="h-4 bg-slate-200 rounded w-2/5 mx-auto mb-6" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="h-24 bg-slate-200 rounded" />
            <div className="h-24 bg-slate-200 rounded" />
            <div className="h-24 bg-slate-200 rounded" />
          </div>
        </div>
      </div>
    )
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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Location Management</h1>
          <p className="text-muted-foreground">Manage parlors and monitor door access</p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-10"
              aria-label="Search locations"
            />
            {searchTerm && (
              <button
                aria-label="Clear search"
                onClick={() => setSearchTerm('')}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 rounded"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>

          <Button onClick={loadData} variant="ghost" className="ml-2">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>

          <Button
            onClick={() => { setEditingLocation(null); setOpen(true) }}
            className="ml-2 bg-blue-600 text-white hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Location
          </Button>
        </div>
      </div>

      {/* Stats */}
      {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Locations</CardTitle>
            <MapPin className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold">{locations.length}</div>
            <div className="text-sm text-muted-foreground mt-1">Active locations</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Chairs</CardTitle>
            <MapPin className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold">{locations.reduce((sum, loc) => sum + (loc.capacity || 0), 0)}</div>
            <div className="text-sm text-muted-foreground mt-1">Sum of capacity</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Recent Door Events</CardTitle>
            <Clock className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold">{doorEvents.length}</div>
            <div className="text-sm text-muted-foreground mt-1">Events across locations</div>
          </CardContent>
        </Card>
      </div> */}
      <div className="px-4 sm:px-6 lg:px-8 py-4">
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
    {/* Total Locations */}
    <Card className="hover:shadow-lg transition-all duration-200">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-semibold text-gray-700">
          Total Locations
        </CardTitle>
        <div className="p-2 bg-blue-50 rounded-lg">
          <MapPin className="h-5 w-5" aria-hidden />
        </div>
      </CardHeader>
      <CardContent className="space-y-1">
        <div className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
          {locations.length}
        </div>
        <p className="text-sm text-gray-500 font-medium">
          Active locations
        </p>
      </CardContent>
    </Card>

    {/* Total Chairs */}
    <Card className="hover:shadow-lg transition-all duration-200 ">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-semibold text-gray-700">
          Total Chairs
        </CardTitle>
        <div className="p-2 bg-green-50 rounded-lg">
          <MapPin className="h-5 w-5 " aria-hidden />
        </div>
      </CardHeader>
      <CardContent className="space-y-1">
        <div className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
          {locations.reduce((sum, loc) => sum + (loc.capacity || 0), 0)}
        </div>
        <p className="text-sm text-gray-500 font-medium">
          Total capacity
        </p>
      </CardContent>
    </Card>

    {/* Recent Door Events */}
    <Card className="hover:shadow-lg transition-all duration-200 sm:col-span-2 xl:col-span-1">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-sm font-semibold text-gray-700">
          Recent Door Events
        </CardTitle>
        <div className="p-2 bg-purple-50 rounded-lg">
          <Clock className="h-5 w-5 " aria-hidden />
        </div>
      </CardHeader>
      <CardContent className="space-y-1">
        <div className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
          {doorEvents.length}
        </div>
        <p className="text-sm text-gray-500 font-medium">
          Events across locations
        </p>
      </CardContent>
    </Card>
  </div>
</div>

      {/* Table - Desktop */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between w-full">
            <CardTitle>Locations</CardTitle>
            <div className="hidden sm:flex items-center gap-2">
              <div className="inline-flex items-center rounded-md bg-muted px-2 py-1 text-sm">
                <span className="font-medium">{locations.length}</span>
                <span className="ml-2 text-xs text-muted-foreground">records</span>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Timezone</TableHead>
                  <TableHead>Chairs</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLocations.map((location) => (
                  <TableRow key={location.id}>
                    <TableCell className="font-medium">{location.name}</TableCell>
                    <TableCell className="truncate max-w-xs">{location.address || 'No address'}</TableCell>
                    <TableCell className="whitespace-nowrap">{location.timezone}</TableCell>
                    <TableCell>{location.capacity || 0}</TableCell>
                    <TableCell className="whitespace-nowrap">{new Date(location.created_at).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => { setEditingLocation(location); setOpen(true) }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant={selectedLocation === location.id ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSelectedLocation(selectedLocation === location.id ? null : location.id)}
                        >
                          <Clock className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteLocation(location.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}

                {filteredLocations.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-sm text-muted-foreground">No locations found.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Mobile list */}
          <div className="md:hidden space-y-3">
            {filteredLocations.length === 0 && (
              <div className="text-center py-6 text-sm text-muted-foreground">No locations found.</div>
            )}

            {filteredLocations.map((loc) => (
              <div key={loc.id} className="border rounded-lg p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="font-medium truncate">{loc.name}</div>
                      <div className="text-xs text-muted-foreground">{loc.capacity || 0} seats</div>
                    </div>

                    <div className="mt-1 text-sm text-muted-foreground truncate">{loc.address || 'No address'}</div>

                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className="capitalize">{loc.timezone}</Badge>
                      <div className="text-xs text-muted-foreground">{new Date(loc.created_at).toLocaleDateString()}</div>
                    </div>
                  </div>

                  <div className="flex-shrink-0 ml-2 flex flex-col gap-2">
                    <Button size="sm" onClick={() => { setEditingLocation(loc); setOpen(true) }}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button size="sm" onClick={() => setSelectedLocation(selectedLocation === loc.id ? null : loc.id)}>
                      <Clock className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDeleteLocation(loc.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Door Events Timeline */}
      {selectedLocation && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Door Events Timeline
              <Button variant="outline" size="sm" onClick={() => setSelectedLocation(null)}>
                Close
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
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
                      <TableCell className="whitespace-nowrap">{formatDate(event.event_time)}</TableCell>
                      <TableCell>
                        {event.profiles ? (
                          <div>
                            <div className="font-medium">{event.profiles.name}</div>
                            <div className="text-sm text-muted-foreground">{event.profiles.email}</div>
                          </div>
                        ) : (
                          'Unknown'
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getEventBadgeVariant(event.event_type)} className="capitalize">{event.event_type}</Badge>
                      </TableCell>
                      <TableCell>{locations.find((l) => l.id === event.location_id)?.name}</TableCell>
                    </TableRow>
                  ))}

                  {filteredDoorEvents.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-sm text-muted-foreground">No door events found for this location.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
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
