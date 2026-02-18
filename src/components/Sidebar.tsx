'use client'

import { FC } from 'react'
import Image from 'next/image'
import SidebarItems, { TabType } from './SidebarItems'
import { Button } from '@/components/ui/button'
import { LogOut } from 'lucide-react'
import { signOut } from '@/app/login/logout'

interface SidebarProps {
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  activeTab: TabType
  setActiveTab: (tab: TabType) => void
}

const Sidebar: FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen, activeTab, setActiveTab }) => {
  return (
    <div className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-white shadow-lg transition-all duration-300 h-screen flex flex-col`}>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className={`flex items-center ${!sidebarOpen && 'hidden'}`}>
            <Image
              src="/assets/corelax_text.png"
              alt="Corelax"
              width={160}
              height={32}
              className="h-8 w-auto object-contain"
              priority
            />
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="h-8 w-8 p-0"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </Button>
        </div>
      </div>

      <SidebarItems 
        sidebarOpen={sidebarOpen} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />
      
      {/* Logout Button */}
      <div className="p-4 border-t">
        <form action={signOut}>
          <Button
            type="submit"
            variant="ghost"
            className={`w-full flex items-center justify-start px-0 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 transition-colors ${
              !sidebarOpen && 'px-0 justify-center'
            }`}
            title={!sidebarOpen ? 'Logout' : undefined}
          >
            <LogOut className="h-5 w-5" />
            {sidebarOpen && <span className="ml-3">Logout</span>}
          </Button>
        </form>
      </div>
    </div>
  )
}

export default Sidebar