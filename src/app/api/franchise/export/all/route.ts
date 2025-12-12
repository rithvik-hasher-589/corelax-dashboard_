import { NextRequest, NextResponse } from 'next/server'

interface FranchisePerformance {
  franchise_name: string
  owner_name: string
  status: string
  commission_type: string
  commission_rate?: number
  commission_fixed_amount?: number
  location_count: number
  total_revenue: number
  total_commission: number
  avg_monthly_revenue: number
  growth_rate: number
  monthly_data: Array<{
    year: number
    month: number
    total_revenue_cents: number
    commission_cents: number
    total_sessions?: number
    unique_users?: number
    total_users?: number
    total_minutes_used?: number
    location_count?: number
    is_current_month?: boolean
  }>
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const months = parseInt(searchParams.get('months') || '12')
    
    // Get performance data (reuse logic from performance/all endpoint)
    const franchiseResponse = await fetch(`${request.nextUrl.origin}/api/franchise/performance/all?months=${months}`)
    const performanceData = await franchiseResponse.json() as { franchises?: FranchisePerformance[]; industry_totals?: Record<string, unknown> }
    
    if (!performanceData.franchises) {
      return NextResponse.json({ error: 'Failed to fetch performance data' }, { status: 500 })
    }

    // Generate CSV content
    let csvContent = 'Franchise Name,Owner Name,Status,Commission Type,Commission Rate/Amount,Location Count,Total Revenue (¥),Total Commission (¥),Avg Monthly Revenue (¥),Growth Rate (%)\n'
    
    performanceData.franchises.forEach((franchise: FranchisePerformance) => {
      const commissionDisplay = franchise.commission_type === 'percentage' 
        ? `${((franchise.commission_rate ?? 0) * 100).toFixed(1)}%`
        : `¥${((franchise.commission_fixed_amount ?? 0) / 100).toFixed(0)}/mo`
      
      csvContent += [
        `"${franchise.franchise_name}"`,
        `"${franchise.owner_name}"`,
        franchise.status,
        franchise.commission_type,
        `"${commissionDisplay}"`,
        franchise.location_count,
        (franchise.total_revenue / 100).toFixed(2),
        (franchise.total_commission / 100).toFixed(2),
        (franchise.avg_monthly_revenue / 100).toFixed(2),
        franchise.growth_rate.toFixed(2)
      ].join(',') + '\n'
    })

    // Add comprehensive monthly breakdown section
    csvContent += '\n\nDetailed Monthly Breakdown - All Franchises\n'
    csvContent += 'Franchise Name,Owner Name,Year,Month,Month Name,Revenue (¥),Commission (¥),Sessions,Unique Users,Total Users,Hours Used,Locations,Current Month\n'
    
    performanceData.franchises.forEach((franchise: FranchisePerformance) => {
      franchise.monthly_data.forEach((monthData) => {
        const monthShort = new Date(monthData.year, monthData.month - 1).toLocaleDateString('en-US', { 
          month: 'short' 
        })
        
        csvContent += [
          `"${franchise.franchise_name}"`,
          `"${franchise.owner_name}"`,
          monthData.year,
          monthData.month,
          monthShort,
          (monthData.total_revenue_cents / 100).toFixed(2),
          (monthData.commission_cents / 100).toFixed(2),
          monthData.total_sessions || 0,
          monthData.unique_users || 0,
          monthData.total_users || 0,
          Math.round((monthData.total_minutes_used || 0) / 60),
          monthData.location_count || 0,
          monthData.is_current_month ? 'Yes' : 'No'
        ].join(',') + '\n'
      })
    })

    // Add monthly trends analysis
    csvContent += '\n\nMonthly Trends Analysis\n'
    csvContent += 'Month,Year,Industry Total Revenue (¥),Industry Total Commission (¥),Total Franchises,Total Locations,Avg Revenue per Franchise (¥)\n'
    
    // Calculate industry totals by month
    interface MonthlyTotal {
      year: number
      month: number
      totalRevenue: number
      totalCommission: number
      franchiseCount: number
      locationCount: number
    }
    const monthlyTotals: Record<string, MonthlyTotal> = {}
    performanceData.franchises.forEach((franchise: FranchisePerformance) => {
      franchise.monthly_data.forEach((monthData) => {
        const key = `${monthData.year}-${monthData.month}`
        if (!monthlyTotals[key]) {
          monthlyTotals[key] = {
            year: monthData.year,
            month: monthData.month,
            totalRevenue: 0,
            totalCommission: 0,
            franchiseCount: 0,
            locationCount: 0
          }
        }
        monthlyTotals[key].totalRevenue += monthData.total_revenue_cents || 0
        monthlyTotals[key].totalCommission += monthData.commission_cents || 0
        monthlyTotals[key].franchiseCount += 1
        monthlyTotals[key].locationCount += monthData.location_count || 0
      })
    })

    Object.values(monthlyTotals)
      .sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year
        return b.month - a.month
      })
      .forEach((total) => {
        const monthName = new Date(total.year, total.month - 1).toLocaleDateString('en-US', { 
          month: 'short' 
        })
        const avgRevenue = total.franchiseCount > 0 ? total.totalRevenue / total.franchiseCount : 0
        
        csvContent += [
          monthName,
          total.year,
          (total.totalRevenue / 100).toFixed(2),
          (total.totalCommission / 100).toFixed(2),
          total.franchiseCount,
          total.locationCount,
          (avgRevenue / 100).toFixed(2)
        ].join(',') + '\n'
      })

    // Add summary statistics
    csvContent += '\n\nSummary Statistics\n'
    const industryTotals = performanceData.industry_totals || {
      total_franchises: 0,
      total_revenue: 0,
      total_commission: 0,
      total_locations: 0,
      avg_revenue_per_franchise: 0
    }
    csvContent += `Total Franchises,${industryTotals.total_franchises}\n`
    csvContent += `Total Revenue (¥),${((industryTotals.total_revenue as number) / 100).toFixed(2)}\n`
    csvContent += `Total Commission (¥),${((industryTotals.total_commission as number) / 100).toFixed(2)}\n`
    csvContent += `Total Locations,${industryTotals.total_locations}\n`
    csvContent += `Average Revenue per Franchise (¥),${((industryTotals.avg_revenue_per_franchise as number) / 100).toFixed(2)}\n`
    csvContent += `Period,${months} months\n`
    csvContent += `Generated,${new Date().toISOString()}\n`

    const filename = `all-franchises-performance-${months}months-${new Date().toISOString().split('T')[0]}.csv`

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })

  } catch (error) {
    console.error('Error in GET /api/franchise/export/all:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}