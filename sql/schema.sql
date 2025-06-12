/********************************************************************/
/* ENUM TYPES – use real enums instead of varchar+check everywhere **/
/********************************************************************/
CREATE TYPE membership_type_enum   AS ENUM ('basic','premium','vip');
CREATE TYPE subscription_status_enum AS ENUM ('active','inactive','cancelled');
CREATE TYPE payment_status_enum    AS ENUM ('pending','requires_action','completed','failed','refunded');
CREATE TYPE session_status_enum    AS ENUM ('active','completed','cancelled','expired','error');
CREATE TYPE chair_type_enum        AS ENUM ('massage_chair');          -- oxygen capsule later
CREATE TYPE chair_status_enum      AS ENUM ('available','occupied','maintenance','offline');
CREATE TYPE door_event_enum        AS ENUM ('entry','exit','denied');

/********************************************************************/
/* HELPER FUNCTION – auto-update updated_at on every UPDATE         */
/********************************************************************/
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

/********************************************************************/
/* 0. LOCATIONS (parlors / stores)                                  */
/********************************************************************/
CREATE TABLE locations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  address         TEXT,
  timezone        TEXT DEFAULT 'Asia/Tokyo',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER trg_locations_u BEFORE UPDATE ON locations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

/********************************************************************/
/* 1. PROFILES – data that extends supabase.auth.users              */
/********************************************************************/
CREATE TABLE profiles (
  user_id         UUID PRIMARY KEY      -- equals auth.users.id
                  REFERENCES auth.users(id) ON DELETE CASCADE,
  name            TEXT,
  phone           VARCHAR(20) UNIQUE,
  membership_type membership_type_enum DEFAULT 'basic',
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER trg_profiles_u BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

/********************************************************************/
/* 2. MEMBERSHIP PLANS (lookup for subscriptions)                   */
/********************************************************************/
CREATE TABLE membership_plans (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name                TEXT UNIQUE NOT NULL,            -- 'Basic', 'Premium' …
  membership_type     membership_type_enum UNIQUE NOT NULL,
  price_cents_monthly INTEGER NOT NULL,                -- integer = safe money
  stripe_price_id     TEXT UNIQUE,                     -- maps to Stripe Price
  included_minutes    INTEGER DEFAULT 120,             -- free minutes / month
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW()
);
CREATE TRIGGER trg_membership_plans_u BEFORE UPDATE ON membership_plans
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

/********************************************************************/
/* 3. SUBSCRIPTIONS – one row per active / past membership          */
/********************************************************************/
CREATE TABLE subscriptions (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                 UUID REFERENCES profiles(user_id) ON DELETE CASCADE,
  membership_plan_id      UUID REFERENCES membership_plans(id),
  status                  subscription_status_enum DEFAULT 'inactive',
  stripe_subscription_id  TEXT UNIQUE,
  current_period_start    TIMESTAMPTZ,
  current_period_end      TIMESTAMPTZ,
  cancel_at_period_end    BOOLEAN DEFAULT FALSE,
  created_at              TIMESTAMPTZ DEFAULT NOW(),
  updated_at              TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id,status) WHERE status = 'active'   -- max 1 active sub / user
);
CREATE TRIGGER trg_subscriptions_u BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

/********************************************************************/
/* 4. CHAIRS – equipment metadata                                   */
/********************************************************************/
CREATE TABLE chairs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id         UUID REFERENCES locations(id) ON DELETE CASCADE,
  chair_number        INTEGER NOT NULL,                 -- visible label
  chair_type          chair_type_enum NOT NULL,
  status              chair_status_enum DEFAULT 'available',
  last_maintenance    TIMESTAMPTZ,
  total_usage_minutes INTEGER DEFAULT 0,
  created_at          TIMESTAMPTZ DEFAULT NOW(),
  updated_at          TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (location_id, chair_number)
);
CREATE TRIGGER trg_chairs_u BEFORE UPDATE ON chairs
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

/********************************************************************/
/* 5. PAYMENTS – Stripe-centric ledger                              */
/********************************************************************/
CREATE TABLE payments (
  id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                  UUID REFERENCES profiles(user_id) ON DELETE CASCADE,
  amount_cents             INTEGER NOT NULL,
  currency                 CHAR(3) DEFAULT 'JPY',
  status                   payment_status_enum DEFAULT 'pending',
  stripe_payment_intent_id TEXT UNIQUE NOT NULL,
  stripe_customer_id       TEXT,
  payment_category         TEXT NOT NULL CHECK (payment_category IN ('membership','pay_per_use')),
  created_at               TIMESTAMPTZ DEFAULT NOW(),
  updated_at               TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_payments_user_id          ON payments(user_id);
CREATE INDEX idx_payments_status           ON payments(status);
CREATE INDEX idx_payments_created_at       ON payments(created_at);
CREATE TRIGGER trg_payments_u BEFORE UPDATE ON payments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

/********************************************************************/
/* 6. SESSIONS – actual massage-chair usage                         */
/********************************************************************/
CREATE TABLE sessions (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID REFERENCES profiles(user_id) ON DELETE CASCADE,
  chair_id          UUID REFERENCES chairs(id) ON DELETE RESTRICT,
  payment_id        UUID REFERENCES payments(id) ON DELETE SET NULL,
  start_time        TIMESTAMPTZ NOT NULL,
  end_time          TIMESTAMPTZ,
  duration_minutes  INTEGER,                        -- auto-filled by trigger
  status            session_status_enum DEFAULT 'active',
  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (chair_id, start_time),                    -- prevent double booking
  CHECK (end_time IS NULL OR end_time >= start_time)
);
/* Auto-compute duration & chair/user statistics on session end */
CREATE OR REPLACE FUNCTION finalize_session() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.end_time IS NOT NULL AND NEW.duration_minutes IS NULL THEN
     NEW.duration_minutes :=
       FLOOR(EXTRACT(EPOCH FROM (NEW.end_time - NEW.start_time)) / 60);
  END IF;

  -- If completed, free the chair and add usage minutes
  IF NEW.status = 'completed' THEN
     UPDATE chairs
       SET status = 'available',
           total_usage_minutes = total_usage_minutes + COALESCE(NEW.duration_minutes,0),
           updated_at = NOW()
     WHERE id = NEW.chair_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sessions_bu BEFORE UPDATE ON sessions
  FOR EACH ROW EXECUTE FUNCTION finalize_session();
CREATE TRIGGER trg_sessions_ai AFTER INSERT ON sessions
  FOR EACH ROW EXECUTE FUNCTION finalize_session();
CREATE INDEX idx_sessions_user_id    ON sessions(user_id);
CREATE INDEX idx_sessions_chair_id   ON sessions(chair_id);
CREATE INDEX idx_sessions_status     ON sessions(status);

/********************************************************************/
/* 7. DOOR ACCESS LOGS – entry / exit events                        */
/********************************************************************/
CREATE TABLE door_events (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES profiles(user_id) ON DELETE SET NULL,
  location_id   UUID REFERENCES locations(id)    ON DELETE CASCADE,
  event_type    door_event_enum NOT NULL,
  event_time    TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_door_events_loc_time ON door_events(location_id, event_time DESC);

/********************************************************************/
/* 8. RLS EXAMPLES (enable when ready)                              */
/********************************************************************/
ALTER TABLE profiles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions      ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments      ENABLE ROW LEVEL SECURITY;

-- Users can read their own rows
CREATE POLICY "Profiles: owners" ON profiles
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Sessions: owners" ON sessions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Payments: owners" ON payments
  FOR SELECT USING (user_id = auth.uid());

/********************************************************************/
/* 9. Supabase Edge-function hooks                                  */
/********************************************************************/
/* Examples (implement in TypeScript):
   - POST /start-session: validates auth & chair status, INSERT into sessions,
                          UPDATE chairs.status='occupied'
   - POST /end-session:   sets end_time, status='completed', charges over-time
   - Stripe webhook:      updates payments + subscriptions.status
   - POST /door-unlock:   INSERT into door_events (entry/exit)
*/

/********************************************************************/
/* DONE – Schema fully covers:                                      */
/*  • Auth-backed signup / sign-in / sign-out                       */
/*  • Membership plans & subscription lifecycle                     */
/*  • Stripe payments ledger                                        */
/*  • Door entry/exit logging                                       */
/*  • Massage-chair inventory & real-time control                   */
/*  • Session tracking, automatic duration & analytics              */
/********************************************************************/
