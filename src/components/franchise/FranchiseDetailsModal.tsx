'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Edit2, Save, X, Plus, Building2, MapPin, Phone, Calendar, DollarSign } from 'lucide-react'
import { FranchiseDetails, franchiseAnalyticsClient } from '@/lib/franchise-analytics-client'
import { useToast } from '@/hooks/use-toast'
import PerformanceTable from './PerformanceTable'

interface FranchiseDetailsModalProps {
  franchise: FranchiseDetails | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export default function FranchiseDetailsModal({
  franchise,
  open,
  onOpenChange,
  onSuccess
}: FranchiseDetailsModalProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [editData, setEditData] = useState({
    name: '',
    owner_name: '',
    address: '',
    contact_email: '',
    contact_phone: '',
    status: 'active' as 'active' | 'inactive' | 'suspended' | 'terminated'
  })
  const { toast } = useToast()

  useEffect(() => {
    if (franchise) {
      setEditData({
        name: franchise.name || '',
        owner_name: franchise.owner_name || '',
        address: franchise.address || '',
        contact_email: franchise.contact_email || '',
        contact_phone: franchise.contact_phone || '',
        status: (franchise.status || 'active') as 'active' | 'inactive' | 'suspended' | 'terminated'
      })
    }
  }, [franchise])

  const handleSave = async () => {
    if (!franchise) return

    setIsLoading(true)
    try {
      await franchiseAnalyticsClient.updateFranchise({
        id: franchise.id,
        ...editData
      })
      
      toast({
        title: 'Franchise Updated',
        description: 'Franchise details have been updated successfully.',
      })
      
      setIsEditing(false)
      onSuccess()
    } catch (error) {
      console.error('Error updating franchise:', error)
      toast({
        title: 'Update Failed',
        description: 'Failed to update franchise. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    if (franchise) {
      setEditData({
        name: franchise.name || '',
        owner_name: franchise.owner_name || '',
        address: franchise.address || '',
        contact_email: franchise.contact_email || '',
        contact_phone: franchise.contact_phone || '',
        status: (franchise.status || 'active') as 'active' | 'inactive' | 'suspended' | 'terminated'
      })
    }
    setIsEditing(false)
  }

  const getStatusBadge = (status: string) => {
    const statusColors = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800',
      suspended: 'bg-yellow-100 text-yellow-800',
      terminated: 'bg-red-100 text-red-800',
    }
    return (
      <Badge className={statusColors[status as keyof typeof statusColors] || statusColors.active}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  const getCommissionDisplay = (franchise: FranchiseDetails) => {
    if (franchise.commission_type === 'percentage') {
      return `${((franchise.commission_rate || 0) * 100).toFixed(1)}%`
    } else {
      return `¥${((franchise.commission_fixed_amount || 0) / 100).toLocaleString()}/mo`
    }
  }

  if (!franchise) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between pr-8">
            <DialogTitle className="text-2xl font-bold">
              {franchise.name}
            </DialogTitle>
            <div className="flex items-center space-x-2">
              {!isEditing ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit2 className="h-4 w-4 mr-2" />
                  Edit Details
                </Button>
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
          {/* Left Column - Franchise Details */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Building2 className="h-5 w-5 mr-2" />
                  Franchise Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">Franchise Name</Label>
                  {isEditing ? (
                    <Input
                      id="name"
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                    />
                  ) : (
                    <p className="mt-1 text-sm font-medium">{franchise.name}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="owner_name">Owner Name</Label>
                  {isEditing ? (
                    <Input
                      id="owner_name"
                      value={editData.owner_name}
                      onChange={(e) => setEditData({ ...editData, owner_name: e.target.value })}
                    />
                  ) : (
                    <p className="mt-1 text-sm font-medium">{franchise.owner_name}</p>
                  )}
                </div>

                <div>
                  <Label>Owner Type</Label>
                  <div className="mt-1">
                    <Badge variant="outline">
                      {franchise.owner_type === 'business' ? 'Business Entity' : 'Individual'}
                    </Badge>
                    {franchise.business_registration_number && (
                      <p className="text-xs text-gray-500 mt-1">
                        Registration: {franchise.business_registration_number}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  {isEditing ? (
                    <Textarea
                      id="address"
                      value={editData.address}
                      onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                      rows={3}
                    />
                  ) : (
                    <p className="mt-1 text-sm">{franchise.address || 'No address provided'}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  {isEditing ? (
                    <Select value={editData.status} onValueChange={(value) => setEditData({ ...editData, status: value as 'active' | 'inactive' | 'suspended' | 'terminated' })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                        <SelectItem value="terminated">Terminated</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="mt-1">
                      {getStatusBadge(franchise.status || 'active')}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Phone className="h-5 w-5 mr-2" />
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="contact_email">Email</Label>
                  {isEditing ? (
                    <Input
                      id="contact_email"
                      type="email"
                      value={editData.contact_email}
                      onChange={(e) => setEditData({ ...editData, contact_email: e.target.value })}
                    />
                  ) : (
                    <p className="mt-1 text-sm">{franchise.contact_email}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="contact_phone">Phone</Label>
                  {isEditing ? (
                    <Input
                      id="contact_phone"
                      value={editData.contact_phone}
                      onChange={(e) => setEditData({ ...editData, contact_phone: e.target.value })}
                    />
                  ) : (
                    <p className="mt-1 text-sm">{franchise.contact_phone}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Business Details & Locations */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Business Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Commission Structure</Label>
                  <p className="mt-1 text-sm font-medium">
                    {getCommissionDisplay(franchise)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {franchise.commission_type === 'percentage' ? 'Percentage of revenue' : 'Fixed monthly fee'}
                  </p>
                </div>

                <div>
                  <Label>Contract Period</Label>
                  <div className="mt-1 text-sm space-y-1">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                      <span className="font-medium">Start:</span>
                      <span className="ml-2">{franchise.contract_start}</span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-2 text-gray-400" />
                      <span className="font-medium">End:</span>
                      <span className="ml-2">{franchise.contract_end || 'Ongoing'}</span>
                    </div>
                  </div>
                </div>

                {franchise.tax_id && (
                  <div>
                    <Label>Tax ID</Label>
                    <p className="mt-1 text-sm font-mono">{franchise.tax_id}</p>
                  </div>
                )}

                <div className="border-t my-4" />

                {/* Key Performance Metrics */}
                <div>
                  <Label className="text-base font-semibold">Performance Overview</Label>
                  <div className="grid grid-cols-2 gap-4 mt-3">
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">
                        ¥{(franchise.stats.totalRevenue || 0).toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-600">Total Revenue</p>
                    </div>
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600">
                        ¥{(franchise.stats.monthlyRevenue || 0).toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-600">Monthly Revenue</p>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <p className="text-2xl font-bold text-purple-600">
                        {franchise.stats.totalUsers || 0}
                      </p>
                      <p className="text-xs text-gray-600">Total Users</p>
                    </div>
                    <div className="text-center p-3 bg-orange-50 rounded-lg">
                      <p className="text-2xl font-bold text-orange-600">
                        {franchise.stats.totalSessions || 0}
                      </p>
                      <p className="text-xs text-gray-600">Total Sessions</p>
                    </div>
                  </div>
                </div>

                {/* Additional Metrics */}
                <div className="border-t my-4" />
                <div>
                  <Label className="text-base font-semibold">Additional Metrics</Label>
                  <div className="grid grid-cols-1 gap-3 mt-3">
                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="text-sm font-medium">Total Chairs</span>
                      <span className="font-bold">{franchise.stats.chairCount || 0}</span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="text-sm font-medium">User Growth</span>
                      <span className={`font-bold ${(franchise.stats.userGrowth || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {(franchise.stats.userGrowth || 0) >= 0 ? '+' : ''}{(franchise.stats.userGrowth || 0).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="text-sm font-medium">Revenue Growth</span>
                      <span className={`font-bold ${(franchise.stats.revenueGrowth || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {(franchise.stats.revenueGrowth || 0) >= 0 ? '+' : ''}{(franchise.stats.revenueGrowth || 0).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                      <span className="text-sm font-medium">Utilization Rate</span>
                      <span className="font-bold">{(franchise.stats.utilizationRate || 0).toFixed(1)}%</span>
                    </div>
                  </div>
                </div>

                {/* Franchise Timeline */}
                <div className="border-t my-4" />
                <div>
                  <Label className="text-base font-semibold">Timeline</Label>
                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Created:</span>
                      <span className="font-medium">
                        {new Date(franchise.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Last Updated:</span>
                      <span className="font-medium">
                        {new Date(franchise.updated_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <MapPin className="h-5 w-5 mr-2" />
                    Locations ({franchise.locations.length})
                  </CardTitle>
                  <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Location
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {franchise.locations.length > 0 ? (
                  <div className="space-y-3">
                    {franchise.locations.map((location) => (
                      <div key={location.id} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{location.name}</p>
                            <p className="text-sm text-gray-500">{location.address}</p>
                            <p className="text-xs text-gray-400">
                              Capacity: {location.capacity} seats
                            </p>
                          </div>
                          <Button variant="ghost" size="sm">
                            <Edit2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No locations added yet</p>
                    <p className="text-xs">Add the first location for this franchise</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Performance Analytics Section */}
        <div className="mt-6">
          <PerformanceTable franchiseId={franchise.id} />
        </div>
      </DialogContent>
    </Dialog>
  )
}