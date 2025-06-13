-- Corelax DB Migration Script (v2.1 - Corrected)
-- This script will:
-- 1. Drop the old tables (users, payments, chairs, sessions) and their related objects.
-- 2. Create the new, normalized schema with proper types, relations, and functions.
-- 3. Correctly implement the partial unique index for active subscriptions.

BEGIN; -- Start transaction

/********************************************************************/
/* PHASE 1: TEARDOWN - Drop old objects in reverse dependency order */
/********************************************************************/

DROP TABLE IF EXISTS public.sessions CASCADE;
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.chairs CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;
DROP FUNCTION IF EXISTS public.update_updated_at_column();


/********************************************************************/
/* PHASE 2: SETUP - Create the new, robust schema                 */
/********************************************************************/

-- 2.1: ENUM TYPES for data integrity
CREATE TYPE public.membership_type_enum   AS ENUM ('basic','premium','vip');
CREATE TYPE public.subscription_status_enum AS ENUM ('active','inactive','cancelled');
CREATE TYPE public.payment_status_enum    AS ENUM ('pending','requires_action','completed','failed','refunded');
CREATE TYPE public.session_status_enum    AS ENUM ('active','completed','cancelled','expired','error');
CREATE TYPE public.chair_type_enum        AS ENUM ('massage_chair', 'oxygen_capsule');
CREATE TYPE public.chair_status_enum      AS ENUM ('available','occupied','maintenance','offline');
CREATE TYPE public.door_event_enum        AS ENUM ('entry','exit','denied');

-- 2.2: HELPER FUNCTION for auto-updating 'updated_at' timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2.3: LOCATIONS TABLE (parlors / stores)
CREATE TABLE public.locations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  address         TEXT,
  timezone        TEXT DEFAULT 'Asia/Tokyo',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER trg_locations_u BEFORE UPDATE ON public.locations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2.4: PROFILES TABLE (extends supabase.auth.users)
CREATE TABLE public.profiles (
  user_id         UUID PRIMARY KEY
                  REFERENCES auth.users(id) ON DELETE CASCADE,
  name            TEXT,
  phone           VARCHAR(20) UNIQUE,
  membership_type public.membership_type_enum DEFAULT 'basic',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER trg_profiles_u BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2.5: MEMBERSHIP PLANS TABLE (lookup for subscriptions)
CREATE TABLE public.membership_plans (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                TEXT UNIQUE NOT NULL,
  membership_type     public.membership_type_enum UNIQUE NOT NULL,
  price_cents_monthly INTEGER NOT NULL,
  stripe_price_id     TEXT UNIQUE,
  included_minutes    INTEGER DEFAULT 120,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER trg_membership_plans_u BEFORE UPDATE ON public.membership_plans
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2.6: SUBSCRIPTIONS TABLE (user's membership status)
CREATE TABLE public.subscriptions (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                 UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  membership_plan_id      UUID NOT NULL REFERENCES public.membership_plans(id),
  status                  public.subscription_status_enum DEFAULT 'inactive',
  stripe_subscription_id  TEXT UNIQUE,
  current_period_start    TIMESTAMPTZ,
  current_period_end      TIMESTAMPTZ,
  cancel_at_period_end    BOOLEAN DEFAULT FALSE,
  created_at              TIMESTAMPTZ DEFAULT NOW(),
  updated_at              TIMESTAMPTZ DEFAULT NOW()
  -- The incorrect UNIQUE constraint has been removed from here.
);
CREATE TRIGGER trg_subscriptions_u BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- *** FIX IS HERE ***
-- Create a partial unique index to enforce that a user can only have one 'active' subscription.
CREATE UNIQUE INDEX idx_one_active_subscription_per_user
ON public.subscriptions (user_id)
WHERE (status = 'active');

-- 2.7: CHAIRS TABLE (equipment metadata)
CREATE TABLE public.chairs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id         UUID NOT NULL REFERENCES public.locations(id) ON DELETE CASCADE,
  chair_number        INTEGER NOT NULL,
  chair_type          public.chair_type_enum NOT NULL,
  status              public.chair_status_enum DEFAULT 'available',
  last_maintenance    TIMESTAMPTZ,
  total_usage_minutes INTEGER DEFAULT 0,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (location_id, chair_number)
);
CREATE TRIGGER trg_chairs_u BEFORE UPDATE ON public.chairs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2.8: PAYMENTS TABLE (Stripe-centric ledger)
CREATE TABLE public.payments (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                  UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  amount_cents             INTEGER NOT NULL,
  currency                 CHAR(3) DEFAULT 'JPY',
  status                   public.payment_status_enum DEFAULT 'pending',
  stripe_payment_intent_id TEXT UNIQUE NOT NULL,
  stripe_customer_id       TEXT,
  payment_category         TEXT NOT NULL CHECK (payment_category IN ('membership','pay_per_use')),
  created_at               TIMESTAMPTZ DEFAULT NOW(),
  updated_at               TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_payments_user_id ON public.payments(user_id);
CREATE TRIGGER trg_payments_u BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2.9: SESSIONS TABLE (actual usage)
CREATE TABLE public.sessions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  chair_id          UUID NOT NULL REFERENCES public.chairs(id) ON DELETE RESTRICT,
  payment_id        UUID REFERENCES public.payments(id) ON DELETE SET NULL,
  start_time        TIMESTAMPTZ NOT NULL,
  end_time          TIMESTAMPTZ,
  duration_minutes  INTEGER,
  status            public.session_status_enum DEFAULT 'active',
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (chair_id, start_time),
  CHECK (end_time IS NULL OR end_time >= start_time)
);
CREATE INDEX idx_sessions_user_id ON public.sessions(user_id);
CREATE INDEX idx_sessions_chair_id ON public.sessions(chair_id);

-- 2.10: TRIGGER FUNCTION to finalize sessions automatically
CREATE OR REPLACE FUNCTION public.finalize_session() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.end_time IS NOT NULL AND NEW.duration_minutes IS NULL THEN
     NEW.duration_minutes := FLOOR(EXTRACT(EPOCH FROM (NEW.end_time - NEW.start_time)) / 60);
  END IF;

  IF NEW.status = 'completed' THEN
     UPDATE public.chairs
       SET status = 'available',
           total_usage_minutes = total_usage_minutes + COALESCE(NEW.duration_minutes, 0),
           updated_at = NOW()
     WHERE id = NEW.chair_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sessions_bu BEFORE UPDATE ON public.sessions
  FOR EACH ROW EXECUTE FUNCTION public.finalize_session();

-- 2.11: DOOR ACCESS LOGS TABLE
CREATE TABLE public.door_events (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES public.profiles(user_id) ON DELETE SET NULL,
  location_id   UUID NOT NULL REFERENCES public.locations(id) ON DELETE CASCADE,
  event_type    public.door_event_enum NOT NULL,
  event_time    TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_door_events_loc_time ON public.door_events(location_id, event_time DESC);

-- 2.12: ROW LEVEL SECURITY (RLS) Policies
ALTER TABLE public.profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments      ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile." ON public.profiles
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can view their own subscriptions." ON public.subscriptions
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can view their own sessions." ON public.sessions
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can view their own payments." ON public.payments
  FOR SELECT USING (user_id = auth.uid());


  -- Allow users to insert their own profile
CREATE POLICY "Profiles: users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Allow users to update their own profile  
CREATE POLICY "Profiles: users can update own profile" ON profiles
  FOR UPDATE USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Allow users to delete their own profile (optional)
CREATE POLICY "Profiles: users can delete own profile" ON profiles
  FOR DELETE USING (user_id = auth.uid());

COMMIT; -- End transaction
