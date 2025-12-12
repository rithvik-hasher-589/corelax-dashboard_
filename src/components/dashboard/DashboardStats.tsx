'use client'

import { Users, CreditCard, Settings } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DashboardStats as StatsType, TimePeriod } from '@/lib/dashboard-analytics-client'
import { useEffect, useState } from 'react'
import { getUsers } from '@/lib/users'
import { error } from 'console'
import { getPayments } from '@/lib/payments'
import { Payment } from '@/types'
import { set } from 'zod'

interface DashboardStatsProps {
  stats: StatsType | null
  loading: boolean
  selectedPeriod: TimePeriod
}
interface PaymentWithUser extends Payment {
  users: { name: string; email: string }
}
interface Session {
  id: string
  user_id: string
  machine_id: string
  start_time: string
  end_time?: string | null
  duration_minutes?: number | null
  status: 'active' | 'completed' | 'cancelled' | 'expired' | 'error'
  profiles?: { name: string; email: string }
  machines?: { chair_number?: number; chair_type?: string; machine_number?: number }
}
export default function DashboardStats({ stats, loading, selectedPeriod }: DashboardStatsProps) {
  const [users,setUsers] = useState<number>(0);
  const[revenue,setRevenue] = useState<number>(0);
  
  const[sessionsToday,setSessionsToday] = useState<number>(0);
  const[chairUtilization,setChairUtilization] = useState<{occupied:number; total:number; percentage:number}>({occupied:0,total:0,percentage:0});
  // if (loading) {
  //   return (
  //     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  //       {[...Array(4)].map((_, i) => (
  //         <Card key={i} className="animate-pulse">
  //           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
  //             <div className="h-4 bg-gray-200 rounded w-24"></div>
  //             <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
  //           </CardHeader>
  //           <CardContent>
  //             <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
  //             <div className="h-4 bg-gray-200 rounded w-32"></div>
  //           </CardContent>
  //         </Card>
  //       ))}
  //     </div>
  //   )
  // }
  useEffect(() => {
    loadUsers();
    loadRevenue();
    loadSessionsToday();
  },[])
  const loadUsers = async () => {
    try {
      const response = await getUsers();
      setUsers(response.length);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
     // Replace with actual API call
  }
  const loadRevenue = async()=>{
    try {
      const response = (await getPayments()) as PaymentWithUser[];
    const totalRevenue = response.reduce((sum, payment) => sum + payment.amount, 0);
    setRevenue(totalRevenue);
    } catch (error) {
      console.error('Error fetching payments:', error);
    }
    
  }
  const loadSessionsToday = async()=>{
    try {
      const response = await fetch('/api/sessions')
    const data = await response.json();
    const sessions: Session[] = data.sessions;
  
    const todaySessions = sessions.filter((s:any) => 
    new Date(s.start_time).toDateString() === new Date().toDateString()
  ).length;
  setSessionsToday(todaySessions)
    } catch (error) {
      console.error('Error fetching sessions:', error)
    }
    
  }
  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <p className="text-gray-500">Unable to load dashboard statistics</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const formatChangePercent = (percent: number, isSessionsToday = false) => {
    const isPositive = percent >= 0
    const color = isPositive ? 'text-green-600' : 'text-red-600'
    const arrow = isPositive ? '↗' : '↘'
    
    // Get appropriate comparison text based on period and metric type
    const getComparisonText = () => {
      if (isSessionsToday) {
        return 'from yesterday'
      }
      
      switch (selectedPeriod) {
        case 'monthly':
          return 'from last month'
        case 'quarterly':
          return 'from last quarter'
        case 'yearly':
          return 'from last year'
        default:
          return 'from last period'
      }
    }
    
    return (
      <p className={`text-xs ${color} flex items-center mt-1`}>
        <span className="mr-1">{arrow}</span>
        {isPositive ? '+' : ''}{percent.toFixed(1)}% {getComparisonText()}
      </p>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-700">Total Users</CardTitle>
          <div className="p-2 bg-blue-100 rounded-lg">
            <Users className="h-4 w-4 text-blue-600" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900">
            {users}
          </div>
          {formatChangePercent(stats.totalUsers.changePercent)}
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
          <div className="text-2xl font-bold text-gray-900">
            ${revenue}
          </div>
          {formatChangePercent(stats.revenue.changePercent)}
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
          <div className="text-2xl font-bold text-gray-900">
            {sessionsToday}
          </div>
          {formatChangePercent(stats.sessionsToday.changePercent, true)}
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
          <div className="text-2xl font-bold text-gray-900">
            {stats.chairUtilization.occupied}/{stats.chairUtilization.total}
          </div>
          <p className="text-xs text-yellow-600 flex items-center mt-1">
            <span className="mr-1">●</span>{stats.chairUtilization.percentage}% utilization
          </p>
        </CardContent>
      </Card>
    </div>
  )
}