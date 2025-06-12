-- Seed data for Corelax Dashboard
-- Run this after applying the schema to populate test data

-- Insert test locations
INSERT INTO locations (id, name, address, timezone) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'Downtown Parlor', '123 Main Street, Tokyo', 'Asia/Tokyo'),
  ('550e8400-e29b-41d4-a716-446655440002', 'Shibuya Branch', '456 Shibuya Street, Tokyo', 'Asia/Tokyo'),
  ('550e8400-e29b-41d4-a716-446655440003', 'Osaka Center', '789 Osaka Avenue, Osaka', 'Asia/Tokyo');

-- Insert membership plans
INSERT INTO membership_plans (id, name, membership_type, price_cents_monthly, included_minutes) VALUES
  ('550e8400-e29b-41d4-a716-446655440010', 'Basic Plan', 'basic', 2980, 120),
  ('550e8400-e29b-41d4-a716-446655440011', 'Premium Plan', 'premium', 4980, 240),
  ('550e8400-e29b-41d4-a716-446655440012', 'VIP Plan', 'vip', 8980, 480);

-- Insert test chairs
INSERT INTO chairs (id, location_id, chair_number, chair_type, status, total_usage_minutes) VALUES
  ('550e8400-e29b-41d4-a716-446655440020', '550e8400-e29b-41d4-a716-446655440001', 1, 'massage_chair', 'available', 1234),
  ('550e8400-e29b-41d4-a716-446655440021', '550e8400-e29b-41d4-a716-446655440001', 2, 'massage_chair', 'occupied', 2345),
  ('550e8400-e29b-41d4-a716-446655440022', '550e8400-e29b-41d4-a716-446655440001', 3, 'massage_chair', 'maintenance', 987),
  ('550e8400-e29b-41d4-a716-446655440023', '550e8400-e29b-41d4-a716-446655440001', 4, 'massage_chair', 'offline', 654),
  ('550e8400-e29b-41d4-a716-446655440024', '550e8400-e29b-41d4-a716-446655440002', 1, 'massage_chair', 'available', 3456),
  ('550e8400-e29b-41d4-a716-446655440025', '550e8400-e29b-41d4-a716-446655440002', 2, 'massage_chair', 'available', 4567),
  ('550e8400-e29b-41d4-a716-446655440026', '550e8400-e29b-41d4-a716-446655440002', 3, 'massage_chair', 'occupied', 5678),
  ('550e8400-e29b-41d4-a716-446655440027', '550e8400-e29b-41d4-a716-446655440003', 1, 'massage_chair', 'available', 2341);

-- Insert test users (profiles) - requires auth.users to exist first
-- You'll need to create users through Supabase Auth first, then run:
-- INSERT INTO profiles (user_id, name, phone, membership_type) VALUES
--   ('auth-user-id-1', 'John Doe', '+81-90-1234-5678', 'premium'),
--   ('auth-user-id-2', 'Jane Smith', '+81-90-8765-4321', 'basic'),
--   ('auth-user-id-3', 'Bob Johnson', '+81-90-1111-2222', 'vip');

-- Insert test payments (requires user_ids from profiles)
-- INSERT INTO payments (id, user_id, amount_cents, status, stripe_payment_intent_id, payment_category) VALUES
--   ('550e8400-e29b-41d4-a716-446655440030', 'auth-user-id-1', 3000, 'completed', 'pi_test_1234567890', 'pay_per_use'),
--   ('550e8400-e29b-41d4-a716-446655440031', 'auth-user-id-2', 2980, 'completed', 'pi_test_0987654321', 'membership'),
--   ('550e8400-e29b-41d4-a716-446655440032', 'auth-user-id-3', 5000, 'pending', 'pi_test_1111111111', 'pay_per_use');

-- Insert test sessions (requires user_ids and chair_ids)
-- INSERT INTO sessions (id, user_id, chair_id, start_time, end_time, status, duration_minutes) VALUES
--   ('550e8400-e29b-41d4-a716-446655440040', 'auth-user-id-1', '550e8400-e29b-41d4-a716-446655440021', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour', 'completed', 60),
--   ('550e8400-e29b-41d4-a716-446655440041', 'auth-user-id-2', '550e8400-e29b-41d4-a716-446655440026', NOW() - INTERVAL '30 minutes', NULL, 'active', NULL),
--   ('550e8400-e29b-41d4-a716-446655440042', 'auth-user-id-3', '550e8400-e29b-41d4-a716-446655440020', NOW() - INTERVAL '3 hours', NOW() - INTERVAL '2 hours 30 minutes', 'completed', 30);

-- Insert test door events (requires user_ids and location_ids)
-- INSERT INTO door_events (id, user_id, location_id, event_type, event_time) VALUES
--   ('550e8400-e29b-41d4-a716-446655440050', 'auth-user-id-1', '550e8400-e29b-41d4-a716-446655440001', 'entry', NOW() - INTERVAL '2 hours'),
--   ('550e8400-e29b-41d4-a716-446655440051', 'auth-user-id-1', '550e8400-e29b-41d4-a716-446655440001', 'exit', NOW() - INTERVAL '1 hour'),
--   ('550e8400-e29b-41d4-a716-446655440052', 'auth-user-id-2', '550e8400-e29b-41d4-a716-446655440002', 'entry', NOW() - INTERVAL '30 minutes'),
--   ('550e8400-e29b-41d4-a716-446655440053', 'auth-user-id-3', '550e8400-e29b-41d4-a716-446655440001', 'denied', NOW() - INTERVAL '4 hours');

-- Update chair statuses to reflect active sessions
UPDATE chairs SET status = 'occupied' WHERE id IN (
  '550e8400-e29b-41d4-a716-446655440021',
  '550e8400-e29b-41d4-a716-446655440026'
);

-- Note: To fully populate the database with user-related data:
-- 1. Create test users through Supabase Auth UI or auth API
-- 2. Note their user IDs from auth.users table
-- 3. Uncomment and run the INSERT statements above with actual user IDs
-- 4. Create test subscriptions linking users to membership plans