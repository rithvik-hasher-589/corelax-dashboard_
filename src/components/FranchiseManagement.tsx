'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Search, Plus, Building2, Users, DollarSign } from 'lucide-react'
import { Franchise } from '@/types'

export default function FranchiseManagement() {
  const [franchises, setFranchises] = useState<Franchise[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadFranchises()
  }, [])

  const loadFranchises = async () => {
    setLoading(true)
    try {
      // Mock data for now - replace with actual API call
      const mockFranchises: Franchise[] = [
        {
          id: '11111111-1111-1111-1111-111111111111',
          name: 'Tokyo Central',
          owner_name: 'Yamada Taro',
          contact_email: 'yamada@tokyo-central.com',
          contact_phone: '+81-3-1234-5678',
          contract_start: '2024-01-01',
          contract_end: null,
          commission_rate: 0.12,
          status: 'active',
          address: '1-1-1 Shibuya, Tokyo',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-01T00:00:00Z'
        },
        {
          id: '22222222-2222-2222-2222-222222222222',
          name: 'Osaka Branch',
          owner_name: 'Tanaka Hanako',
          contact_email: 'tanaka@osaka-branch.com',
          contact_phone: '+81-6-8765-4321',
          contract_start: '2024-02-01',
          contract_end: null,
          commission_rate: 0.10,
          status: 'active',
          address: '3-3-3 Namba, Osaka',
          created_at: '2024-02-01T00:00:00Z',
          updated_at: '2024-02-01T00:00:00Z'
        }
      ]
      setFranchises(mockFranchises)
    } catch (error) {
      console.error('Error loading franchises:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredFranchises = franchises.filter(franchise =>
    franchise.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    franchise.owner_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    franchise.contact_email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getStatusBadge = (status: string) => {
    const statusColors = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800',
      suspended: 'bg-yellow-100 text-yellow-800',
      terminated: 'bg-red-100 text-red-800'
    }
    return (
      <Badge className={statusColors[status as keyof typeof statusColors] || statusColors.inactive}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Franchise Management</h1>
          <p className="text-gray-600 mt-2">Manage all franchise locations and owners</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Add Franchise
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-700">Total Franchises</CardTitle>
            <div className="p-2 bg-blue-100 rounded-lg">
              <Building2 className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{franchises.length}</div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <span className="mr-1">↗</span>+2 this month
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-700">Active Franchises</CardTitle>
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {franchises.filter(f => f.status === 'active').length}
            </div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <span className="mr-1">●</span>All operational
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-700">Total Revenue</CardTitle>
            <div className="p-2 bg-yellow-100 rounded-lg">
              <DollarSign className="h-4 w-4 text-yellow-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">¥2,450,000</div>
            <p className="text-xs text-green-600 flex items-center mt-1">
              <span className="mr-1">↗</span>+18% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Franchise Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search franchises by name, owner, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Franchise Name</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Commission Rate</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFranchises.map((franchise) => (
                  <TableRow key={franchise.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{franchise.name}</div>
                        <div className="text-sm text-gray-500">{franchise.address}</div>
                      </div>
                    </TableCell>
                    <TableCell>{franchise.owner_name}</TableCell>
                    <TableCell>
                      <div>
                        <div className="text-sm">{franchise.contact_email}</div>
                        <div className="text-sm text-gray-500">{franchise.contact_phone}</div>
                      </div>
                    </TableCell>
                    <TableCell>{(franchise.commission_rate * 100).toFixed(1)}%</TableCell>
                    <TableCell>{getStatusBadge(franchise.status)}</TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          Edit
                        </Button>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}