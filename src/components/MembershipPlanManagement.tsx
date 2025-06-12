'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Edit, Trash2, Crown, DollarSign, Clock, RefreshCw } from 'lucide-react'

interface MembershipPlan {
  id: string
  name: string
  membership_type: 'basic' | 'premium' | 'vip'
  price_cents_monthly: number
  stripe_price_id?: string
  included_minutes: number
  created_at: string
  subscriber_count?: number
}

export default function MembershipPlanManagement() {
  const [plans, setPlans] = useState<MembershipPlan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPlans()
  }, [])

  const loadPlans = async () => {
    try {
      // Mock membership plans data for now
      const mockPlans = [
        {
          id: '1',
          name: 'Basic Plan',
          membership_type: 'basic' as const,
          price_cents_monthly: 2980,
          stripe_price_id: 'price_basic_123',
          included_minutes: 120,
          created_at: new Date().toISOString(),
          subscriber_count: 45
        },
        {
          id: '2',
          name: 'Premium Plan',
          membership_type: 'premium' as const,
          price_cents_monthly: 4980,
          stripe_price_id: 'price_premium_456',
          included_minutes: 240,
          created_at: new Date().toISOString(),
          subscriber_count: 23
        },
        {
          id: '3',
          name: 'VIP Plan',
          membership_type: 'vip' as const,
          price_cents_monthly: 8980,
          stripe_price_id: undefined,
          included_minutes: 480,
          created_at: new Date().toISOString(),
          subscriber_count: 8
        }
      ]

      setPlans(mockPlans)
    } catch (error) {
      console.error('Error loading membership plans:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeletePlan = async (id: string) => {
    if (!confirm('Are you sure you want to delete this membership plan?')) return
    
    try {
      // Mock delete for now
      setPlans(plans.filter(plan => plan.id !== id))
    } catch (error) {
      console.error('Error deleting membership plan:', error)
    }
  }

  const syncWithStripe = async (planId: string) => {
    console.log('Syncing with Stripe:', planId)
    // TODO: Implement Stripe synchronization
    alert('Stripe sync feature coming soon')
  }

  const getTypeBadgeVariant = (type: string) => {
    switch (type) {
      case 'vip': return 'default'
      case 'premium': return 'secondary'
      case 'basic': return 'outline'
      default: return 'outline'
    }
  }

  const formatPrice = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`
  }

  const totalRevenue = plans.reduce((sum, plan) => 
    sum + (plan.price_cents_monthly * (plan.subscriber_count || 0)), 0
  )

  if (loading) {
    return <div className="flex justify-center p-8">Loading membership plans...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Membership Plans</h1>
          <p className="text-muted-foreground">Manage subscription plans and pricing</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={loadPlans} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button className="bg-blue-600 text-white hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            Add Plan
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Plans</CardTitle>
            <Crown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{plans.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Subscribers</CardTitle>
            <Crown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {plans.reduce((sum, plan) => sum + (plan.subscriber_count || 0), 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPrice(totalRevenue)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Plan Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {plans.length > 0 
                ? formatPrice(Math.round(plans.reduce((sum, plan) => sum + plan.price_cents_monthly, 0) / plans.length))
                : '$0.00'
              }
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Plans Table */}
      <Card>
        <CardHeader>
          <CardTitle>Membership Plans</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Monthly Price</TableHead>
                <TableHead>Included Minutes</TableHead>
                <TableHead>Subscribers</TableHead>
                <TableHead>Stripe Price ID</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plans.map((plan) => (
                <TableRow key={plan.id}>
                  <TableCell className="font-medium">{plan.name}</TableCell>
                  <TableCell>
                    <Badge variant={getTypeBadgeVariant(plan.membership_type)}>
                      {plan.membership_type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono">
                    {formatPrice(plan.price_cents_monthly)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {plan.included_minutes} min
                    </div>
                  </TableCell>
                  <TableCell>{plan.subscriber_count || 0}</TableCell>
                  <TableCell className="font-mono text-sm">
                    {plan.stripe_price_id ? (
                      <span className="text-green-600">{plan.stripe_price_id}</span>
                    ) : (
                      <span className="text-red-600">Not synced</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(plan.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Edit className="w-4 h-4" />
                      </Button>
                      {!plan.stripe_price_id && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => syncWithStripe(plan.id)}
                        >
                          <DollarSign className="w-4 h-4" />
                        </Button>
                      )}
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDeletePlan(plan.id)}
                        disabled={(plan.subscriber_count || 0) > 0}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {plans.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Crown className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No membership plans</h3>
            <p className="text-muted-foreground mb-4">
              Create your first membership plan to start offering subscriptions.
            </p>
            <Button className="bg-blue-600 text-white hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Create First Plan
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}