'use client'

import { useState } from 'react'
import { Users, CreditCard, Settings } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Sidebar from './Sidebar'
import MobileSidebar from './MobileSidebar'
import UserManagement from './UserManagement'
import PaymentManagement from './PaymentManagement'
import ChairGrid from './ChairGrid'
import SessionManagement from './SessionManagement'
import LocationManagement from './LocationManagement'
import MembershipPlanManagement from './MembershipPlanManagement'
import SettingsManagement from './SettingsManagement'
import FranchiseManagement from './FranchiseManagement'
import { TabType } from './SidebarItems'
import { useAuth } from './AuthWrapper'

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const { profile } = useAuth()

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
              <p className="text-gray-600 mt-2">
                Welcome {profile?.name || 'User'} - {profile?.role === 'master_admin' ? 'Master Admin' : 
                  profile?.role === 'franchisee' ? 'Franchisee' : 
                  profile?.role === 'staff' ? 'Staff Member' : 'User'}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-700">Total Users</CardTitle>
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="h-4 w-4 text-blue-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">1,234</div>
                  <p className="text-xs text-green-600 flex items-center mt-1">
                    <span className="mr-1">↗</span>+12% from last month
                  </p>
                </CardContent>
              </Card>
              
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-700">Monthly Revenue</CardTitle>
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CreditCard className="h-4 w-4 text-green-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">¥45,230</div>
                  <p className="text-xs text-green-600 flex items-center mt-1">
                    <span className="mr-1">↗</span>+8% from last month
                  </p>
                </CardContent>
              </Card>
              
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-700">Sessions Today</CardTitle>
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Users className="h-4 w-4 text-purple-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">89</div>
                  <p className="text-xs text-green-600 flex items-center mt-1">
                    <span className="mr-1">↗</span>+15% from yesterday
                  </p>
                </CardContent>
              </Card>
              
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-gray-700">Chair Utilization</CardTitle>
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Settings className="h-4 w-4 text-orange-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-gray-900">12/15</div>
                  <p className="text-xs text-yellow-600 flex items-center mt-1">
                    <span className="mr-1">●</span>80% utilization
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">New user registration</p>
                        <p className="text-xs text-gray-500">2 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Payment received - ¥500</p>
                        <p className="text-xs text-gray-500">5 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Chair maintenance scheduled</p>
                        <p className="text-xs text-gray-500">10 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">Session completed</p>
                        <p className="text-xs text-gray-500">15 minutes ago</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => setActiveTab('users')}
                      className="p-4 text-left rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                    >
                      <div className="flex items-center space-x-2">
                        <Users className="h-5 w-5 text-blue-600" />
                        <span className="font-medium">View Users</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Manage user accounts</p>
                    </button>
                    
                    <button 
                      onClick={() => setActiveTab('chairs')}
                      className="p-4 text-left rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-colors"
                    >
                      <div className="flex items-center space-x-2">
                        <Settings className="h-5 w-5 text-green-600" />
                        <span className="font-medium">Chair Status</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Monitor chair health</p>
                    </button>
                    
                    <button 
                      onClick={() => setActiveTab('payments')}
                      className="p-4 text-left rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-colors"
                    >
                      <div className="flex items-center space-x-2">
                        <CreditCard className="h-5 w-5 text-purple-600" />
                        <span className="font-medium">Payments</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">Track transactions</p>
                    </button>
                    
                    <button 
                      onClick={() => setActiveTab('sessions')}
                      className="p-4 text-left rounded-lg border border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-colors"
                    >
                      <div className="flex items-center space-x-2">
                        <Users className="h-5 w-5 text-orange-600" />
                        <span className="font-medium">Sessions</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">View active sessions</p>
                    </button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Business Intelligence</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">📊</div>
                  <h3 className="text-lg font-medium mb-2">Analytics Coming Soon</h3>
                  <p className="text-gray-600 max-w-md mx-auto">
                    Advanced charts and analytics will be available here to help you understand your business performance better.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )
      case 'franchises':
        return profile?.role === 'master_admin' ? <FranchiseManagement /> : <div>Access Denied</div>
      case 'users':
        return <UserManagement />
      case 'payments':
        return <PaymentManagement />
      case 'chairs':
        return <ChairGrid />
      case 'sessions':
        return <SessionManagement />
      case 'locations':
        return <LocationManagement />
      case 'membership-plans':
        return <MembershipPlanManagement />
      case 'settings':
        return <SettingsManagement />
      default:
        return null
    }
  }

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Mobile Sidebar */}
      <MobileSidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar 
          sidebarOpen={sidebarOpen} 
          setSidebarOpen={setSidebarOpen} 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-4 md:p-8 mt-16 md:mt-0">
          {renderContent()}
        </div>
      </div>
    </div>
  )
}