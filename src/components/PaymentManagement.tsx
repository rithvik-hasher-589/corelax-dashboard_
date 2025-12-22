// 'use client'

// import { useState, useEffect } from 'react'
// import { Payment } from '@/types'
// import { getPayments, refundPayment } from '@/lib/payments'
// import { Button } from '@/components/ui/button'
// import { Input } from '@/components/ui/input'
// import { Badge } from '@/components/ui/badge'
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
// import { Search, RefreshCw, DollarSign } from 'lucide-react'

// interface PaymentWithUser extends Payment {
//   users: { name: string; email: string }
// }

// export default function PaymentManagement() {
//   const [payments, setPayments] = useState<PaymentWithUser[]>([])
//   const [loading, setLoading] = useState(true)
//   const [searchTerm, setSearchTerm] = useState('')

//   useEffect(() => {
//     loadPayments()
//   }, [])

//   const loadPayments = async () => {
//     try {
//       const data = await getPayments() as PaymentWithUser[]
//       setPayments(data)
//     } catch (error) {
//       console.error('Error loading payments:', error)
//     } finally {
//       setLoading(false)
//     }
//   }

//   const handleRefund = async (paymentId: string) => {
//     if (!confirm('Are you sure you want to refund this payment?')) return
    
//     try {
//       await refundPayment(paymentId)
//       await loadPayments() // Reload to show updated status
//     } catch (error) {
//       console.error('Error refunding payment:', error)
//     }
//   }

//   const filteredPayments = payments.filter(payment =>
//     payment.users.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     payment.users.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
//     payment.id.toLowerCase().includes(searchTerm.toLowerCase())
//   )

//   const getStatusBadgeVariant = (status: string | null) => {
//     switch (status) {
//       case 'completed': return 'default'
//       case 'pending': return 'secondary'
//       case 'failed': return 'destructive'
//       case 'refunded': return 'outline'
//       default: return 'outline'
//     }
//   }

//   const totalRevenue = payments
//     .filter(p => p.status === 'completed')
//     .reduce((sum, p) => sum + p.amount, 0)

//   if (loading) {
//     return <div className="flex justify-center p-8">Loading payments...</div>
//   }

//   return (
//     <div className="space-y-6">
//       <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
//             <DollarSign className="h-4 w-4 text-muted-foreground" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
//           </CardContent>
//         </Card>
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
//             <RefreshCw className="h-4 w-4 text-muted-foreground" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold">{payments.length}</div>
//           </CardContent>
//         </Card>
//         <Card>
//           <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//             <CardTitle className="text-sm font-medium">Successful Rate</CardTitle>
//             <DollarSign className="h-4 w-4 text-muted-foreground" />
//           </CardHeader>
//           <CardContent>
//             <div className="text-2xl font-bold">
//               {payments.length > 0 
//                 ? ((payments.filter(p => p.status === 'completed').length / payments.length) * 100).toFixed(1)
//                 : 0}%
//             </div>
//           </CardContent>
//         </Card>
//       </div>

//       <Card>
//         <CardHeader>
//           <CardTitle className="flex items-center justify-between">
//             Payment Management
//             <Button onClick={loadPayments}>
//               <RefreshCw className="w-4 h-4 mr-2" />
//               Refresh
//             </Button>
//           </CardTitle>
//           <div className="relative">
//             <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
//             <Input
//               placeholder="Search payments..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="pl-10"
//             />
//           </div>
//         </CardHeader>
//         <CardContent>
//           <Table>
//             <TableHeader>
//               <TableRow>
//                 <TableHead>Payment ID</TableHead>
//                 <TableHead>User</TableHead>
//                 <TableHead>Amount</TableHead>
//                 <TableHead>Status</TableHead>
//                 <TableHead>Session Type</TableHead>
//                 <TableHead>Duration</TableHead>
//                 <TableHead>Date</TableHead>
//                 <TableHead>Actions</TableHead>
//               </TableRow>
//             </TableHeader>
//             <TableBody>
//               {filteredPayments.map((payment) => (
//                 <TableRow key={payment.id}>
//                   <TableCell className="font-mono text-sm">
//                     {payment.id.slice(-8)}
//                   </TableCell>
//                   <TableCell>
//                     <div>
//                       <div className="font-medium">{payment.users.name}</div>
//                       <div className="text-sm text-muted-foreground">
//                         {payment.users.email}
//                       </div>
//                     </div>
//                   </TableCell>
//                   <TableCell>${payment.amount.toFixed(2)}</TableCell>
//                   <TableCell>
//                     <Badge variant={getStatusBadgeVariant(payment.status)}>
//                       {payment.status || 'unknown'}
//                     </Badge>
//                   </TableCell>
//                   <TableCell className="capitalize">
//                     {payment.session_type.replace('_', ' ')}
//                   </TableCell>
//                   <TableCell>
//                     {payment.session_duration ? `${payment.session_duration} min` : '-'}
//                   </TableCell>
//                   <TableCell>
//                     {payment.created_at ? new Date(payment.created_at).toLocaleDateString() : 'Unknown'}
//                   </TableCell>
//                   <TableCell>
//                     {payment.status === 'completed' && (
//                       <Button 
//                         variant="outline" 
//                         size="sm"
//                         onClick={() => handleRefund(payment.id)}
//                       >
//                         Refund
//                       </Button>
//                     )}
//                   </TableCell>
//                 </TableRow>
//               ))}
//             </TableBody>
//           </Table>
//         </CardContent>
//       </Card>
//     </div>
//   )
// }

'use client'

import { useState, useEffect } from 'react'
import { Payment } from '@/types'
import { getPayments, refundPayment } from '@/lib/payments'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Search, RefreshCw, DollarSign, X } from 'lucide-react'

interface PaymentWithUser extends Payment {
  users: { name: string; email: string }
}

export default function PaymentManagement() {
  const [payments, setPayments] = useState<PaymentWithUser[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadPayments()
  }, [])

  const loadPayments = async () => {
    try {
      setLoading(true)
      const data = (await getPayments()) as PaymentWithUser[]
      setPayments(data)
    } catch (error) {
      console.error('Error loading payments:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRefund = async (paymentId: string) => {
    if (!confirm('Are you sure you want to refund this payment?')) return

    try {
      await refundPayment(paymentId)
      await loadPayments() // Reload to show updated status
    } catch (error) {
      console.error('Error refunding payment:', error)
    }
  }

  const filteredPayments = payments.filter(payment =>
    payment.users.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.users.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.id.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusBadgeVariant = (status: string | null) => {
    switch (status) {
      case 'completed': return 'default'
      case 'pending': return 'secondary'
      case 'failed': return 'destructive'
      case 'refunded': return 'outline'
      default: return 'outline'
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)
  }

  const formatDate = (date?: string | null) => {
    if (!date) return 'Unknown'
    try {
      return new Date(date).toLocaleString()
    } catch { return date }
  }

  const totalRevenue = payments
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.amount, 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-pulse text-center">
          <div className="h-4 bg-slate-200 rounded w-48 mx-auto mb-4" />
          <div className="h-3 bg-slate-200 rounded w-28 mx-auto" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Top stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold tracking-tight">{formatCurrency(totalRevenue)}</div>
            <div className="text-sm text-muted-foreground mt-1">Only completed transactions</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <RefreshCw className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold tracking-tight">{payments.length}</div>
            <div className="text-sm text-muted-foreground mt-1">Across all statuses</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <DollarSign className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-extrabold tracking-tight">
              {payments.length > 0
                ? ((payments.filter(p => p.status === 'completed').length / payments.length) * 100).toFixed(1)
                : '0'}%
            </div>
            <div className="text-sm text-muted-foreground mt-1">Higher is better</div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Controls */}
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-center gap-3 w-full md:w-auto">
              <h3 className="text-lg font-semibold">Payment Management</h3>
              <div className="ml-2 inline-flex items-center rounded-md bg-muted px-2 py-1 text-sm">
                <span className="font-medium">{payments.length}</span>
                <span className="ml-2 text-xs text-muted-foreground">records</span>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full md:w-1/2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search by name, email or id..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  aria-label="Search payments"
                />
                {searchTerm && (
                  <button
                    aria-label="Clear search"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 rounded"
                  >
                    <X className="w-4 h-4 text-gray-400" />
                  </button>
                )}
              </div>

              <Button onClick={loadPayments} variant="ghost" className="whitespace-nowrap">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Payment ID</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Session</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-sm text-muted-foreground">No payments found.</TableCell>
                  </TableRow>
                )}

                {filteredPayments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell className="font-mono text-sm">{payment.id.slice(-8)}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{payment.users.name}</div>
                        <div className="text-sm text-muted-foreground">{payment.users.email}</div>
                      </div>
                    </TableCell>
                    <TableCell>{formatCurrency(payment.amount)}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(payment.status)}>
                        {payment.status || 'unknown'}
                      </Badge>
                    </TableCell>
                    <TableCell className="capitalize">{payment.session_type.replace('_', ' ')}</TableCell>
                    <TableCell>{payment.session_duration ? `${payment.session_duration} min` : '-'}</TableCell>
                    <TableCell>{formatDate(payment.created_at)}</TableCell>
                    <TableCell className="text-right">
                      {payment.status === 'completed' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRefund(payment.id)}
                        >
                          Refund
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile List View */}
          <div className="md:hidden space-y-3">
            {filteredPayments.length === 0 && (
              <div className="text-center py-6 text-sm text-muted-foreground">No payments found.</div>
            )}

            {filteredPayments.map((p) => (
              <div key={p.id} className="border rounded-lg p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="font-medium truncate">{p.users.name}</div>
                      <div className="font-mono text-xs">{p.id.slice(-8)}</div>
                    </div>

                    <div className="mt-1 text-sm text-muted-foreground truncate">{p.users.email}</div>

                    <div className="mt-3 flex items-center gap-2 flex-wrap">
                      <div className="text-sm font-semibold">{formatCurrency(p.amount)}</div>
                      <Badge variant={getStatusBadgeVariant(p.status)}>{p.status || 'unknown'}</Badge>
                      <div className="text-sm text-muted-foreground">{p.session_duration ? `${p.session_duration} min` : '-'}</div>
                    </div>

                    <div className="mt-2 text-xs text-muted-foreground">{formatDate(p.created_at)}</div>
                  </div>

                  <div className="flex-shrink-0 ml-2">
                    {p.status === 'completed' && (
                      <Button size="sm" onClick={() => handleRefund(p.id)}>Refund</Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

