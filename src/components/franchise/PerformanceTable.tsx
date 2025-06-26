'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { TrendingUp, TrendingDown, Calendar, MapPin, Users, Clock, DollarSign } from 'lucide-react'

interface PerformanceData {
  franchise_id: string
  locations: LocationPerformance[]
  franchise_summary: FranchiseSummary[]
  period_months: number
}

interface LocationPerformance {
  location_id: string
  location_name: string
  location_address: string
  monthly_data: MonthlyData[]
}

interface MonthlyData {
  year: number
  month: number
  total_revenue_cents: number
  commission_cents: number
  total_sessions: number
  unique_users: number
  total_minutes_used: number
  is_current_month?: boolean
}

interface FranchiseSummary {
  year: number
  month: number
  total_revenue_cents: number
  commission_cents: number
  total_sessions: number
  unique_users: number
  total_minutes_used: number
  location_count: number
}

interface PerformanceTableProps {
  franchiseId: string
}

export default function PerformanceTable({ franchiseId }: PerformanceTableProps) {
  const [performanceData, setPerformanceData] = useState<PerformanceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'summary' | 'detailed'>('summary')
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null)

  useEffect(() => {
    const fetchPerformanceData = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/franchise/${franchiseId}/performance?months=12`)
        if (!response.ok) throw new Error('Failed to fetch performance data')
        
        const data = await response.json()
        setPerformanceData(data)
      } catch (error) {
        console.error('Error fetching performance data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPerformanceData()
  }, [franchiseId])

  const formatCurrency = (cents: number) => {
    return `¥${(cents / 100).toLocaleString()}`
  }

  const formatMonth = (year: number, month: number) => {
    return new Date(year, month - 1).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short' 
    })
  }

  const getGrowthTrend = (current: number, previous: number) => {
    if (!previous) return null
    const growth = ((current - previous) / previous) * 100
    return {
      percentage: growth,
      isPositive: growth > 0,
      icon: growth > 0 ? TrendingUp : TrendingDown,
      color: growth > 0 ? 'text-green-600' : 'text-red-600'
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            Performance Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full"></div>
            <span className="ml-3">Loading performance data...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!performanceData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500 text-center py-8">No performance data available</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            Performance Analytics ({performanceData.period_months} months)
          </CardTitle>
          <div className="flex space-x-2">
            <Button
              variant={viewMode === 'summary' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('summary')}
            >
              Summary
            </Button>
            <Button
              variant={viewMode === 'detailed' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('detailed')}
            >
              By Location
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {viewMode === 'summary' ? (
          // Franchise Summary View
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead className="text-right">Revenue</TableHead>
                    <TableHead className="text-right">Commission</TableHead>
                    <TableHead className="text-right">Sessions</TableHead>
                    <TableHead className="text-right">Users</TableHead>
                    <TableHead className="text-right">Hours Used</TableHead>
                    <TableHead className="text-center">Locations</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {performanceData.franchise_summary.map((monthData, index) => {
                    const previousMonth = performanceData.franchise_summary[index + 1]
                    const revenueTrend = previousMonth ? getGrowthTrend(
                      monthData.total_revenue_cents,
                      previousMonth.total_revenue_cents
                    ) : null
                    
                    return (
                      <TableRow key={`${monthData.year}-${monthData.month}`}>
                        <TableCell className="font-medium">
                          {formatMonth(monthData.year, monthData.month)}
                          {index === 0 && (
                            <Badge variant="outline" className="ml-2 text-xs">
                              Current
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <span className="font-medium">
                              {formatCurrency(monthData.total_revenue_cents)}
                            </span>
                            {revenueTrend && (
                              <div className={`flex items-center ${revenueTrend.color}`}>
                                <revenueTrend.icon className="h-3 w-3" />
                                <span className="text-xs ml-1">
                                  {Math.abs(revenueTrend.percentage).toFixed(1)}%
                                </span>
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(monthData.commission_cents)}
                        </TableCell>
                        <TableCell className="text-right">
                          {monthData.total_sessions.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right">
                          {monthData.unique_users.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right">
                          {Math.round(monthData.total_minutes_used / 60).toLocaleString()}h
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary">
                            {monthData.location_count}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        ) : (
          // Detailed Location View
          <div className="space-y-6">
            {/* Location Selector */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedLocation === null ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedLocation(null)}
              >
                All Locations
              </Button>
              {performanceData.locations.map((location) => (
                <Button
                  key={location.location_id}
                  variant={selectedLocation === location.location_id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedLocation(location.location_id)}
                >
                  <MapPin className="h-3 w-3 mr-1" />
                  {location.location_name}
                </Button>
              ))}
            </div>

            {/* Location Performance Tables */}
            {performanceData.locations
              .filter(location => selectedLocation === null || location.location_id === selectedLocation)
              .map((location) => (
                <div key={location.location_id} className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-semibold text-lg">{location.location_name}</h4>
                    <Badge variant="outline">{location.location_address}</Badge>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Month</TableHead>
                          <TableHead className="text-right">Revenue</TableHead>
                          <TableHead className="text-right">Commission</TableHead>
                          <TableHead className="text-right">Sessions</TableHead>
                          <TableHead className="text-right">Users</TableHead>
                          <TableHead className="text-right">Hours Used</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {location.monthly_data.map((monthData, index) => {
                          const previousMonth = location.monthly_data[index + 1]
                          const revenueTrend = previousMonth ? getGrowthTrend(
                            monthData.total_revenue_cents,
                            previousMonth.total_revenue_cents
                          ) : null

                          return (
                            <TableRow 
                              key={`${monthData.year}-${monthData.month}`}
                              className={monthData.is_current_month ? 'bg-blue-50' : ''}
                            >
                              <TableCell className="font-medium">
                                {formatMonth(monthData.year, monthData.month)}
                                {monthData.is_current_month && (
                                  <Badge variant="outline" className="ml-2 text-xs">
                                    Live
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end space-x-2">
                                  <span className="font-medium">
                                    {formatCurrency(monthData.total_revenue_cents)}
                                  </span>
                                  {revenueTrend && (
                                    <div className={`flex items-center ${revenueTrend.color}`}>
                                      <revenueTrend.icon className="h-3 w-3" />
                                      <span className="text-xs ml-1">
                                        {Math.abs(revenueTrend.percentage).toFixed(1)}%
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                {formatCurrency(monthData.commission_cents)}
                              </TableCell>
                              <TableCell className="text-right">
                                {monthData.total_sessions.toLocaleString()}
                              </TableCell>
                              <TableCell className="text-right">
                                {monthData.unique_users.toLocaleString()}
                              </TableCell>
                              <TableCell className="text-right">
                                {Math.round(monthData.total_minutes_used / 60).toLocaleString()}h
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}