'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Download, Search, TrendingUp, TrendingDown, Calendar, Building2, Filter, BarChart3, TableIcon } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { useAuth } from '@/components/AuthWrapper'

interface FranchisePerformance {
  franchise_id: string
  franchise_name: string
  owner_name: string
  status: string
  commission_type: 'percentage' | 'fixed'
  commission_rate?: number
  commission_fixed_amount?: number
  location_count: number
  monthly_data: MonthlyPerformanceData[]
  total_revenue: number
  total_commission: number
  avg_monthly_revenue: number
  growth_rate: number
}

interface MonthlyPerformanceData {
  year: number
  month: number
  total_revenue_cents: number
  commission_cents: number
  total_sessions: number
  unique_users: number
  location_count: number
}

export default function FranchisePerformanceDashboard() {
  const { profile } = useAuth()
  const [performanceData, setPerformanceData] = useState<FranchisePerformance[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [periodMonths, setPeriodMonths] = useState(12)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('total_revenue')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [viewMode, setViewMode] = useState<'table' | 'chart'>('table')

  useEffect(() => {
    if (profile?.role === 'master_admin') {
      fetchPerformanceData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, periodMonths])

  const fetchPerformanceData = async () => {
    try {
      setLoading(true)
      console.log('Fetching performance data for', periodMonths, 'months')
      const response = await fetch(`/api/franchise/performance/all?months=${periodMonths}`)
      console.log('Response status:', response.status)
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('Response error:', errorText)
        throw new Error(`Failed to fetch performance data: ${response.status}`)
      }
      
      const data = await response.json()
      console.log('Performance data received:', data)
      setPerformanceData(data.franchises || [])
    } catch (error) {
      console.error('Error fetching performance data:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredAndSortedData = performanceData
    .filter(franchise => {
      const matchesSearch = franchise.franchise_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           franchise.owner_name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'all' || franchise.status === statusFilter
      return matchesSearch && matchesStatus
    })
    .sort((a, b) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let aValue: any, bValue: any
      
      switch (sortBy) {
        case 'franchise_name':
          aValue = a.franchise_name
          bValue = b.franchise_name
          break
        case 'total_revenue':
          aValue = a.total_revenue
          bValue = b.total_revenue
          break
        case 'total_commission':
          aValue = a.total_commission
          bValue = b.total_commission
          break
        case 'growth_rate':
          aValue = a.growth_rate
          bValue = b.growth_rate
          break
        case 'location_count':
          aValue = a.location_count
          bValue = b.location_count
          break
        default:
          aValue = a.total_revenue
          bValue = b.total_revenue
      }

      if (typeof aValue === 'string') {
        return sortOrder === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue)
      }
      
      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue
    })

  const formatCurrency = (cents: number) => {
    return `¥${(cents / 100).toLocaleString()}`
  }

  const getGrowthBadge = (growthRate: number) => {
    if (growthRate > 0) {
      return (
        <Badge className="bg-green-100 text-green-800">
          <TrendingUp className="h-3 w-3 mr-1" />
          +{growthRate.toFixed(1)}%
        </Badge>
      )
    } else if (growthRate < 0) {
      return (
        <Badge className="bg-red-100 text-red-800">
          <TrendingDown className="h-3 w-3 mr-1" />
          {growthRate.toFixed(1)}%
        </Badge>
      )
    }
    return (
      <Badge variant="secondary">
        0.0%
      </Badge>
    )
  }

  const getCommissionDisplay = (franchise: FranchisePerformance) => {
    if (franchise.commission_type === 'percentage') {
      return `${((franchise.commission_rate || 0) * 100).toFixed(1)}%`
    } else {
      return `¥${((franchise.commission_fixed_amount || 0) / 100).toLocaleString()}/mo`
    }
  }

  const exportToCSV = async (franchiseId?: string) => {
    try {
      const url = franchiseId 
        ? `/api/franchise/${franchiseId}/export?months=${periodMonths}`
        : `/api/franchise/export/all?months=${periodMonths}`
      
      const response = await fetch(url)
      if (!response.ok) throw new Error('Failed to export data')
      
      const blob = await response.blob()
      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      
      const filename = franchiseId 
        ? `franchise-${franchiseId}-performance-${periodMonths}months.csv`
        : `all-franchises-performance-${periodMonths}months.csv`
      
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(downloadUrl)
    } catch (error) {
      console.error('Error exporting data:', error)
    }
  }

  const prepareChartData = () => {
    if (!performanceData.length) return []

    // Get all unique months from the data
    const allMonthsSet = new Set<string>()
    performanceData.forEach(franchise => {
      franchise.monthly_data.forEach(monthData => {
        const monthKey = `${monthData.year}-${monthData.month.toString().padStart(2, '0')}`
        allMonthsSet.add(monthKey)
      })
    })

    const sortedMonths = Array.from(allMonthsSet).sort()

    // Prepare chart data
    return sortedMonths.map(monthKey => {
      const [year, month] = monthKey.split('-')
      const monthName = new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-US', { 
        month: 'short',
        year: '2-digit'
      })

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const dataPoint: any = {
        month: monthName,
        monthKey: monthKey,
        total_revenue: 0,
        total_commission: 0,
        total_sessions: 0,
        total_users: 0
      }

      // Add data for top performing franchises
      filteredAndSortedData.slice(0, 5).forEach(franchise => {
        const monthData = franchise.monthly_data.find(data => 
          `${data.year}-${data.month.toString().padStart(2, '0')}` === monthKey
        )
        
        if (monthData) {
          dataPoint[`${franchise.franchise_name}_revenue`] = monthData.total_revenue_cents / 100
          dataPoint[`${franchise.franchise_name}_commission`] = monthData.commission_cents / 100
        } else {
          dataPoint[`${franchise.franchise_name}_revenue`] = 0
          dataPoint[`${franchise.franchise_name}_commission`] = 0
        }

        // Add to totals
        if (monthData) {
          dataPoint.total_revenue += monthData.total_revenue_cents / 100
          dataPoint.total_commission += monthData.commission_cents / 100
          dataPoint.total_sessions += monthData.total_sessions || 0
          dataPoint.total_users += monthData.unique_users || 0
        }
      })

      return dataPoint
    }).reverse() // Show oldest to newest for chart
  }

  const getChartColors = () => [
    '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1'
  ]

  if (profile?.role !== 'master_admin') {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-gray-500">Access denied. Master admin privileges required.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Building2 className="h-6 w-6 mr-2" />
              Franchise Performance Dashboard
            </CardTitle>
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
                <Button
                  variant={viewMode === 'table' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('table')}
                  className="h-8"
                >
                  <TableIcon className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'chart' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('chart')}
                  className="h-8"
                >
                  <BarChart3 className="h-4 w-4" />
                </Button>
              </div>
              <Button onClick={() => exportToCSV()} className="flex items-center">
                <Download className="h-4 w-4 mr-2" />
                Export All to CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Filters and Controls */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search franchises..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={periodMonths.toString()} onValueChange={(value) => setPeriodMonths(parseInt(value))}>
              <SelectTrigger className="w-40">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="3">3 Months</SelectItem>
                <SelectItem value="6">6 Months</SelectItem>
                <SelectItem value="12">12 Months</SelectItem>
                <SelectItem value="24">24 Months</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-32">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="franchise_name">Name</SelectItem>
                <SelectItem value="total_revenue">Revenue</SelectItem>
                <SelectItem value="total_commission">Commission</SelectItem>
                <SelectItem value="growth_rate">Growth</SelectItem>
                <SelectItem value="location_count">Locations</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </Button>
          </div>

          {/* Performance Content */}
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin h-8 w-8 border-b-2 border-blue-600 rounded-full"></div>
              <span className="ml-3">Loading performance data...</span>
            </div>
          ) : viewMode === 'chart' ? (
            // Chart View
            <div className="space-y-6">
              {/* Show message if no meaningful chart data */}
              {filteredAndSortedData.length > 0 && 
               filteredAndSortedData.every(f => f.total_revenue === 0) && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                  <BarChart3 className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                  <h3 className="text-blue-800 font-medium text-lg mb-2">Charts Ready for Data</h3>
                  <p className="text-blue-600">
                    Once your franchises start processing payments and sessions, beautiful charts will appear here showing:
                  </p>
                  <ul className="text-blue-600 text-sm mt-2 space-y-1">
                    <li>• Revenue trends over time</li>
                    <li>• Commission comparison across franchises</li>
                    <li>• Industry performance metrics</li>
                  </ul>
                </div>
              )}
              {/* Charts - only show if there's meaningful data */}
              {filteredAndSortedData.some(f => f.total_revenue > 0) && (
                <>
                  {/* Revenue Trends Chart */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Revenue Trends - Top 5 Franchises</CardTitle>
                    </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={prepareChartData()}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(value) => `¥${(value / 1000).toFixed(0)}K`} />
                      <Tooltip 
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        formatter={(value: any, name: string) => [
                          `¥${(+value).toLocaleString()}`, 
                          name.replace('_revenue', '').replace('_', ' ')
                        ]}
                        labelFormatter={(label) => `Month: ${label}`}
                      />
                      <Legend />
                      {filteredAndSortedData.slice(0, 5).map((franchise, index) => (
                        <Line
                          key={franchise.franchise_id}
                          type="monotone"
                          dataKey={`${franchise.franchise_name}_revenue`}
                          stroke={getChartColors()[index]}
                          strokeWidth={2}
                          dot={{ r: 4 }}
                          name={franchise.franchise_name}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Commission Trends Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Commission Trends - Top 5 Franchises</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <AreaChart data={prepareChartData()}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(value) => `¥${(value / 1000).toFixed(0)}K`} />
                      <Tooltip 
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        formatter={(value: any, name: string) => [
                          `¥${(+value).toLocaleString()}`, 
                          name.replace('_commission', '').replace('_', ' ')
                        ]}
                        labelFormatter={(label) => `Month: ${label}`}
                      />
                      <Legend />
                      {filteredAndSortedData.slice(0, 5).map((franchise, index) => (
                        <Area
                          key={franchise.franchise_id}
                          type="monotone"
                          dataKey={`${franchise.franchise_name}_commission`}
                          stackId="1"
                          stroke={getChartColors()[index]}
                          fill={getChartColors()[index]}
                          name={franchise.franchise_name}
                        />
                      ))}
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Total Industry Overview */}
              <Card>
                <CardHeader>
                  <CardTitle>Total Industry Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={prepareChartData()}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="revenue" orientation="left" tickFormatter={(value) => `¥${(value / 1000).toFixed(0)}K`} />
                      <YAxis yAxisId="sessions" orientation="right" />
                      <Tooltip 
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        formatter={(value: any, name: string) => {
                          if (name.includes('revenue') || name.includes('commission')) {
                            return [`¥${(+value).toLocaleString()}`, name.replace('total_', '').replace('_', ' ')]
                          }
                          return [value, name.replace('total_', '').replace('_', ' ')]
                        }}
                        labelFormatter={(label) => `Month: ${label}`}
                      />
                      <Legend />
                      <Line yAxisId="revenue" type="monotone" dataKey="total_revenue" stroke="#8884d8" strokeWidth={3} name="Total Revenue" />
                      <Line yAxisId="revenue" type="monotone" dataKey="total_commission" stroke="#82ca9d" strokeWidth={3} name="Total Commission" />
                      <Line yAxisId="sessions" type="monotone" dataKey="total_sessions" stroke="#ffc658" strokeWidth={2} name="Total Sessions" />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
                </>
              )}
            </div>
          ) : (
            // Table View
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Franchise</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Commission</TableHead>
                    <TableHead className="text-center">Locations</TableHead>
                    <TableHead className="text-right">Total Revenue</TableHead>
                    <TableHead className="text-right">Total Commission</TableHead>
                    <TableHead className="text-right">Avg Monthly</TableHead>
                    <TableHead className="text-center">Growth</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedData.map((franchise) => (
                    <TableRow key={franchise.franchise_id}>
                      <TableCell className="font-medium">
                        {franchise.franchise_name}
                      </TableCell>
                      <TableCell>{franchise.owner_name}</TableCell>
                      <TableCell>
                        <Badge 
                          className={
                            franchise.status === 'active' ? 'bg-green-100 text-green-800' :
                            franchise.status === 'inactive' ? 'bg-gray-100 text-gray-800' :
                            franchise.status === 'suspended' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }
                        >
                          {franchise.status.charAt(0).toUpperCase() + franchise.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {getCommissionDisplay(franchise)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary">
                          {franchise.location_count}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(franchise.total_revenue)}
                      </TableCell>
                      <TableCell className="text-right font-medium text-green-600">
                        {formatCurrency(franchise.total_commission)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(franchise.avg_monthly_revenue)}
                      </TableCell>
                      <TableCell className="text-center">
                        {getGrowthBadge(franchise.growth_rate)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => exportToCSV(franchise.franchise_id)}
                        >
                          <Download className="h-3 w-3 mr-1" />
                          CSV
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {filteredAndSortedData.length === 0 && !loading && (
            <div className="text-center py-8 text-gray-500">
              <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No franchises match your current filters</p>
            </div>
          )}

          {/* Show message if all data is zero */}
          {filteredAndSortedData.length > 0 && !loading && 
           filteredAndSortedData.every(f => f.total_revenue === 0) && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
              <div className="flex items-center">
                <Building2 className="h-5 w-5 text-blue-600 mr-2" />
                <div>
                  <p className="text-blue-800 font-medium">No Transaction Data Yet</p>
                  <p className="text-blue-600 text-sm">
                    Charts and analytics will populate once franchise locations start processing payments and sessions.
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}