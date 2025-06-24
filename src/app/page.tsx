import Dashboard from '@/components/Dashboard'
import AuthWrapper from '@/components/AuthWrapper'

export default function Home() {
  return (
    <AuthWrapper allowedRoles={['master_admin', 'franchisee', 'staff']}>
      <Dashboard />
    </AuthWrapper>
  )
}
