-- Sample data to demonstrate charts and analytics
-- This creates realistic sample transactions and sessions for the last few months

BEGIN;

-- Insert sample users (customers) for each franchise
INSERT INTO public.profiles (user_id, role, franchise_id, name, phone, membership_type, is_approved, created_at)
VALUES 
  -- Tokyo Central customers
  ('00000001-0000-0000-0000-000000000001', 'customer', NULL, 'Sato Takeshi', '+81-90-1234-5678', 'premium', true, NOW() - INTERVAL '3 months'),
  ('00000002-0000-0000-0000-000000000002', 'customer', NULL, 'Suzuki Yuki', '+81-90-2345-6789', 'basic', true, NOW() - INTERVAL '2 months'),
  ('00000003-0000-0000-0000-000000000003', 'customer', NULL, 'Watanabe Ken', '+81-90-3456-7890', 'vip', true, NOW() - INTERVAL '1 month'),
  
  -- Osaka Branch customers  
  ('00000004-0000-0000-0000-000000000004', 'customer', NULL, 'Nakamura Mai', '+81-90-4567-8901', 'premium', true, NOW() - INTERVAL '2 months'),
  ('00000005-0000-0000-0000-000000000005', 'customer', NULL, 'Kobayashi Ryo', '+81-90-5678-9012', 'basic', true, NOW() - INTERVAL '1 month'),
  
  -- TEST FRANCHISE customers
  ('00000006-0000-0000-0000-000000000006', 'customer', NULL, 'Test User One', '+81-90-6789-0123', 'basic', true, NOW() - INTERVAL '1 month'),
  ('00000007-0000-0000-0000-000000000007', 'customer', NULL, 'Test User Two', '+81-90-7890-1234', 'premium', true, NOW() - INTERVAL '3 weeks')
ON CONFLICT (user_id) DO NOTHING;

-- Insert sample payments for the last 3 months to show trends
-- Month 1 (3 months ago)
INSERT INTO public.payments (id, user_id, franchise_id, location_id, amount_cents, status, stripe_payment_intent_id, payment_category, commission_cents, created_at)
VALUES 
  -- Tokyo Central - Month 1
  ('pay001-month1-tokyo-001', '00000001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 300000, 'completed', 'pi_test_001', 'pay_per_use', 36000, NOW() - INTERVAL '3 months' + INTERVAL '1 day'),
  ('pay002-month1-tokyo-002', '00000002-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 250000, 'completed', 'pi_test_002', 'pay_per_use', 30000, NOW() - INTERVAL '3 months' + INTERVAL '5 days'),
  
  -- Osaka Branch - Month 1
  ('pay003-month1-osaka-001', '00000004-0000-0000-0000-000000000004', '22222222-2222-2222-2222-222222222222', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 200000, 'completed', 'pi_test_003', 'pay_per_use', 20000, NOW() - INTERVAL '3 months' + INTERVAL '10 days'),
  
  -- Month 2 (2 months ago) - Higher values to show growth
  -- Tokyo Central - Month 2
  ('pay004-month2-tokyo-001', '00000001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 350000, 'completed', 'pi_test_004', 'pay_per_use', 42000, NOW() - INTERVAL '2 months' + INTERVAL '2 days'),
  ('pay005-month2-tokyo-002', '00000002-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 280000, 'completed', 'pi_test_005', 'pay_per_use', 33600, NOW() - INTERVAL '2 months' + INTERVAL '7 days'),
  ('pay006-month2-tokyo-003', '00000003-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 400000, 'completed', 'pi_test_006', 'pay_per_use', 48000, NOW() - INTERVAL '2 months' + INTERVAL '15 days'),
  
  -- Osaka Branch - Month 2
  ('pay007-month2-osaka-001', '00000004-0000-0000-0000-000000000004', '22222222-2222-2222-2222-222222222222', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 320000, 'completed', 'pi_test_007', 'pay_per_use', 32000, NOW() - INTERVAL '2 months' + INTERVAL '8 days'),
  ('pay008-month2-osaka-002', '00000005-0000-0000-0000-000000000005', '22222222-2222-2222-2222-222222222222', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 180000, 'completed', 'pi_test_008', 'pay_per_use', 18000, NOW() - INTERVAL '2 months' + INTERVAL '20 days'),
  
  -- Month 3 (Current month) - Highest values to show continued growth
  -- Tokyo Central - Current Month
  ('pay009-month3-tokyo-001', '00000001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 450000, 'completed', 'pi_test_009', 'pay_per_use', 54000, NOW() - INTERVAL '15 days'),
  ('pay010-month3-tokyo-002', '00000002-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 380000, 'completed', 'pi_test_010', 'pay_per_use', 45600, NOW() - INTERVAL '10 days'),
  ('pay011-month3-tokyo-003', '00000003-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 500000, 'completed', 'pi_test_011', 'pay_per_use', 60000, NOW() - INTERVAL '5 days'),
  
  -- Osaka Branch - Current Month  
  ('pay012-month3-osaka-001', '00000004-0000-0000-0000-000000000004', '22222222-2222-2222-2222-222222222222', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 420000, 'completed', 'pi_test_012', 'pay_per_use', 42000, NOW() - INTERVAL '12 days'),
  ('pay013-month3-osaka-002', '00000005-0000-0000-0000-000000000005', '22222222-2222-2222-2222-222222222222', 'cccccccc-cccc-cccc-cccc-cccccccccccc', 290000, 'completed', 'pi_test_013', 'pay_per_use', 29000, NOW() - INTERVAL '3 days'),
  
  -- TEST FRANCHISE - Current Month (smaller amounts)
  ('pay014-month3-test-001', '00000006-0000-0000-0000-000000000006', 'd572337d-ec52-43d2-b0bb-ddfb29cda810', NULL, 150000, 'completed', 'pi_test_014', 'pay_per_use', 15000, NOW() - INTERVAL '8 days'),
  ('pay015-month3-test-002', '00000007-0000-0000-0000-000000000007', 'd572337d-ec52-43d2-b0bb-ddfb29cda810', NULL, 200000, 'completed', 'pi_test_015', 'pay_per_use', 20000, NOW() - INTERVAL '2 days')
ON CONFLICT (id) DO NOTHING;

COMMIT;
