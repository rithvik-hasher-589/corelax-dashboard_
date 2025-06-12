'use client'

import { useState } from 'react'
import { Users, CreditCard, Settings, Home, Menu, Armchair, Clock, MapPin, Crown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import UserManagement from './UserManagement'
import PaymentManagement from './PaymentManagement'
import ChairGrid from './ChairGrid'
import SessionManagement from './SessionManagement'
import LocationManagement from './LocationManagement'
import MembershipPlanManagement from './MembershipPlanManagement'
import SettingsManagement from './SettingsManagement'

type TabType = 'overview' | 'users' | 'payments' | 'chairs' | 'sessions' | 'locations' | 'membership-plans' | 'settings'

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabType>('overview')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const navigation = [
    { name: 'Overview', icon: Home, id: 'overview' as TabType },
    { name: 'Users', icon: Users, id: 'users' as TabType },
    { name: 'Payments', icon: CreditCard, id: 'payments' as TabType },
    { name: 'Chairs', icon: Armchair, id: 'chairs' as TabType },
    { name: 'Sessions', icon: Clock, id: 'sessions' as TabType },
    { name: 'Locations', icon: MapPin, id: 'locations' as TabType },
    { name: 'Membership Plans', icon: Crown, id: 'membership-plans' as TabType },
    { name: 'Settings', icon: Settings, id: 'settings' as TabType },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1,234</div>
                  <p className="text-xs text-muted-foreground">+12% from last month</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$12,345</div>
                  <p className="text-xs text-muted-foreground">+8% from last month</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Sessions Today</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">89</div>
                  <p className="text-xs text-muted-foreground">+15% from yesterday</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Chairs</CardTitle>
                  <Settings className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">12/15</div>
                  <p className="text-xs text-muted-foreground">80% utilization</p>
                </CardContent>
              </Card>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Welcome to Corelax Dashboard</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Manage your 24-hour unmanned massage chair shop. Monitor users, track payments, 
                  and oversee your business operations from this central dashboard.
                </p>
              </CardContent>
            </Card>
          </div>
        )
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
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-white shadow-lg transition-width duration-300`}>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <h1 className={`font-bold text-xl text-gray-800 ${!sidebarOpen && 'hidden'}`}>
              Corelax
            </h1>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <nav className="mt-8">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center px-4 py-3 text-left hover:bg-gray-100 transition-colors ${
                  activeTab === item.id ? 'bg-blue-50 border-r-2 border-blue-500 text-blue-600' : 'text-gray-600'
                }`}
              >
                <Icon className="h-5 w-5" />
                {sidebarOpen && <span className="ml-3">{item.name}</span>}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          {renderContent()}
        </div>
      </div>
    </div>
  )
}