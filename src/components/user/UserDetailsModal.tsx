'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Edit2, Save, X, User, MapPin, CreditCard, Calendar, Download } from 'lucide-react'
import { User as UserType } from '@/types'
import { updateUser, deleteUser, getUserSessions, getUserLocations, UserSession, UserLocation } from '@/lib/users'
import { useToast } from '@/hooks/use-toast'

interface UserDetailsModalProps {
  user: UserType | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function UserDetailsModal({
  user,
  open,
  onOpenChange,
  onSuccess
}: UserDetailsModalProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isLoadingData, setIsLoadingData] = useState(false)
  const [editData, setEditData] = useState({
    name: '',
    phone: '',
    membership_type: 'basic' as string,
    is_approved: true
  })
  
  const [userSessions, setUserSessions] = useState<UserSession[]>([])
  const [userLocations, setUserLocations] = useState<UserLocation[]>([])

  const { toast } = useToast()

  useEffect(() => {
    if (user) {
      setEditData({
        name: user.name || '',
        phone: user.phone || '',
        membership_type: user.membership_type || 'basic',
        is_approved: user.is_approved
      })
      
      // Load user sessions and locations
      loadUserData(user.user_id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  const loadUserData = async (userId: string) => {
    setIsLoadingData(true)
    try {
      const [sessions, locations] = await Promise.all([
        getUserSessions(userId),
        getUserLocations(userId)
      ])
      setUserSessions(sessions)
      setUserLocations(locations)
    } catch (error) {
      console.error('Error loading user data:', error)
      toast({
        title: 'Error Loading Data',
        description: 'Failed to load user sessions and locations.',
        variant: 'destructive',
      })
    } finally {
      setIsLoadingData(false)
    }
  }

  const handleSave = async () => {
    if (!user) return

    setIsLoading(true)
    try {
      await updateUser(user.user_id, editData)
      
      toast({
        title: 'User Updated',
        description: 'User details have been updated successfully.',
      })
      
      setIsEditing(false)
      onSuccess()
    } catch (error) {
      console.error('Error updating user:', error)
      toast({
        title: 'Update Failed',
        description: 'Failed to update user. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!user) return
    
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return
    }

    setIsDeleting(true)
    try {
      await deleteUser(user.user_id)
      
      toast({
        title: 'User Deleted',
        description: 'User has been deleted successfully.',
      })
      
      onOpenChange(false)
      onSuccess()
    } catch (error) {
      console.error('Error deleting user:', error)
      toast({
        title: 'Delete Failed',
        description: 'Failed to delete user. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
    }
  }

  const handleCancel = () => {
    if (user) {
      setEditData({
        name: user.name || '',
        phone: user.phone || '',
        membership_type: user.membership_type || 'basic',
        is_approved: user.is_approved
      })
    }
    setIsEditing(false)
  }

  const handleExportCSV = () => {
    // Create CSV content
    const csvContent = [
      ['Date', 'Location', 'Franchise', 'Equipment', 'Duration (min)', 'Amount Paid (¥)'],
      ...userSessions.map(session => [
        new Date(session.created_at).toLocaleDateString(),
        session.location_name,
        session.franchise_name,
        session.chair_type.replace('_', ' '),
        session.duration.toString(),
        session.amount_paid.toString()
      ])
    ].map(row => row.join(',')).join('\n')

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${user?.name.replace(/\s+/g, '_')}_usage_report.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)

    toast({
      title: 'CSV Exported',
      description: 'Usage report has been downloaded successfully.',
    })
  }

  const getMembershipBadge = (type: string) => {
    const colors = {
      vip: 'bg-purple-100 text-purple-800',
      premium: 'bg-blue-100 text-blue-800',
      basic: 'bg-gray-100 text-gray-800',
    }
    return (
      <Badge className={colors[type as keyof typeof colors] || colors.basic}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </Badge>
    )
  }

  const getApprovalBadge = (approved: boolean) => {
    return (
      <Badge className={approved ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
        {approved ? 'Approved' : 'Pending'}
      </Badge>
    )
  }

  if (!user) return null

  const totalSpent = userSessions.reduce((sum, session) => sum + session.amount_paid, 0)
  const totalSessions = userSessions.length
  const totalLocations = userLocations.length

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between pr-8">
            <DialogTitle className="text-2xl font-bold">
              {user.name}
            </DialogTitle>
            <div className="flex items-center space-x-2">
              {!isEditing ? (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit Details
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleDelete}
                    disabled={isDeleting}
                  >
                    <X className="h-4 w-4 mr-2" />
                    {isDeleting ? 'Deleting...' : 'Delete User'}
                  </Button>
                </>
              ) : (
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCancel}
                    disabled={isLoading}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSave}
                    disabled={isLoading}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {isLoading ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - User Details */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  User Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  {isEditing ? (
                    <Input
                      id="name"
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                    />
                  ) : (
                    <p className="mt-1 text-sm font-medium">{user.name}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  {isEditing ? (
                    <Input
                      id="phone"
                      value={editData.phone}
                      onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                    />
                  ) : (
                    <p className="mt-1 text-sm font-medium">{user.phone || 'Not provided'}</p>
                  )}
                </div>

                <div>
                  <Label>User ID</Label>
                  <p className="mt-1 text-sm font-mono text-gray-500">{user.user_id}</p>
                </div>

                <div>
                  <Label>Role</Label>
                  <div className="mt-1">
                    <Badge variant="outline">{user.role}</Badge>
                  </div>
                </div>

                <div>
                  <Label htmlFor="membership_type">Membership Type</Label>
                  {isEditing ? (
                    <Select value={editData.membership_type} onValueChange={(value) => setEditData({ ...editData, membership_type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="basic">Basic</SelectItem>
                        <SelectItem value="premium">Premium</SelectItem>
                        <SelectItem value="vip">VIP</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="mt-1">
                      {getMembershipBadge(user.membership_type || 'basic')}
                    </div>
                  )}
                </div>

                <div>
                  <Label>Approval Status</Label>
                  <div className="mt-1">
                    {getApprovalBadge(user.is_approved)}
                  </div>
                </div>

                <div className="border-t my-4" />

                <div>
                  <Label className="text-base font-semibold">Account Timeline</Label>
                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Created:</span>
                      <span className="font-medium">
                        {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Last Updated:</span>
                      <span className="font-medium">
                        {user.updated_at ? new Date(user.updated_at).toLocaleDateString() : 'Unknown'}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  Locations Visited ({totalLocations})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingData ? (
                  <div className="text-center py-6 text-gray-500">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-2"></div>
                    <p>Loading location data...</p>
                  </div>
                ) : userLocations.length > 0 ? (
                  <div className="space-y-3">
                    {userLocations.map((location) => (
                      <div key={location.location_id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{location.location_name}</p>
                            <p className="text-sm text-gray-500">{location.franchise_name}</p>
                            <div className="flex items-center space-x-4 text-xs text-gray-400 mt-1">
                              <span>{location.visit_count} visits</span>
                              <span>¥{location.total_spent.toLocaleString()} spent</span>
                            </div>
                          </div>
                          <div className="text-right text-sm">
                            <p className="text-gray-500">Last visit</p>
                            <p className="font-medium">
                              {new Date(location.last_visit).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No location visits recorded</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Statistics & Activity */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="h-5 w-5 mr-2" />
                  Usage Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">
                      ¥{totalSpent.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-600">Total Spent</p>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">
                      {totalSessions}
                    </p>
                    <p className="text-xs text-gray-600">Total Sessions</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">
                      {totalLocations}
                    </p>
                    <p className="text-xs text-gray-600">Locations Visited</p>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <p className="text-2xl font-bold text-orange-600">
                      {userSessions.reduce((sum, s) => sum + s.duration, 0)}
                    </p>
                    <p className="text-xs text-gray-600">Total Minutes</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <Calendar className="h-5 w-5 mr-2" />
                    Usage History
                  </CardTitle>
                  <Button variant="outline" size="sm" onClick={handleExportCSV}>
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {isLoadingData ? (
                  <div className="text-center py-12 text-gray-500">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-2"></div>
                    <p>Loading usage history...</p>
                  </div>
                ) : userSessions.length > 0 ? (
                  <div className="max-h-96 overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Equipment</TableHead>
                          <TableHead>Duration</TableHead>
                          <TableHead>Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {userSessions.map((session) => (
                          <TableRow key={session.id}>
                            <TableCell className="text-sm">
                              {new Date(session.created_at).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="text-sm">
                              <div>
                                <p className="font-medium">{session.location_name}</p>
                                <p className="text-xs text-gray-500">{session.franchise_name}</p>
                              </div>
                            </TableCell>
                            <TableCell className="text-sm">
                              <Badge variant="outline" className="text-xs">
                                {session.chair_type.replace('_', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">{session.duration} min</TableCell>
                            <TableCell className="text-sm font-medium">
                              ¥{session.amount_paid.toLocaleString()}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No usage history found</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}