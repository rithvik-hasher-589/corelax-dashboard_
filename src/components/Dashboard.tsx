'use client'

import { useState, useEffect } from 'react'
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
import DashboardStats from './dashboard/DashboardStats'
import RecentActivities from './dashboard/RecentActivities'
import TimePeriodSelector from './dashboard/TimePeriodSelector'
import { TabType } from './SidebarItems'
import { useAuth } from './AuthWrapper'
import { dashboardAnalytics, DashboardStats as StatsType, RecentActivity, TimePeriod } from '@/lib/dashboard-analytics-client'
import Machines from './Machines'
import CommandRunner from './Commands'
import NotificationPage from './NotificationPage'

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('monthly')
  const [stats, setStats] = useState<StatsType | null>(null)
  const [activities, setActivities] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)
  const { profile } = useAuth()

  // Get franchise/location context based on user role
  const getFranchiseContext = () => {
    if (profile?.role === 'master_admin') {
      return { franchiseId: undefined, locationId: undefined }
    }
    return { 
      franchiseId: profile?.franchise_id || undefined,
      locationId: undefined // TODO: Add location selection for staff
    }
  }

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const { franchiseId, locationId } = getFranchiseContext()
      
      const [statsData, activitiesData] = await Promise.all([
        dashboardAnalytics.getDashboardStats(franchiseId, locationId, timePeriod),
        dashboardAnalytics.getRecentActivities(franchiseId, locationId, 10)
      ])
      
      setStats(statsData)
      setActivities(activitiesData)
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
      setStats(null)
      setActivities([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (profile && activeTab === 'overview') {
      loadDashboardData()
    }
  }, [profile, timePeriod, activeTab])

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
                <p className="text-gray-600 mt-2">
                  Welcome {profile?.name || 'User'} - {profile?.role === 'master_admin' ? 'Master Admin' : 
                    profile?.role === 'franchisee' ? 'Franchisee' : 
                    profile?.role === 'staff' ? 'Staff Member' : 'User'}
                </p>
              </div>
              <TimePeriodSelector 
                selectedPeriod={timePeriod} 
                onPeriodChange={setTimePeriod} 
              />
            </div>
            
            <DashboardStats stats={stats} loading={loading} selectedPeriod={timePeriod} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RecentActivities activities={activities} loading={loading} />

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
      case 'machines':
        return <Machines/>
      case 'commands':
        return <CommandRunner/>
      case 'notifications':
        return <NotificationPage />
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