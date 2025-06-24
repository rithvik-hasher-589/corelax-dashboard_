-- Corelax Dashboard - Bootstrap First Master Admin
-- This script helps you create the first master admin user

-- INSTRUCTIONS:
-- 1. First, create your user account in Supabase Auth Dashboard or via the login page
-- 2. Find your user ID by running the first query below
-- 3. Update the second query with your actual details
-- 4. Run the insert query

-- Step 1: Find your user ID (replace with your email)
SELECT id, email, created_at 
FROM auth.users 
WHERE email = 'YOUR_EMAIL_HERE@example.com';

-- Step 2: Create your master admin profile
-- IMPORTANT: Replace the values below with your actual information
/*
INSERT INTO public.profiles (user_id, role, name, phone, is_approved, approved_at)
VALUES (
  'YOUR_USER_ID_FROM_STEP_1',  -- Replace with actual user ID from above query
  'master_admin',
  'Your Full Name',            -- Replace with your name
  '+81-90-1234-5678',         -- Replace with your phone number
  true,                        -- Pre-approved since you're the first admin
  NOW()
);
*/

-- Step 3: Verify your admin profile was created
SELECT 
  p.user_id,
  p.role,
  p.name,
  p.phone,
  p.is_approved,
  u.email
FROM public.profiles p
JOIN auth.users u ON p.user_id = u.id
WHERE p.role = 'master_admin';

-- Optional: If you need to update your role later
/*
UPDATE public.profiles 
SET 
  role = 'master_admin',
  is_approved = true,
  approved_at = NOW()
WHERE user_id = 'YOUR_USER_ID_HERE';
*/