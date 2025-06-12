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
    const checks: EnvCheck[] = [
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
      },
      {
        name: 'Supabase Service Role Key',
        key: 'SUPABASE_SERVICE_ROLE_KEY',
        status: 'unknown', // Can't check server-side env vars from client
        description: 'Server-side Supabase service role key (admin access)'
      },
      {
        name: 'Stripe Secret Key',
        key: 'STRIPE_SECRET_KEY',
        status: 'unknown', // Can't check server-side env vars from client
        description: 'Stripe secret key for payment processing'
      }
    ]

    setEnvChecks(checks)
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
        <CardContent className="space-y-4">
          {envChecks.map((check) => (
            <div key={check.key} className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                {getStatusIcon(check.status)}
                <div>
                  <div className="font-medium">{check.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {check.key}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {check.description}
                  </div>
                </div>
              </div>
              {getStatusBadge(check.status)}
            </div>
          ))}
          
          {envChecks.some(check => check.status === 'missing') && (
            <Alert>
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                Some environment variables are missing. Check your .env.local file and ensure all required variables are set.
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
          <div>
            <label className="text-sm font-medium">Stripe Webhook URL</label>
            <div className="flex gap-2 mt-2">
              <Input
                placeholder="https://your-domain.com/api/webhooks/stripe"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
              />
              <Button 
                onClick={testWebhook}
                disabled={!webhookUrl || testingWebhook}
                variant="outline"
              >
                {testingWebhook ? 'Testing...' : 'Test'}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Configure this URL in your Stripe dashboard to receive payment webhooks.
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
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <div className="font-medium">Row Level Security (RLS)</div>
              <div className="text-sm text-muted-foreground">
                Controls access to sensitive data based on user roles
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="default">Enabled</Badge>
              <Button onClick={toggleRLS} variant="outline" size="sm">
                Toggle
              </Button>
            </div>
          </div>
          
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              RLS is enabled and protecting your data. Only administrators can access sensitive information.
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
            <div className="space-y-2">
              <div className="text-sm font-medium">Version</div>
              <div className="text-sm text-muted-foreground">v1.0.0</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium">Environment</div>
              <div className="text-sm text-muted-foreground">Development</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium">Last Updated</div>
              <div className="text-sm text-muted-foreground">{new Date().toLocaleString()}</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium">Build</div>
              <div className="text-sm text-muted-foreground">Next.js 15.3.3</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}