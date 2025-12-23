'use client'

import { useState, useEffect } from 'react'
import { getJSTDateString } from '@/lib/jst-utils'
// import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Search, RefreshCw, Clock, StopCircle } from 'lucide-react'

interface Session {
  id: string
  user_id: string
  machine_id: string
  start_time: string
  end_time?: string | null
  duration_minutes?: number | null
  status: 'active' | 'completed' | 'cancelled' | 'expired' | 'error'
  profiles?: { name: string; email: string }
  machines?: { chair_number?: number; chair_type?: string; machine_number?: number }
}

export default function SessionManagement() {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    loadSessions()
    setupRealtimeSubscription()
  }, [])

  //Mock data for demo purposes
  // const loadSessions = async () => {
  //   try {
  //     // Mock sessions data for now
  //     const mockSessions = [
  //       {
  //         id: '1',
  //         user_id: '1',
  //         chair_id: '1',
  //         start_time: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
  //         end_time: null,
  //         duration_minutes: null,
  //         status: 'active' as const,
  //         profiles: { name: 'John Doe', email: 'john@example.com' },
  //         chairs: { chair_number: 1, chair_type: 'massage_chair' }
  //       },
  //       {
  //         id: '2',
  //         user_id: '2',
  //         chair_id: '2',
  //         start_time: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  //         end_time: null,
  //         duration_minutes: null,
  //         status: 'active' as const,
  //         profiles: { name: 'Mike Wilson', email: 'mike@example.com' },
  //         chairs: { chair_number: 2, chair_type: 'massage_chair' }
  //       },
  //       {
  //         id: '3',
  //         user_id: '3',
  //         chair_id: '3',
  //         start_time: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  //         end_time: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  //         duration_minutes: 60,
  //         status: 'completed' as const,
  //         profiles: { name: 'Jane Smith', email: 'jane@example.com' },
  //         chairs: { chair_number: 3, chair_type: 'massage_chair' }
  //       },
  //       {
  //         id: '4',
  //         user_id: '4',
  //         chair_id: '1',
  //         start_time: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  //         end_time: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
  //         duration_minutes: 30,
  //         status: 'completed' as const,
  //         profiles: { name: 'Sarah Johnson', email: 'sarah@example.com' },
  //         chairs: { chair_number: 1, chair_type: 'massage_chair' }
  //       },
  //       {
  //         id: '5',
  //         user_id: '5',
  //         chair_id: '4',
  //         start_time: new Date(Date.now() - 1000 * 60 * 200).toISOString(),
  //         end_time: new Date(Date.now() - 1000 * 60 * 170).toISOString(),
  //         duration_minutes: 30,
  //         status: 'cancelled' as const,
  //         profiles: { name: 'Bob Brown', email: 'bob@example.com' },
  //         chairs: { chair_number: 4, chair_type: 'massage_chair' }
  //       },
  //       {
  //         id: '6',
  //         user_id: '1',
  //         chair_id: '2',
  //         start_time: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
  //         end_time: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  //         duration_minutes: 60,
  //         status: 'completed' as const,
  //         profiles: { name: 'John Doe', email: 'john@example.com' },
  //         chairs: { chair_number: 2, chair_type: 'massage_chair' }
  //       }
  //     ]

  //     setSessions(mockSessions)
  //   } catch (error) {
  //     console.error('Error loading sessions:', error)
  //   } finally {
  //     setLoading(false)
  //   }
  // }
const loadSessions = async () => {
  setLoading(true)
  try {
    const res = await fetch('/api/sessions')
    if (!res.ok) {
      throw new Error('Failed to fetch sessions')
    }

    const data = await res.json()
    setSessions(data.sessions)
  } catch (error) {
    console.error('Error loading sessions:', error)
  } finally {
    setLoading(false)
  }
}

  const setupRealtimeSubscription = () => {
    // Disable realtime for now to avoid errors when tables don't exist
    // This can be re-enabled once the database schema is applied
    console.log('Sessions realtime subscription disabled for demo mode')
    
    return () => {
      // Cleanup function placeholder
    }
  }

  // const forceEndSession = async (sessionId: string) => {
  //   if (!confirm('Are you sure you want to force-end this session?')) return

  //   try {
  //     // Mock session ending for demo purposes
  //     setSessions(prevSessions => 
  //       prevSessions.map(session => 
  //         session.id === sessionId 
  //           ? { 
  //               ...session, 
  //               end_time: new Date().toISOString(),
  //               status: 'completed' as const,
  //               duration_minutes: Math.floor(Math.random() * 60) + 15 // Random duration 15-75 mins
  //             }
  //           : session
  //       )
  //     )
  //   } catch (error) {
  //     console.error('Error ending session:', error)
  //   }
  // }
const forceEndSession = async (sessionId: string) => {
  if (!confirm('Are you sure you want to force-end this session?')) return

  try {
    const res = await fetch('/api/sessions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    })

    if (!res.ok) {
      throw new Error('Failed to end session')
    }

    const { session } = await res.json()

    setSessions(prev =>
      prev.map(s => (s.id === session.id ? { ...s, ...session } : s)),
    )
  } catch (error) {
    console.error('Error ending session:', error)
  }
}

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active': return 'default'
      case 'completed': return 'secondary'
      case 'cancelled': return 'outline'
      case 'expired': return 'destructive'
      case 'error': return 'destructive'
      default: return 'outline'
    }
  }

  const formatDuration = (minutes?: number | null) => {
    if (!minutes) return '-'
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  const filteredSessions = sessions.filter(session => {
    const matchesSearch = session.profiles?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         session.profiles?.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         session.id.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || session.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  const activeSessions = sessions.filter(s => s.status === 'active').length
  
  // Use JST for today's sessions calculation to match analytics
  const todayJST = getJSTDateString(new Date().toISOString())
  const todaySessions = sessions.filter(s => {
    const sessionDateJST = getJSTDateString(s.start_time)
    return sessionDateJST === todayJST
  }).length

  if (loading) {
    return <div className="flex justify-center p-8">Loading sessions...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Session Management</h1>
          <p className="text-muted-foreground">Monitor active and completed massage sessions</p>
        </div>
        <Button onClick={loadSessions} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeSessions}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today&apos;s Sessions</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaySessions}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sessions.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Sessions</CardTitle>
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search sessions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('all')}
                className={statusFilter === 'all' ? 'bg-blue-600 text-white' : ''}
              >
                All
              </Button>
              <Button
                variant={statusFilter === 'active' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('active')}
                className={statusFilter === 'active' ? 'bg-blue-600 text-white' : ''}
              >
                Active
              </Button>
              <Button
                variant={statusFilter === 'completed' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('completed')}
                className={statusFilter === 'completed' ? 'bg-blue-600 text-white' : ''}
              >
                Completed
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Session ID</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Chair</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Start Time</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSessions.map((session) => (
                <TableRow key={session.id}>
                  <TableCell className="font-mono text-sm">
                    {session.id.slice(-8)}
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{session.profiles?.name || 'Unknown'}</div>
                      <div className="text-sm text-muted-foreground">
                        {session.profiles?.email || 'No contact'}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {session.machines ? (
                      <>Machine {session.machines.machine_number || session.machines.chair_number || 'N/A'} ({session.machines.chair_type?.replace('_', ' ') || 'unknown'})</>
                    ) : (
                      <>Machine ID: {session.machine_id.slice(-8)}</>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(session.status)}>
                      {session.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {new Date(session.start_time).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    {formatDuration(session.duration_minutes)}
                  </TableCell>
                  <TableCell>
                    {session.status === 'active' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => forceEndSession(session.id)}
                        aria-label={`Force end session ${session.id}`}
                      >
                        <StopCircle className="w-4 h-4 mr-2" />
                        End Session
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {filteredSessions.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">No sessions found matching your criteria.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}