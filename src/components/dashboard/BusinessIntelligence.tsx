'use client'

import { useState, useEffect } from 'react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  AreaChart,
  Area
} from 'recharts'
import { ArrowLeft, BarChart3, Clock, Loader2, Info } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { dashboardAnalytics, WeeklyAnalyticsData, HourlyAnalyticsData } from '@/lib/dashboard-analytics-client'

interface BusinessIntelligenceProps {
  franchiseId?: string
  locationId?: string
}

export default function BusinessIntelligence({ franchiseId, locationId }: BusinessIntelligenceProps) {
  const [view, setView] = useState<'weekly' | 'hourly'>('weekly')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedDayName, setSelectedDayName] = useState<string | null>(null)
  const [weeklyData, setWeeklyData] = useState<WeeklyAnalyticsData[]>([])
  const [hourlyData, setHourlyData] = useState<HourlyAnalyticsData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [machineType, setMachineType] = useState<string>('all')

  const loadWeeklyData = async () => {
    try {
      setLoading(true)
      setError(null)
      // Reset to weekly view when filter changes
      if (view === 'hourly') {
        setView('weekly')
        setSelectedDate(null)
        setSelectedDayName(null)
      }
      const data = await dashboardAnalytics.getWeeklyAnalytics(franchiseId, locationId, machineType)
      setWeeklyData(data)
    } catch (err) {
      console.error('Failed to load weekly analytics:', err)
      setError('Failed to load usage data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadWeeklyData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [franchiseId, locationId, machineType])

  const loadHourlyData = async (date: string, dayName: string) => {
    try {
      setError(null)
      // Smooth transition: set loading state but don't show overlay immediately
      setLoading(true)
      
      // Small delay to allow smooth transition animation
      await new Promise(resolve => setTimeout(resolve, 150))
      
      const data = await dashboardAnalytics.getHourlyAnalytics(date, franchiseId, locationId, machineType)
      
      // Verify data integrity
      const totalFromData = data.reduce((sum, hour) => sum + hour.count, 0)
      const nonZeroHours = data.filter((h) => h.count > 0)
      console.log(`Hourly data loaded for ${date}: Total sessions: ${totalFromData}, Hours with sessions: ${nonZeroHours.length}`, 
        nonZeroHours.map((h) => `${h.label}: ${h.count}`).join(', '))
      
      setHourlyData(data)
      setSelectedDate(date)
      setSelectedDayName(dayName)
      
      // Smooth view transition
      setTimeout(() => {
        setView('hourly')
        setLoading(false)
      }, 100)
    } catch (err) {
      console.error('Failed to load hourly analytics:', err)
      setError('Failed to load detailed usage')
      setLoading(false)
    }
  }

  const handleBarClick = (data: WeeklyAnalyticsData) => {
    console.log('Bar clicked:', data)
    if (data && data.date) {
      loadHourlyData(data.date, data.day)
    } else {
      console.error('Invalid data structure on bar click:', data)
    }
  }

  const goBack = () => {
    setView('weekly')
    setSelectedDate(null)
    setSelectedDayName(null)
  }

  if (loading && weeklyData.length === 0) {
    return (
      <Card className="bg-white/80 backdrop-blur-md border border-gray-200 shadow-sm overflow-hidden min-h-[400px] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Analyzing real session data...</p>
        </div>
      </Card>
    )
  }

  return (
    <Card className="bg-white/80 backdrop-blur-md border border-gray-200 shadow-sm overflow-hidden transition-all duration-300">
      <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-gray-100/50">
        <div className="flex items-center space-x-3">
          {view === 'hourly' && (
            <button 
              onClick={goBack}
              className="p-1.5 hover:bg-gray-100 rounded-full transition-colors group"
              title="Back to weekly"
            >
              <ArrowLeft className="h-5 w-5 text-gray-500 group-hover:text-blue-600 transition-colors" />
            </button>
          )}
          <div className="p-2 bg-blue-50 rounded-lg">
            {view === 'weekly' ? (
              <BarChart3 className="h-5 w-5 text-blue-600" />
            ) : (
              <Clock className="h-5 w-5 text-blue-600" />
            )}
          </div>
          <div>
            <CardTitle className="text-xl font-bold text-gray-800">
              {view === 'weekly' ? 'Weekly Store Usage' : `Usage for ${selectedDayName}`}
            </CardTitle>
            <div className="flex items-center mt-0.5 space-x-1.5">
              <p className="text-sm text-gray-500">
                {view === 'weekly' ? 'Click a day to see hourly details' : `Date: ${selectedDate}`}
              </p>
              {view === 'weekly' && <Info className="h-3.5 w-3.5 text-gray-400" />}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Select value={machineType} onValueChange={setMachineType}>
            <SelectTrigger className="w-[180px] bg-white border-gray-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Machines</SelectItem>
              <SelectItem value="massage_chair">Massage Chairs</SelectItem>
              <SelectItem value="oxygen_capsule">Oxygen Chambers</SelectItem>
            </SelectContent>
          </Select>
          <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
            Real-time
          </span>
        </div>
      </CardHeader>
      
      <CardContent className="pt-6 relative">
        {loading && (
          <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex items-center justify-center z-10 transition-opacity duration-300 ease-in-out">
            <div className="flex flex-col items-center space-y-3">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              <p className="text-sm text-gray-600 font-medium">Loading analytics...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-500 bg-red-50 p-3 rounded-lg inline-block border border-red-100 text-sm font-medium">{error}</p>
            <button onClick={loadWeeklyData} className="block mx-auto mt-4 text-blue-600 hover:underline text-sm font-medium">Try again</button>
          </div>
        )}

        <div className="h-[320px] w-full mt-2 transition-all duration-500 ease-in-out">
          <ResponsiveContainer width="100%" height="100%">
            {view === 'weekly' ? (
              <BarChart 
                data={weeklyData} 
                onClick={(e: unknown) => {
                  // Recharts click event structure
                  const event = e as { activePayload?: Array<{ payload: WeeklyAnalyticsData }> }
                  if (event?.activePayload && event.activePayload.length > 0) {
                    const clickedData = event.activePayload[0].payload
                    handleBarClick(clickedData)
                  }
                }}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                className="transition-all duration-300"
              >
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9}/>
                    <stop offset="100%" stopColor="#2563eb" stopOpacity={1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6b7280', fontSize: 12, fontWeight: 500 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(59, 130, 246, 0.05)', radius: 4 }}
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
                  }}
                  labelStyle={{ fontWeight: 700, color: '#1f2937', marginBottom: '4px' }}
                  itemStyle={{ fontWeight: 500, color: '#3b82f6' }}
                />
                <Bar 
                  dataKey="count" 
                  radius={[6, 6, 0, 0]}
                  animationDuration={1200}
                  className="cursor-pointer"
                  onClick={(data: unknown) => {
                    // Bar onClick receives BarRectangleItem, extract payload
                    const barItem = data as { payload?: WeeklyAnalyticsData }
                    if (barItem?.payload && barItem.payload.date) {
                      handleBarClick(barItem.payload)
                    }
                  }}
                >
                  {weeklyData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill="url(#barGradient)"
                      className="hover:opacity-80 transition-opacity"
                    />
                  ))}
                </Bar>
              </BarChart>
            ) : (
              <AreaChart 
                data={hourlyData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                className="transition-all duration-500 ease-in-out"
              >
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.04)" />
                <XAxis 
                  dataKey="label" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  interval={2}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#areaGradient)" 
                  animationDuration={1200}
                />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-gray-100 pt-5">
          <div className="flex space-x-10">
            <div>
              <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1.5">Total Sessions</p>
              <div className="flex items-baseline space-x-1">
                <p className="text-2xl font-black text-gray-800">
                  {view === 'weekly' 
                    ? weeklyData.reduce((acc, curr) => acc + curr.count, 0)
                    : hourlyData.reduce((acc, curr) => acc + curr.count, 0)}
                </p>
                <span className="text-xs text-gray-400 font-medium">this period</span>
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1.5">
                {view === 'weekly' ? 'Daily Average' : 'Peak Hour Sessions'}
              </p>
              <p className="text-2xl font-black text-gray-800">
                {view === 'weekly' 
                  ? (weeklyData.length > 0 ? (weeklyData.reduce((acc, curr) => acc + curr.count, 0) / weeklyData.length).toFixed(1) : 0)
                  : (hourlyData.length > 0 ? Math.max(...hourlyData.map(h => h.count)) : 0)}
              </p>
            </div>
          </div>
          <div className="hidden sm:block">
            <p className="text-[10px] text-gray-400 max-w-[180px] leading-relaxed text-right font-medium">
              Data is calculated in real-time from active and completed store sessions.
            </p>
            {machineType !== 'all' && (
              <p className="text-[10px] text-blue-600 mt-1 font-semibold text-right">
                Filtered: {machineType === 'massage_chair' ? 'Massage Chairs' : 'Oxygen Chambers'}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
