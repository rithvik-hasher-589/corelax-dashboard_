'use client'

import { FC } from 'react'
import Image from 'next/image'
import { Menu, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import SidebarItems, { TabType } from './SidebarItems'
import { signOut } from '@/app/login/logout'

interface MobileSidebarProps {
  activeTab: TabType
  setActiveTab: (tab: TabType) => void
}

const MobileSidebar: FC<MobileSidebarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className="md:hidden p-4 h-16 flex items-center justify-between shadow-sm bg-white">
      <Image
        src="/assets/corelax_text.png"
        alt="Corelax"
        width={160}
        height={32}
        className="h-8 w-auto object-contain"
        priority
      />
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Menu className="h-4 w-4" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-64">
          <div className="h-screen flex flex-col bg-white">
            <div className="p-4">
              <Image
                src="/assets/corelax_text.png"
                alt="Corelax"
                width={160}
                height={32}
                className="h-8 w-auto object-contain"
                priority
              />
            </div>
            <SidebarItems 
              sidebarOpen={true} 
              activeTab={activeTab} 
              setActiveTab={setActiveTab} 
            />
            
            {/* Logout Button */}
            <div className="p-4 border-t mt-auto">
              <form action={signOut}>
                <Button
                  type="submit"
                  variant="ghost"
                  className="w-full flex items-center justify-start px-0 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="h-5 w-5" />
                  <span className="ml-3">Logout</span>
                </Button>
              </form>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default MobileSidebar