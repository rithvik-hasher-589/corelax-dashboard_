'use client'

import { useState, useEffect } from 'react'
import { User } from '@/types'
import { getUsersForCurrentUser, exportAllUsersCSV, getUsers } from '@/lib/users'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Search, Plus, Eye, Download } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import UserDetailsModal from '@/components/user/UserDetailsModal'
import AuthWrapper from '@/components/AuthWrapper'

function UserManagementContent() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      const data = await getUsers()
      console.log('Loaded users:', data)
      setUsers(data)
    } catch (error) {
      console.error('Error loading users:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewUser = (user: User) => {
    setSelectedUser(user)
    setIsModalOpen(true)
  }

  const handleModalSuccess = () => {
    loadUsers() // Reload users after update/delete
  }

  const handleExportAllCSV = async () => {
    setIsExporting(true)
    try {
      const csvContent = await exportAllUsersCSV()
      
      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `all_users_usage_report_${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)

      toast({
        title: 'Export Complete',
        description: 'All users usage report has been downloaded successfully.',
      })
    } catch (error) {
      console.error('Error exporting CSV:', error)
      toast({
        title: 'Export Failed',
        description: 'Failed to export user data. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsExporting(false)
    }
  }

  // const filteredUsers = users.filter(user =>
  //   user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //   (user.phone && user.phone.toLowerCase().includes(searchTerm.toLowerCase()))
  // )
const filteredUsers = users.filter((user) => {
  const search = searchTerm.toLowerCase()

  const name = typeof user.name === 'string' ? user.name.toLowerCase() : ''
  const phone = typeof user.phone === 'string' ? user.phone.toLowerCase() : ''

  return name.includes(search) || phone.includes(search)
})

  const getMembershipBadgeVariant = (type: string | null) => {
    switch (type) {
      case 'vip': return 'default'
      case 'premium': return 'secondary'
      case 'basic': return 'outline'
      default: return 'outline'
    }
  }


  if (loading) {
    return <div className="flex justify-center p-8">Loading users...</div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Customer Management
          <div className="flex space-x-2">
            <Button 
              variant="outline"
              onClick={handleExportAllCSV}
              disabled={isExporting}
            >
              <Download className="w-4 h-4 mr-2" />
              {isExporting ? 'Exporting...' : 'Export All CSV'}
            </Button>
            <Button className="bg-blue-600 text-white hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Add User
            </Button>
          </div>
        </CardTitle>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search customers by name or phone..."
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
              <TableHead>Phone</TableHead>
              <TableHead>Membership</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user) => (
              <TableRow key={user.user_id}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{user.phone || 'Not provided'}</TableCell>
                <TableCell>
                  <Badge variant={getMembershipBadgeVariant(user.membership_type)}>
                    {user.membership_type || 'basic'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={user.is_approved ? 'default' : 'destructive'}>
                    {user.is_approved ? 'Approved' : 'Pending'}
                  </Badge>
                </TableCell>
                <TableCell>
                  {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown'}
                </TableCell>
                <TableCell>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handleViewUser(user)}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View Details
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
      
      <UserDetailsModal
        user={selectedUser}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSuccess={handleModalSuccess}
      />
    </Card>
  )
}

export default function UserManagement() {
  return (
    <AuthWrapper allowedRoles={['master_admin', 'franchisee']}>
      <UserManagementContent />
    </AuthWrapper>
  )
}