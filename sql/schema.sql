BEGIN; -- Start transaction

/********************************************************************/
/* PHASE 1: TEARDOWN - Drop old objects in reverse dependency order */
/********************************************************************/

-- Drop policies first to avoid dependencies
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.franchises DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_assignments DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.chairs DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments DISABLE ROW LEVEL SECURITY;

-- Drop tables
DROP TABLE IF EXISTS public.door_events CASCADE;
DROP TABLE IF EXISTS public.sessions CASCADE;
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.chairs CASCADE;
DROP TABLE IF EXISTS public.subscriptions CASCADE;
DROP TABLE IF EXISTS public.membership_plans CASCADE;
DROP TABLE IF EXISTS public.staff_assignments CASCADE;
DROP TABLE IF EXISTS public.locations CASCADE;
DROP TABLE IF EXISTS public.franchises CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Drop all functions
DROP FUNCTION IF EXISTS public.set_updated_at();
DROP FUNCTION IF EXISTS public.finalize_session();
DROP FUNCTION IF EXISTS public.check_staff_role();
DROP FUNCTION IF EXISTS public.get_my_role();
DROP FUNCTION IF EXISTS public.get_my_franchise_id();
DROP FUNCTION IF EXISTS public.current_user_role();
DROP FUNCTION IF EXISTS public.sync_profile_to_auth_user();

-- Drop all enums
DROP TYPE IF EXISTS public.user_role_enum CASCADE;
DROP TYPE IF EXISTS public.membership_type_enum CASCADE;
DROP TYPE IF EXISTS public.subscription_status_enum CASCADE;
DROP TYPE IF EXISTS public.payment_status_enum CASCADE;
DROP TYPE IF EXISTS public.session_status_enum CASCADE;
DROP TYPE IF EXISTS public.chair_type_enum CASCADE;
DROP TYPE IF EXISTS public.chair_status_enum CASCADE;
DROP TYPE IF EXISTS public.door_event_enum CASCADE;
DROP TYPE IF EXISTS public.franchise_status_enum CASCADE;
DROP TYPE IF EXISTS public.owner_type_enum CASCADE;
DROP TYPE IF EXISTS public.commission_type_enum CASCADE;


/********************************************************************/
/* PHASE 2: SETUP - Create the new franchise-aware schema         */
/********************************************************************/

-- 2.1: ENUM TYPES for data integrity
CREATE TYPE public.user_role_enum AS ENUM ('master_admin', 'franchisee', 'staff', 'customer');
CREATE TYPE public.membership_type_enum AS ENUM ('basic','premium','vip');
CREATE TYPE public.subscription_status_enum AS ENUM ('active','inactive','cancelled');
CREATE TYPE public.payment_status_enum AS ENUM ('pending','requires_action','completed','failed','refunded');
CREATE TYPE public.session_status_enum AS ENUM ('active','completed','cancelled','expired','error');
CREATE TYPE public.chair_type_enum AS ENUM ('massage_chair', 'oxygen_capsule');
CREATE TYPE public.chair_status_enum AS ENUM ('available','occupied','maintenance','offline');
CREATE TYPE public.door_event_enum AS ENUM ('entry','exit','denied');
CREATE TYPE public.franchise_status_enum AS ENUM ('active', 'inactive', 'suspended', 'terminated');
CREATE TYPE public.owner_type_enum AS ENUM ('individual', 'business');
CREATE TYPE public.commission_type_enum AS ENUM ('percentage', 'fixed');


/********************************************************************/
/* PHASE 2.2: HELPER FUNCTIONS (Consolidated and Idempotent)        */
/********************************************************************/

-- HELPER for auto-updating 'updated_at' timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- HELPER to sync profile changes to the user's JWT metadata
CREATE OR REPLACE FUNCTION public.sync_profile_to_auth_user()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE auth.users
  SET raw_app_meta_data = raw_app_meta_data || 
    jsonb_build_object(
      'user_role', NEW.role,
      'franchise_id', NEW.franchise_id
    )
  WHERE id = NEW.user_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
SET search_path = public;

-- RLS HELPER to get role from JWT (avoids infinite loops)
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS public.user_role_enum AS $$
BEGIN
  RETURN (auth.jwt() -> 'app_metadata' ->> 'user_role')::public.user_role_enum;
EXCEPTION
  WHEN others THEN RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;

-- RLS HELPER to get franchise_id from JWT (avoids infinite loops)
CREATE OR REPLACE FUNCTION public.get_my_franchise_id()
RETURNS uuid AS $$
BEGIN
  RETURN (auth.jwt() -> 'app_metadata' ->> 'franchise_id')::uuid;
EXCEPTION
  WHEN others THEN RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;

-- RLS HELPER to check staff role before assignment
CREATE OR REPLACE FUNCTION public.check_staff_role()
RETURNS TRIGGER AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = NEW.staff_user_id AND role = 'staff'
  ) THEN
    RAISE EXCEPTION 'Assigned user must have staff role';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- RLS HELPER to finalize session details automatically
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

-- RLS HELPER WRAPPER to get current user's role easily in policies
CREATE OR REPLACE FUNCTION public.current_user_role() RETURNS public.user_role_enum AS $$
  SELECT public.get_my_role();
$$ LANGUAGE sql STABLE;


/********************************************************************/
/* PHASE 2.3: TABLE AND TRIGGER CREATION                            */
/********************************************************************/

-- FRANCHISES TABLE
CREATE TABLE public.franchises (
  id                          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                        TEXT NOT NULL,
  owner_name                  TEXT NOT NULL,
  owner_type                  public.owner_type_enum NOT NULL DEFAULT 'individual',
  business_registration_number TEXT,
  tax_id                      TEXT,
  contact_email               TEXT UNIQUE NOT NULL,
  contact_phone               VARCHAR(20),
  contract_start              DATE NOT NULL,
  contract_end                DATE,
  commission_type             public.commission_type_enum NOT NULL DEFAULT 'percentage',
  commission_rate             DECIMAL(5,4) DEFAULT 0.1000,
  commission_fixed_amount     INTEGER, -- amount in cents
  status                      public.franchise_status_enum NOT NULL DEFAULT 'active',
  address                     TEXT,
  created_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- Constraints for commission system
  CONSTRAINT commission_consistency CHECK (
    (commission_type = 'percentage' AND commission_rate IS NOT NULL AND commission_fixed_amount IS NULL) OR
    (commission_type = 'fixed' AND commission_fixed_amount IS NOT NULL AND commission_rate IS NULL)
  ),
  
  -- Constraint for business entity fields
  CONSTRAINT business_entity_consistency CHECK (
    (owner_type = 'individual') OR
    (owner_type = 'business' AND business_registration_number IS NOT NULL)
  )
);
CREATE TRIGGER trg_franchises_u BEFORE UPDATE ON public.franchises
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Create indexes for franchise enhancements
CREATE INDEX idx_franchises_business_registration ON public.franchises(business_registration_number) 
  WHERE business_registration_number IS NOT NULL;
CREATE INDEX idx_franchises_tax_id ON public.franchises(tax_id) 
  WHERE tax_id IS NOT NULL;

-- LOCATIONS TABLE
CREATE TABLE public.locations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  franchise_id    UUID NOT NULL REFERENCES public.franchises(id) ON DELETE CASCADE,
  name            TEXT NOT NULL,
  address         TEXT,
  timezone        TEXT DEFAULT 'Asia/Tokyo',
  operating_hours JSONB,
  capacity        INTEGER DEFAULT 10,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER trg_locations_u BEFORE UPDATE ON public.locations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_locations_franchise_id ON public.locations(franchise_id);

-- PROFILES TABLE
CREATE TABLE public.profiles (
  user_id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role              public.user_role_enum NOT NULL DEFAULT 'customer',
  franchise_id      UUID REFERENCES public.franchises(id) ON DELETE SET NULL,
  name              TEXT,
  phone             VARCHAR(20) UNIQUE,
  membership_type   public.membership_type_enum DEFAULT 'basic',
  is_approved       BOOLEAN DEFAULT FALSE,
  approved_by       UUID REFERENCES public.profiles(user_id) ON DELETE SET NULL,
  approved_at       TIMESTAMPTZ,
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT role_franchise_consistency CHECK (
    (role = 'master_admin' AND franchise_id IS NULL) OR
    (role IN ('franchisee', 'staff') AND franchise_id IS NOT NULL) OR
    (role = 'customer' AND franchise_id IS NULL)
  )
);
CREATE TRIGGER trg_profiles_u BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
-- !! IMPORTANT !! This trigger syncs role/franchise changes to the JWT
CREATE TRIGGER on_profile_change
  AFTER INSERT OR UPDATE OF role, franchise_id ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.sync_profile_to_auth_user();
CREATE INDEX idx_profiles_franchise_id ON public.profiles(franchise_id);
CREATE INDEX idx_profiles_role ON public.profiles(role);

-- STAFF ASSIGNMENTS TABLE
CREATE TABLE public.staff_assignments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_user_id   UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  location_id     UUID NOT NULL REFERENCES public.locations(id) ON DELETE CASCADE,
  is_manager      BOOLEAN DEFAULT FALSE,
  assigned_at     TIMESTAMPTZ DEFAULT NOW(),
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(staff_user_id, location_id)
);
CREATE TRIGGER trg_check_staff_role
  BEFORE INSERT OR UPDATE ON public.staff_assignments
  FOR EACH ROW EXECUTE FUNCTION check_staff_role();
CREATE INDEX idx_staff_assignments_location ON public.staff_assignments(location_id);

-- MEMBERSHIP PLANS TABLE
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

-- SUBSCRIPTIONS TABLE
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
);
CREATE TRIGGER trg_subscriptions_u BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE UNIQUE INDEX idx_one_active_subscription_per_user
  ON public.subscriptions (user_id)
  WHERE (status = 'active');

-- CHAIRS TABLE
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
CREATE INDEX idx_chairs_location_id ON public.chairs(location_id);

-- PAYMENTS TABLE
CREATE TABLE public.payments (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                  UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  franchise_id             UUID REFERENCES public.franchises(id) ON DELETE SET NULL,
  location_id              UUID REFERENCES public.locations(id) ON DELETE SET NULL,
  amount_cents             INTEGER NOT NULL,
  currency                 CHAR(3) DEFAULT 'JPY',
  status                   public.payment_status_enum DEFAULT 'pending',
  stripe_payment_intent_id TEXT UNIQUE NOT NULL,
  stripe_customer_id       TEXT,
  payment_category         TEXT NOT NULL CHECK (payment_category IN ('membership','pay_per_use')),
  commission_cents         INTEGER DEFAULT 0,
  created_at               TIMESTAMPTZ DEFAULT NOW(),
  updated_at               TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER trg_payments_u BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_payments_user_id ON public.payments(user_id);
CREATE INDEX idx_payments_franchise_id ON public.payments(franchise_id);
CREATE INDEX idx_payments_location_id ON public.payments(location_id);

-- SESSIONS TABLE
CREATE TABLE public.sessions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  chair_id          UUID NOT NULL REFERENCES public.chairs(id) ON DELETE RESTRICT,
  location_id       UUID NOT NULL REFERENCES public.locations(id) ON DELETE RESTRICT,
  franchise_id      UUID NOT NULL REFERENCES public.franchises(id) ON DELETE RESTRICT,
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
CREATE TRIGGER trg_sessions_bu BEFORE UPDATE ON public.sessions
  FOR EACH ROW EXECUTE FUNCTION public.finalize_session();
CREATE INDEX idx_sessions_user_id ON public.sessions(user_id);
CREATE INDEX idx_sessions_chair_id ON public.sessions(chair_id);
CREATE INDEX idx_sessions_franchise_id ON public.sessions(franchise_id);
CREATE INDEX idx_sessions_location_id ON public.sessions(location_id);

-- DOOR ACCESS LOGS TABLE
CREATE TABLE public.door_events (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES public.profiles(user_id) ON DELETE SET NULL,
  location_id   UUID NOT NULL REFERENCES public.locations(id) ON DELETE CASCADE,
  event_type    public.door_event_enum NOT NULL,
  event_time    TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_door_events_loc_time ON public.door_events(location_id, event_time DESC);

-- MONTHLY PERFORMANCE TRACKING TABLE
CREATE TABLE public.monthly_performance (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  franchise_id           UUID NOT NULL REFERENCES public.franchises(id) ON DELETE CASCADE,
  location_id            UUID NOT NULL REFERENCES public.locations(id) ON DELETE CASCADE,
  year                   INTEGER NOT NULL,
  month                  INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
  
  -- Revenue metrics
  total_revenue_cents    INTEGER DEFAULT 0,
  commission_cents       INTEGER DEFAULT 0,
  
  -- Usage metrics
  total_sessions         INTEGER DEFAULT 0,
  total_users            INTEGER DEFAULT 0,
  unique_users           INTEGER DEFAULT 0,
  total_minutes_used     INTEGER DEFAULT 0,
  
  -- Chair utilization
  available_chair_hours  INTEGER DEFAULT 0,
  utilized_chair_hours   INTEGER DEFAULT 0,
  utilization_rate       DECIMAL(5,2) DEFAULT 0.00,
  
  -- Timestamps
  created_at             TIMESTAMPTZ DEFAULT NOW(),
  updated_at             TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(franchise_id, location_id, year, month)
);
CREATE TRIGGER trg_monthly_performance_u BEFORE UPDATE ON public.monthly_performance
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE INDEX idx_monthly_performance_franchise_date ON public.monthly_performance(franchise_id, year DESC, month DESC);
CREATE INDEX idx_monthly_performance_location_date ON public.monthly_performance(location_id, year DESC, month DESC);


/********************************************************************/
/* PHASE 2.4: ROW LEVEL SECURITY (RLS) POLICIES                     */
/********************************************************************/

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.franchises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.monthly_performance ENABLE ROW LEVEL SECURITY;

-- Master Admin Policies
CREATE POLICY "Master admin access" ON public.franchises FOR ALL USING (current_user_role() = 'master_admin');
CREATE POLICY "Master admin access" ON public.locations FOR ALL USING (current_user_role() = 'master_admin');

-- Franchisee Policies
CREATE POLICY "Franchisee can see their own franchise" ON public.franchises FOR SELECT USING (id = public.get_my_franchise_id());
CREATE POLICY "Franchisee can manage their own locations" ON public.locations FOR ALL USING (franchise_id = public.get_my_franchise_id());

-- Staff Policies
CREATE POLICY "Staff can see their assigned locations" ON public.locations FOR SELECT USING (id IN (SELECT sa.location_id FROM public.staff_assignments sa WHERE sa.staff_user_id = auth.uid()));

-- Profiles Policies
-- This uses auth.uid() directly and has NO helper functions. It will resolve instantly.
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT
  USING (auth.uid() = user_id);


-- 3. Create a policy for admins/staff to SELECT other relevant profiles.
-- This can use the helper functions, as it's for more complex cases.
CREATE POLICY "Admins and staff can view relevant profiles" ON public.profiles
  FOR SELECT
  USING (
    (current_user_role() = 'master_admin') OR
    (current_user_role() = 'franchisee' AND franchise_id = get_my_franchise_id()) OR
    (current_user_role() = 'staff' AND franchise_id = get_my_franchise_id())
  );


-- 4. Create a policy for users to UPDATE their own profile.
CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);


-- 5. Create a policy for admins to update other relevant profiles.
CREATE POLICY "Admins can update relevant profiles" ON public.profiles
  FOR UPDATE
  USING (
    (current_user_role() = 'master_admin') OR
    (current_user_role() = 'franchisee' AND franchise_id = get_my_franchise_id())
  )
  WITH CHECK (
    (current_user_role() = 'master_admin') OR
    (current_user_role() = 'franchisee' AND franchise_id = get_my_franchise_id())
  );

-- Other Table Policies
CREATE POLICY "Users can access their own data" ON public.subscriptions FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Multi-role access for sessions" ON public.sessions FOR ALL
  USING (
    (current_user_role() = 'master_admin') OR
    (current_user_role() = 'franchisee' AND franchise_id = public.get_my_franchise_id()) OR
    (current_user_role() = 'staff' AND location_id IN (SELECT location_id FROM public.staff_assignments WHERE staff_user_id = auth.uid())) OR
    (user_id = auth.uid())
  );

CREATE POLICY "Multi-role access for payments" ON public.payments FOR ALL
  USING (
    (current_user_role() = 'master_admin') OR
    (current_user_role() = 'franchisee' AND franchise_id = public.get_my_franchise_id()) OR
    (current_user_role() = 'staff' AND location_id IN (SELECT location_id FROM public.staff_assignments WHERE staff_user_id = auth.uid())) OR
    (user_id = auth.uid())
  );

CREATE POLICY "Multi-role access for monthly performance" ON public.monthly_performance FOR ALL
  USING (
    (current_user_role() = 'master_admin') OR
    (current_user_role() = 'franchisee' AND franchise_id = public.get_my_franchise_id()) OR
    (current_user_role() = 'staff' AND location_id IN (
      SELECT location_id FROM public.staff_assignments WHERE staff_user_id = auth.uid()
    ))
  );


/********************************************************************/
/* PHASE 3: SEED DATA                                               */
/********************************************************************/

INSERT INTO public.franchises (id, name, owner_name, contact_email, contact_phone, contract_start, commission_rate)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'Tokyo Central', 'Yamada Taro', 'yamada@tokyo-central.com', '+81-3-1234-5678', '2024-01-01', 0.12),
  ('22222222-2222-2222-2222-222222222222', 'Osaka Branch', 'Tanaka Hanako', 'tanaka@osaka-branch.com', '+81-6-8765-4321', '2024-02-01', 0.10);

INSERT INTO public.locations (id, franchise_id, name, address, capacity)
VALUES 
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Shibuya Parlor', '1-1-1 Shibuya, Tokyo', 15),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', 'Shinjuku Parlor', '2-2-2 Shinjuku, Tokyo', 20),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-2222-2222-2222-222222222222', 'Namba Parlor', '3-3-3 Namba, Osaka', 12);

INSERT INTO public.membership_plans (name, membership_type, price_cents_monthly, included_minutes)
VALUES 
  ('Basic Plan', 'basic', 300000, 120),
  ('Premium Plan', 'premium', 500000, 240),
  ('VIP Plan', 'vip', 800000, 480);



COMMIT; -- End transaction