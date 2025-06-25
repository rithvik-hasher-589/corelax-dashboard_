/**
 * @jest-environment jsdom
 */

import { render, screen } from '@testing-library/react'
import DashboardStats from '../../../src/components/dashboard/DashboardStats'
import { DashboardStats as StatsType } from '../../../src/lib/dashboard-analytics'

const mockStats: StatsType = {
  totalUsers: {
    current: 1234,
    previousPeriod: 1100,
    changePercent: 12.18
  },
  revenue: {
    current: 45230,
    previousPeriod: 41898,
    changePercent: 7.95
  },
  sessionsToday: {
    current: 89,
    previousPeriod: 77,
    changePercent: 15.58
  },
  chairUtilization: {
    occupied: 12,
    total: 15,
    percentage: 80
  }
}

describe('DashboardStats', () => {
  it('renders loading state correctly', () => {
    render(<DashboardStats stats={null} loading={true} />)
    
    // Should show skeleton loading cards
    const skeletonCards = document.querySelectorAll('.animate-pulse')
    expect(skeletonCards).toHaveLength(4)
  })

  it('renders error state when stats is null and not loading', () => {
    render(<DashboardStats stats={null} loading={false} />)
    
    expect(screen.getByText('Unable to load dashboard statistics')).toBeInTheDocument()
  })

  it('renders stats correctly', () => {
    render(<DashboardStats stats={mockStats} loading={false} />)
    
    // Check total users
    expect(screen.getByText('Total Users')).toBeInTheDocument()
    expect(screen.getByText('1,234')).toBeInTheDocument()
    expect(screen.getByText('+12.2% from last period')).toBeInTheDocument()
    
    // Check revenue
    expect(screen.getByText('Monthly Revenue')).toBeInTheDocument()
    expect(screen.getByText('¥45,230')).toBeInTheDocument()
    expect(screen.getByText('+8.0% from last period')).toBeInTheDocument()
    
    // Check sessions
    expect(screen.getByText('Sessions Today')).toBeInTheDocument()
    expect(screen.getByText('89')).toBeInTheDocument()
    expect(screen.getByText('+15.6% from last period')).toBeInTheDocument()
    
    // Check chair utilization
    expect(screen.getByText('Chair Utilization')).toBeInTheDocument()
    expect(screen.getByText('12/15')).toBeInTheDocument()
    expect(screen.getByText('80% utilization')).toBeInTheDocument()
  })

  it('handles negative percentage changes', () => {
    const negativeStats: StatsType = {
      ...mockStats,
      totalUsers: {
        current: 1100,
        previousPeriod: 1234,
        changePercent: -10.86
      }
    }
    
    render(<DashboardStats stats={negativeStats} loading={false} />)
    
    expect(screen.getByText('-10.9% from last period')).toBeInTheDocument()
    // Should have red color class for negative changes
    const negativeElement = screen.getByText('-10.9% from last period')
    expect(negativeElement).toHaveClass('text-red-600')
  })

  it('handles zero percentage changes', () => {
    const zeroStats: StatsType = {
      ...mockStats,
      totalUsers: {
        current: 1234,
        previousPeriod: 1234,
        changePercent: 0
      }
    }
    
    render(<DashboardStats stats={zeroStats} loading={false} />)
    
    expect(screen.getByText('+0.0% from last period')).toBeInTheDocument()
    const zeroElement = screen.getByText('+0.0% from last period')
    expect(zeroElement).toHaveClass('text-green-600')
  })

  it('formats large numbers with commas', () => {
    const largeStats: StatsType = {
      ...mockStats,
      totalUsers: {
        current: 1234567,
        previousPeriod: 1000000,
        changePercent: 23.46
      },
      revenue: {
        current: 1234567,
        previousPeriod: 1000000,
        changePercent: 23.46
      }
    }
    
    render(<DashboardStats stats={largeStats} loading={false} />)
    
    expect(screen.getByText('1,234,567')).toBeInTheDocument()
    expect(screen.getByText('¥1,234,567')).toBeInTheDocument()
  })

  it('handles zero utilization correctly', () => {
    const zeroUtilizationStats: StatsType = {
      ...mockStats,
      chairUtilization: {
        occupied: 0,
        total: 0,
        percentage: 0
      }
    }
    
    render(<DashboardStats stats={zeroUtilizationStats} loading={false} />)
    
    expect(screen.getByText('0/0')).toBeInTheDocument()
    expect(screen.getByText('0% utilization')).toBeInTheDocument()
  })
})