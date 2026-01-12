import Dashboard from '@/components/Dashboard'
import AuthWrapper from '@/components/AuthWrapper'
import TokenDebug from '@/components/TokenDebug'
import { supabase } from '@/lib/supabase';
// const {
//   data: { session },
// } = await supabase.auth.getSession();

// console.log(session?.access_token);

export default function Home() {
  return (
    <AuthWrapper allowedRoles={['master_admin', 'franchisee', 'staff']}>
      <TokenDebug />
      <Dashboard />
    </AuthWrapper>
  )
}
