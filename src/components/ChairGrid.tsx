'use client'

import { useState, useEffect, useCallback } from 'react'
// import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Settings, RefreshCw, Wrench } from 'lucide-react'

interface Chair {
  id: string
  chair_number: number
  chair_type: string
  status: string | null
  location_id?: string
  last_maintenance?: string | null
  total_usage_hours: number | null
  updated_at: string | null
  created_at?: string | null
}

interface Location {
  id: string
  name: string
}

export default function ChairGrid() {
  const [chairs, setChairs] = useState<Chair[]>([])
  const [locations, setLocations] = useState<Location[]>([])
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    try {
      // Mock locations for now since they're not in the database yet
      const mockLocations = [
        { id: '1', name: 'Main Location' },
        { id: '2', name: 'Secondary Location' }
      ]

      // Mock chairs data for demo purposes until database is set up
      const mockChairs = [
        {
          id: '1',
          chair_number: 1,
          chair_type: 'massage_chair',
          status: 'available',
          location_id: '1',
          last_maintenance: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(),
          total_usage_hours: 125,
          updated_at: new Date().toISOString(),
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          chair_number: 2,
          chair_type: 'massage_chair',
          status: 'occupied',
          location_id: '1',
          last_maintenance: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
          total_usage_hours: 89,
          updated_at: new Date().toISOString(),
          created_at: new Date().toISOString()
        },
        {
          id: '3',
          chair_number: 3,
          chair_type: 'massage_chair',
          status: 'maintenance',
          location_id: '1',
          last_maintenance: new Date().toISOString(),
          total_usage_hours: 234,
          updated_at: new Date().toISOString(),
          created_at: new Date().toISOString()
        },
        {
          id: '4',
          chair_number: 1,
          chair_type: 'massage_chair',
          status: 'available',
          location_id: '2',
          last_maintenance: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(),
          total_usage_hours: 67,
          updated_at: new Date().toISOString(),
          created_at: new Date().toISOString()
        }
      ]

      setChairs(mockChairs)
      setLocations(mockLocations)
      
      if (mockLocations.length && !selectedLocation) {
        setSelectedLocation(mockLocations[0].id)
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    loadData()
    setupRealtimeSubscription()
  }, [loadData])

  const setupRealtimeSubscription = () => {
    // Disable realtime for now to avoid errors when tables don't exist
    // This can be re-enabled once the database schema is applied
    console.log('Realtime subscription disabled for demo mode')
    
    return () => {
      // Cleanup function placeholder
    }
  }

  const toggleChairStatus = async (chairId: string, currentStatus: string) => {
    let newStatus: string
    
    switch (currentStatus) {
      case 'available':
        newStatus = 'maintenance'
        break
      case 'maintenance':
        newStatus = 'offline'
        break
      case 'offline':
        newStatus = 'available'
        break
      default:
        return // Can't change occupied chairs
    }

    try {
      // Mock status update for demo purposes
      setChairs(prevChairs => 
        prevChairs.map(chair => 
          chair.id === chairId 
            ? { ...chair, status: newStatus, updated_at: new Date().toISOString() }
            : chair
        )
      )
    } catch (error) {
      console.error('Error updating chair status:', error)
    }
  }

  const getStatusBadgeVariant = (status: string | null) => {
    switch (status) {
      case 'available': return 'default'
      case 'occupied': return 'secondary'
      case 'maintenance': return 'outline'
      case 'offline': return 'destructive'
      default: return 'outline'
    }
  }

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'available': return 'bg-green-500'
      case 'occupied': return 'bg-amber-500'
      case 'maintenance': return 'bg-blue-500'
      case 'offline': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const filteredChairs = selectedLocation 
    ? chairs.filter(chair => chair.location_id === selectedLocation)
    : chairs

  if (loading) {
    return <div className="flex justify-center p-8">Loading chairs...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Chair Management</h1>
          <p className="text-muted-foreground">Monitor and control massage chair status</p>
        </div>
        <Button onClick={loadData} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Location Filter */}
      <div className="flex gap-2">
        <Button
          variant={selectedLocation === null ? "default" : "outline"}
          onClick={() => setSelectedLocation(null)}
          className={selectedLocation === null ? "bg-blue-600 text-white" : ""}
        >
          All Locations
        </Button>
        {locations.map((location) => (
          <Button
            key={location.id}
            variant={selectedLocation === location.id ? "default" : "outline"}
            onClick={() => setSelectedLocation(location.id)}
            className={selectedLocation === location.id ? "bg-blue-600 text-white" : ""}
          >
            {location.name}
          </Button>
        ))}
      </div>

      {/* Status Legend */}
      <Card>
        <CardHeader>
          <CardTitle>Status Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-sm">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <span className="text-sm">Occupied</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-sm">Maintenance</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-sm">Offline</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chair Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        {filteredChairs.map((chair) => (
          <Card key={chair.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Chair {chair.chair_number}</CardTitle>
                <div className={`w-3 h-3 rounded-full ${getStatusColor(chair.status)}`}></div>
              </div>
              <Badge variant={getStatusBadgeVariant(chair.status)} className="w-fit">
                {chair.status || 'unknown'}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm text-muted-foreground">
                <div>Type: {chair.chair_type.replace('_', ' ')}</div>
                <div>Usage: {chair.total_usage_hours || 0}h</div>
                {chair.last_maintenance && (
                  <div>Last service: {new Date(chair.last_maintenance).toLocaleDateString()}</div>
                )}
              </div>
              
              {chair.status !== 'occupied' && chair.status && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => toggleChairStatus(chair.id, chair.status!)}
                  aria-label={`Toggle chair ${chair.chair_number} status`}
                >
                  {chair.status === 'available' && <Wrench className="w-4 h-4 mr-2" />}
                  {chair.status === 'maintenance' && <Settings className="w-4 h-4 mr-2" />}
                  {chair.status === 'offline' && <RefreshCw className="w-4 h-4 mr-2" />}
                  {chair.status === 'available' && 'Set Maintenance'}
                  {chair.status === 'maintenance' && 'Set Offline'}
                  {chair.status === 'offline' && 'Set Available'}
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredChairs.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">No chairs found for the selected location.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}