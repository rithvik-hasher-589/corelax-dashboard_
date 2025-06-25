'use client'

import { Users, CreditCard, Settings } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DashboardStats as StatsType, TimePeriod } from '@/lib/dashboard-analytics-client'

interface DashboardStatsProps {
  stats: StatsType | null
  loading: boolean
  selectedPeriod: TimePeriod
}

export default function DashboardStats({ stats, loading, selectedPeriod }: DashboardStatsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-gray-200 rounded w-24"></div>
              <div className="w-8 h-8 bg-gray-200 rounded-lg"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-32"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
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
            {stats.totalUsers.current.toLocaleString()}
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
            ¥{stats.revenue.current.toLocaleString()}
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
            {stats.sessionsToday.current}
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