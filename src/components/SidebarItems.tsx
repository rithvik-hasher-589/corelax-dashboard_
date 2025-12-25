'use client'

import { FC } from 'react'
import { Users, CreditCard, Settings, Home, Armchair, Clock, MapPin, Crown, Building2, Terminal, Monitor, Bell } from 'lucide-react'
import { useAuth } from './AuthWrapper'
import { UserRole } from '@/types'

interface SidebarItemsProps {
  sidebarOpen: boolean
  activeTab: TabType
  setActiveTab: (tab: TabType) => void
}

export type TabType = 'overview' | 'franchises' | 'users' | 'payments' | 'chairs' | 'sessions' | 'locations' | 'membership-plans' | 'settings' | 'machines' | 'commands' | 'monitoring' | 'notifications'

const getSidebarItemsForRole = (role: UserRole) => {
  const baseItems = [
    { name: 'Overview', icon: Home, id: 'overview' as TabType }
  ]

  switch (role) {
    case 'master_admin':
      return [
        ...baseItems,
        { name: 'Franchises', icon: Building2, id: 'franchises' as TabType },
        { name: 'Users', icon: Users, id: 'users' as TabType },
        { name: 'Payments', icon: CreditCard, id: 'payments' as TabType },
        { name: 'Locations', icon: MapPin, id: 'locations' as TabType },
        { name: 'Sessions', icon: Clock, id: 'sessions' as TabType },
        { name: 'Membership Plans', icon: Crown, id: 'membership-plans' as TabType },
        { name: 'Machines', icon: Armchair, id: 'machines' as TabType },
        { name: 'Settings', icon: Settings, id: 'settings' as TabType },
        { name: 'Commands', icon: Terminal, id: 'commands' as TabType },
        // { name: 'Monitoring', icon: Monitor, id: 'monitoring' as TabType },
        { name:'Notifications', icon: Bell, id: 'notifications' as TabType },
      ]
    
    case 'franchisee':
      return [
        ...baseItems,
        { name: 'Users', icon: Users, id: 'users' as TabType },
        { name: 'Payments', icon: CreditCard, id: 'payments' as TabType },
        { name: 'Chairs', icon: Armchair, id: 'chairs' as TabType },
        { name: 'Sessions', icon: Clock, id: 'sessions' as TabType },
        { name: 'Locations', icon: MapPin, id: 'locations' as TabType },
        { name: 'Settings', icon: Settings, id: 'settings' as TabType },
        { name: 'Commands', icon: Terminal, id: 'commands' as TabType },

      ]
    
    case 'staff':
      return [
        ...baseItems,
        { name: 'Chairs', icon: Armchair, id: 'chairs' as TabType },
        { name: 'Sessions', icon: Clock, id: 'sessions' as TabType },
        { name: 'Settings', icon: Settings, id: 'settings' as TabType },
      ]
    
    default:
      return baseItems
  }
}

const SidebarItems: FC<SidebarItemsProps> = ({ sidebarOpen, activeTab, setActiveTab }) => {
  const { profile } = useAuth()
  
  if (!profile) return null
  
  const sidebarItems = getSidebarItemsForRole(profile.role)
  return (
    <nav className="mt-8 flex-1">
      {sidebarItems.map((item) => {
        const Icon = item.icon
        const isActive = activeTab === item.id
        
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center px-4 py-3 text-left hover:bg-gray-100 transition-colors ${
              isActive ? 'bg-blue-50 border-r-2 border-blue-500 text-blue-600' : 'text-gray-600'
            }`}
            title={!sidebarOpen ? item.name : undefined}
          >
            <Icon className={`h-5 w-5 ${isActive ? 'text-blue-600' : 'text-gray-500'}`} />
            {sidebarOpen && <span className="ml-3">{item.name}</span>}
          </button>
        )
      })}
    </nav>
  )
}

export default SidebarItems