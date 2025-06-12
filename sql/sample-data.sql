-- Sample users
INSERT INTO users (email, name, phone, membership_type, subscription_status, total_sessions, total_spent, last_visit) VALUES
('john.doe@example.com', 'John Doe', '+1234567890', 'premium', 'active', 15, 450.00, NOW() - INTERVAL '2 days'),
('jane.smith@example.com', 'Jane Smith', '+1234567891', 'basic', 'active', 8, 240.00, NOW() - INTERVAL '1 week'),
('bob.wilson@example.com', 'Bob Wilson', '+1234567892', 'vip', 'active', 25, 850.00, NOW() - INTERVAL '1 day'),
('alice.brown@example.com', 'Alice Brown', '+1234567893', 'basic', 'inactive', 3, 90.00, NOW() - INTERVAL '2 months'),
('charlie.davis@example.com', 'Charlie Davis', '+1234567894', 'premium', 'cancelled', 12, 360.00, NOW() - INTERVAL '3 weeks');

-- Sample chairs
INSERT INTO chairs (chair_number, chair_type, status, total_usage_hours) VALUES
(1, 'massage_chair', 'available', 1250),
(2, 'massage_chair', 'occupied', 1100),
(3, 'massage_chair', 'available', 980),
(4, 'massage_chair', 'maintenance', 1500),
(5, 'massage_chair', 'available', 750),
(6, 'oxygen_capsule', 'available', 600),
(7, 'oxygen_capsule', 'occupied', 520),
(8, 'oxygen_capsule', 'available', 890);

-- Sample payments (using fake Stripe payment intent IDs)
INSERT INTO payments (user_id, amount, status, stripe_payment_intent_id, session_type, session_duration) 
SELECT 
  u.id, 
  30.00, 
  'completed', 
  'pi_fake_' || generate_random_uuid(), 
  'massage_chair', 
  60
FROM users u 
WHERE u.email = 'john.doe@example.com';

INSERT INTO payments (user_id, amount, status, stripe_payment_intent_id, session_type, session_duration) 
SELECT 
  u.id, 
  25.00, 
  'completed', 
  'pi_fake_' || generate_random_uuid(), 
  'oxygen_capsule', 
  45
FROM users u 
WHERE u.email = 'jane.smith@example.com';

INSERT INTO payments (user_id, amount, status, stripe_payment_intent_id, session_type, session_duration) 
SELECT 
  u.id, 
  50.00, 
  'pending', 
  'pi_fake_' || generate_random_uuid(), 
  'massage_chair', 
  90
FROM users u 
WHERE u.email = 'bob.wilson@example.com';