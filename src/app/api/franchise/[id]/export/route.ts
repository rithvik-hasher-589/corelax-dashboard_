import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabaseAdmin'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const supabase = createAdminClient
    const { searchParams } = new URL(request.url)
    const months = parseInt(searchParams.get('months') || '12')
    
    // Get franchise details
    const { data: franchise, error: franchiseError } = await supabase
      .from('franchises')
      .select('*')
      .eq('id', id)
      .single()
    
    if (franchiseError || !franchise) {
      return NextResponse.json({ error: 'Franchise not found' }, { status: 404 })
    }

    // Get performance data (reuse logic from performance endpoint)
    const performanceResponse = await fetch(`${request.nextUrl.origin}/api/franchise/${id}/performance?months=${months}`)
    const performanceData = await performanceResponse.json()
    
    if (!performanceData.locations) {
      return NextResponse.json({ error: 'Failed to fetch performance data' }, { status: 500 })
    }

    // Generate CSV content
    let csvContent = `Franchise Performance Report\n`
    csvContent += `Franchise Name,"${franchise.name}"\n`
    csvContent += `Owner,"${franchise.owner_name}"\n`
    csvContent += `Status,${franchise.status}\n`
    csvContent += `Commission Type,${franchise.commission_type}\n`
    
    if (franchise.commission_type === 'percentage') {
      csvContent += `Commission Rate,${((franchise.commission_rate ?? 0) * 100).toFixed(1)}%\n`
    } else {
      csvContent += `Commission Amount,¥${((franchise.commission_fixed_amount ?? 0) / 100).toFixed(0)}/month\n`
    }
    
    csvContent += `Total Locations,${performanceData.locations.length}\n`
    csvContent += `Report Period,${months} months\n`
    csvContent += `Generated,${new Date().toISOString()}\n\n`

    // Franchise Summary by Month
    csvContent += 'Franchise Monthly Summary\n'
    csvContent += 'Year,Month,Total Revenue (¥),Total Commission (¥),Total Sessions,Total Users,Active Locations\n'
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    performanceData.franchise_summary.forEach((monthData: any) => {
      const monthName = new Date(monthData.year, monthData.month - 1).toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short' 
      })
      
      csvContent += [
        monthData.year,
        monthName,
        (monthData.total_revenue_cents / 100).toFixed(2),
        (monthData.commission_cents / 100).toFixed(2),
        monthData.total_sessions || 0,
        monthData.unique_users || 0,
        monthData.location_count || 0
      ].join(',') + '\n'
    })

    // Location Details
    csvContent += '\n\nLocation Performance Details\n'
    csvContent += 'Location Name,Address,Year,Month,Revenue (¥),Commission (¥),Sessions,Users,Hours Used\n'
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    performanceData.locations.forEach((location: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      location.monthly_data.forEach((monthData: any) => {
        const monthName = new Date(monthData.year, monthData.month - 1).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'short' 
        })
        
        csvContent += [
          `"${location.location_name}"`,
          `"${location.location_address}"`,
          monthData.year,
          monthName,
          (monthData.total_revenue_cents / 100).toFixed(2),
          (monthData.commission_cents / 100).toFixed(2),
          monthData.total_sessions || 0,
          monthData.unique_users || 0,
          Math.round((monthData.total_minutes_used || 0) / 60)
        ].join(',') + '\n'
      })
    })

    // Location Summary
    csvContent += '\n\nLocation Summary (Total for Period)\n'
    csvContent += 'Location Name,Address,Total Revenue (¥),Total Commission (¥),Total Sessions,Total Hours\n'
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    performanceData.locations.forEach((location: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const totalRevenue = location.monthly_data.reduce((sum: number, data: any) => sum + (data.total_revenue_cents || 0), 0)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const totalCommission = location.monthly_data.reduce((sum: number, data: any) => sum + (data.commission_cents || 0), 0)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const totalSessions = location.monthly_data.reduce((sum: number, data: any) => sum + (data.total_sessions || 0), 0)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const totalHours = location.monthly_data.reduce((sum: number, data: any) => sum + (data.total_minutes_used || 0), 0) / 60
      
      csvContent += [
        `"${location.location_name}"`,
        `"${location.location_address}"`,
        (totalRevenue / 100).toFixed(2),
        (totalCommission / 100).toFixed(2),
        totalSessions,
        Math.round(totalHours)
      ].join(',') + '\n'
    })

    const filename = `franchise-${franchise.name.replace(/[^a-zA-Z0-9]/g, '-')}-performance-${months}months-${new Date().toISOString().split('T')[0]}.csv`

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })

  } catch (error) {
    console.error('Error in GET /api/franchise/[id]/export:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}