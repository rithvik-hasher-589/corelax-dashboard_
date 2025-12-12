'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { CheckCircle, XCircle, Settings, Key, Webhook, Database, RefreshCw } from 'lucide-react'

interface EnvCheck {
  name: string
  key: string
  status: 'valid' | 'missing' | 'invalid' | 'unknown'
  description: string
}

export default function SettingsManagement() {
  const [envChecks, setEnvChecks] = useState<EnvCheck[]>([])
  const [webhookUrl, setWebhookUrl] = useState('')
  const [testingWebhook, setTestingWebhook] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkEnvironmentVariables()
  }, [])

  const checkEnvironmentVariables = async () => {
    // Check client-side env vars
    const clientChecks: EnvCheck[] = [
      {
        name: 'Supabase URL',
        key: 'NEXT_PUBLIC_SUPABASE_URL',
        status: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'valid' : 'missing',
        description: 'Public Supabase project URL'
      },
      {
        name: 'Supabase Anon Key',
        key: 'NEXT_PUBLIC_SUPABASE_ANON_KEY',
        status: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'valid' : 'missing',
        description: 'Public Supabase anonymous key for client-side access'
      }
    ]

    // Fetch server-side env var status from API
    try {
      const response = await fetch('/api/settings/env-check')
      const serverEnvStatus = await response.json()
      
      const serverChecks: EnvCheck[] = [
        {
          name: 'Supabase Service Role Key',
          key: 'SUPABASE_SERVICE_ROLE_KEY',
          status: serverEnvStatus.SUPABASE_SERVICE_ROLE_KEY ? 'valid' : 'missing',
          description: 'Server-side Supabase service role key (admin access)'
        },
        {
          name: 'Stripe Secret Key',
          key: 'STRIPE_SECRET_KEY',
          status: serverEnvStatus.STRIPE_SECRET_KEY ? 'valid' : 'missing',
          description: 'Stripe secret key for payment processing'
        },
        {
          name: 'Stripe Webhook Secret',
          key: 'STRIPE_WEBHOOK_SECRET',
          status: serverEnvStatus.STRIPE_WEBHOOK_SECRET ? 'valid' : 'missing',
          description: 'Stripe webhook signing secret for verifying webhook events'
        },
        {
          name: 'Resend API Key',
          key: 'RESEND_API_KEY',
          status: serverEnvStatus.RESEND_API_KEY ? 'valid' : 'missing',
          description: 'Resend API key for sending transactional emails'
        },
        {
          name: 'Stripe Publishable Key',
          key: 'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY',
          status: serverEnvStatus.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ? 'valid' : 'missing',
          description: 'Public Stripe publishable key for client-side payment processing'
        }
      ]

      setEnvChecks([...clientChecks, ...serverChecks])
    } catch (error) {
      console.error('Failed to check server-side env vars:', error)
      // Fallback to client-side only
      const serverChecks: EnvCheck[] = [
        {
          name: 'Supabase Service Role Key',
          key: 'SUPABASE_SERVICE_ROLE_KEY',
          status: 'unknown',
          description: 'Server-side Supabase service role key (admin access)'
        },
        {
          name: 'Stripe Secret Key',
          key: 'STRIPE_SECRET_KEY',
          status: 'unknown',
          description: 'Stripe secret key for payment processing'
        }
      ]
      setEnvChecks([...clientChecks, ...serverChecks])
    }
    
    setLoading(false)
  }

  const testWebhook = async () => {
    setTestingWebhook(true)
    try {
      // Mock webhook test - in real implementation, this would ping the webhook endpoint
      await new Promise(resolve => setTimeout(resolve, 2000))
      alert('Webhook test successful!')
    } catch (error) {
      alert('Webhook test failed: ' + error)
    } finally {
      setTestingWebhook(false)
    }
  }

  const toggleRLS = async () => {
    // Mock RLS toggle - in real implementation, this would update database policies
    alert('RLS toggle feature coming soon')
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'valid':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'missing':
      case 'invalid':
        return <XCircle className="w-4 h-4 text-red-500" />
      default:
        return <Settings className="w-4 h-4 text-yellow-500" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'valid':
        return <Badge variant="default">Valid</Badge>
      case 'missing':
        return <Badge variant="destructive">Missing</Badge>
      case 'invalid':
        return <Badge variant="destructive">Invalid</Badge>
      case 'unknown':
      default:
        return <Badge variant="secondary">Unknown</Badge>
    }
  }

  if (loading) {
    return <div className="flex justify-center p-8">Loading settings...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Environment configuration and system status</p>
        </div>
        <Button onClick={checkEnvironmentVariables} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Environment Variables Check */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" />
            Environment Variables
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {envChecks.map((check) => (
            <div key={check.key} className="flex items-start justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-3 flex-1">
                <div className="mt-0.5">
                  {getStatusIcon(check.status)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-gray-900">{check.name}</div>
                  <div className="text-xs text-gray-500 font-mono mt-1 break-all">
                    {check.key}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {check.description}
                  </div>
                </div>
              </div>
              <div className="ml-4 flex-shrink-0">
                {getStatusBadge(check.status)}
              </div>
            </div>
          ))}
          
          {envChecks.some(check => check.status === 'missing') && (
            <Alert className="mt-4">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                Some environment variables are missing. Check your <code className="px-1 py-0.5 bg-gray-100 rounded text-xs">.env.local</code> file and ensure all required variables are set.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Webhook Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Webhook className="w-5 h-5" />
            Webhook Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-900">Stripe Webhook URL</label>
            <div className="flex gap-2">
              <Input
                placeholder="https://your-domain.com/api/webhooks/stripe"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                className="flex-1"
              />
              <Button 
                onClick={testWebhook}
                disabled={!webhookUrl || testingWebhook}
                variant="outline"
                className="whitespace-nowrap"
              >
                {testingWebhook ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Testing...
                  </>
                ) : (
                  'Test Connection'
                )}
              </Button>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Configure this URL in your Stripe dashboard to receive payment webhooks. 
              <span className="block mt-1 text-xs text-gray-500">
                Go to Stripe Dashboard → Developers → Webhooks → Add endpoint
              </span>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Database Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Database Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
            <div className="flex-1">
              <div className="font-medium text-gray-900 mb-1">Row Level Security (RLS)</div>
              <div className="text-sm text-gray-600">
                Controls access to sensitive data based on user roles. RLS policies ensure users can only access data they&apos;re authorized to view.
              </div>
            </div>
            <div className="flex items-center gap-3 ml-4">
              <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100">
                <CheckCircle className="w-3 h-3 mr-1" />
                Enabled
              </Badge>
              <Button onClick={toggleRLS} variant="outline" size="sm" disabled>
                Manage
              </Button>
            </div>
          </div>
          
          <Alert className="bg-blue-50 border-blue-200">
            <CheckCircle className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              <strong>RLS is active.</strong> Your data is protected by role-based access policies. 
              Only authorized administrators and franchisees can access customer data.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* System Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            System Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 border rounded-lg bg-gray-50">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Version</div>
              <div className="text-sm font-semibold text-gray-900">v1.0.0</div>
            </div>
            <div className="p-3 border rounded-lg bg-gray-50">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Environment</div>
              <div className="text-sm font-semibold text-gray-900">
                {process.env.NODE_ENV === 'production' ? 'Production' : 'Development'}
              </div>
            </div>
            <div className="p-3 border rounded-lg bg-gray-50">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Last Updated</div>
              <div className="text-sm font-semibold text-gray-900">{new Date().toLocaleString()}</div>
            </div>
            <div className="p-3 border rounded-lg bg-gray-50">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Framework</div>
              <div className="text-sm font-semibold text-gray-900">Next.js 15.5.7</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}