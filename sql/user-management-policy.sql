-- User Management RLS Policy (WORKING - All Text Casts for Safety)
-- This policy allows admins and franchisees to view customer profiles
-- WITHOUT affecting user authentication or signup
-- 
-- IMPORTANT: Casts all UUID comparisons to TEXT to avoid type mismatch errors
-- 
-- TO APPLY: Run this SQL in Supabase Dashboard → SQL Editor
-- After applying, push changes to your branch for review

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Master admin can view all customers" ON public.profiles;
DROP POLICY IF EXISTS "Franchisee can view their franchise customers" ON public.profiles;
DROP POLICY IF EXISTS "Staff can view customers at assigned locations" ON public.profiles;

-- Policy: Allow master_admin to view ALL customer profiles (customers have franchise_id = NULL)
CREATE POLICY "Master admin can view all customers" ON public.profiles
  FOR SELECT
  USING (
    current_user_role() = 'master_admin' 
    AND role = 'customer'
  );

-- Policy: Allow franchisee to view customers who have sessions at their franchise locations
-- Note: All comparisons cast to TEXT to handle text/uuid mismatches
CREATE POLICY "Franchisee can view their franchise customers" ON public.profiles
  FOR SELECT
  USING (
    current_user_role() = 'franchisee' 
    AND role = 'customer'
    AND user_id::text IN (
      SELECT DISTINCT ms.user_id::text
      FROM public.machine_sessions ms
      INNER JOIN public.location_visits lv ON ms.visit_id::text = lv.id::text
      INNER JOIN public.locations l ON lv.location_id::text = l.id::text
      WHERE l.franchise_id::text = public.get_my_franchise_id()::text
    )
  );

-- Policy: Allow staff to view customers who have sessions at their assigned locations
-- Note: All comparisons cast to TEXT to handle text/uuid mismatches
CREATE POLICY "Staff can view customers at assigned locations" ON public.profiles
  FOR SELECT
  USING (
    current_user_role() = 'staff'
    AND role = 'customer'
    AND user_id::text IN (
      SELECT DISTINCT ms.user_id::text
      FROM public.machine_sessions ms
      INNER JOIN public.location_visits lv ON ms.visit_id::text = lv.id::text
      WHERE lv.location_id::text IN (
        SELECT location_id::text 
        FROM public.staff_assignments 
        WHERE staff_user_id::text = (SELECT auth.uid())::text
      )
    )
  );

-- Note: These policies only affect SELECT (viewing) operations
-- User authentication and signup are handled by auth.users table
-- which is separate from profiles table, so this won't affect signup

