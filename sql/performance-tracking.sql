-- Performance Tracking Enhancement
-- This adds monthly aggregated performance tracking per location

BEGIN;

-- Create monthly performance summary table
CREATE TABLE IF NOT EXISTS public.monthly_performance (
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

-- Function to calculate monthly performance for a location
CREATE OR REPLACE FUNCTION public.calculate_monthly_performance(
  p_location_id UUID,
  p_year INTEGER,
  p_month INTEGER
) RETURNS void AS $$
DECLARE
  v_franchise_id UUID;
  v_start_date DATE;
  v_end_date DATE;
  v_total_revenue_cents INTEGER;
  v_commission_cents INTEGER;
  v_total_sessions INTEGER;
  v_total_users INTEGER;
  v_unique_users INTEGER;
  v_total_minutes_used INTEGER;
  v_available_chair_hours INTEGER;
  v_utilized_chair_hours INTEGER;
  v_utilization_rate DECIMAL(5,2);
BEGIN
  -- Get franchise_id for this location
  SELECT franchise_id INTO v_franchise_id 
  FROM public.locations 
  WHERE id = p_location_id;
  
  -- Calculate date range
  v_start_date := DATE(p_year || '-' || LPAD(p_month::TEXT, 2, '0') || '-01');
  v_end_date := v_start_date + INTERVAL '1 month';
  
  -- Calculate revenue metrics
  SELECT 
    COALESCE(SUM(amount_cents), 0),
    COALESCE(SUM(commission_cents), 0)
  INTO v_total_revenue_cents, v_commission_cents
  FROM public.payments
  WHERE location_id = p_location_id
    AND status = 'completed'
    AND created_at >= v_start_date
    AND created_at < v_end_date;
  
  -- Calculate session metrics
  SELECT 
    COUNT(*),
    COALESCE(SUM(duration_minutes), 0),
    COUNT(DISTINCT user_id)
  INTO v_total_sessions, v_total_minutes_used, v_unique_users
  FROM public.sessions
  WHERE location_id = p_location_id
    AND start_time >= v_start_date
    AND start_time < v_end_date;
  
  -- Calculate total users (including non-session users who made payments)
  SELECT COUNT(DISTINCT user_id)
  INTO v_total_users
  FROM (
    SELECT user_id FROM public.sessions 
    WHERE location_id = p_location_id 
      AND start_time >= v_start_date 
      AND start_time < v_end_date
    UNION
    SELECT user_id FROM public.payments 
    WHERE location_id = p_location_id 
      AND created_at >= v_start_date 
      AND created_at < v_end_date
  ) combined_users;
  
  -- Calculate chair utilization
  SELECT 
    COUNT(*) * EXTRACT(DAYS FROM (v_end_date - v_start_date)) * 12, -- Assuming 12 hours per day
    COALESCE(SUM(duration_minutes), 0) / 60
  INTO v_available_chair_hours, v_utilized_chair_hours
  FROM public.chairs
  WHERE location_id = p_location_id;
  
  -- Calculate utilization rate
  v_utilization_rate := CASE 
    WHEN v_available_chair_hours > 0 THEN 
      (v_utilized_chair_hours::DECIMAL / v_available_chair_hours) * 100
    ELSE 0 
  END;
  
  -- Insert or update monthly performance record
  INSERT INTO public.monthly_performance (
    franchise_id, location_id, year, month,
    total_revenue_cents, commission_cents,
    total_sessions, total_users, unique_users, total_minutes_used,
    available_chair_hours, utilized_chair_hours, utilization_rate
  ) VALUES (
    v_franchise_id, p_location_id, p_year, p_month,
    v_total_revenue_cents, v_commission_cents,
    v_total_sessions, v_total_users, v_unique_users, v_total_minutes_used,
    v_available_chair_hours, v_utilized_chair_hours, v_utilization_rate
  )
  ON CONFLICT (franchise_id, location_id, year, month)
  DO UPDATE SET
    total_revenue_cents = EXCLUDED.total_revenue_cents,
    commission_cents = EXCLUDED.commission_cents,
    total_sessions = EXCLUDED.total_sessions,
    total_users = EXCLUDED.total_users,
    unique_users = EXCLUDED.unique_users,
    total_minutes_used = EXCLUDED.total_minutes_used,
    available_chair_hours = EXCLUDED.available_chair_hours,
    utilized_chair_hours = EXCLUDED.utilized_chair_hours,
    utilization_rate = EXCLUDED.utilization_rate,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Function to generate performance data for last 12 months for all locations
CREATE OR REPLACE FUNCTION public.generate_historical_performance() RETURNS void AS $$
DECLARE
  location_record RECORD;
  year_month RECORD;
BEGIN
  -- Loop through all locations
  FOR location_record IN 
    SELECT id FROM public.locations
  LOOP
    -- Loop through last 12 months
    FOR year_month IN
      SELECT 
        EXTRACT(YEAR FROM month_date)::INTEGER as year,
        EXTRACT(MONTH FROM month_date)::INTEGER as month
      FROM generate_series(
        DATE_TRUNC('month', NOW() - INTERVAL '11 months'),
        DATE_TRUNC('month', NOW()),
        INTERVAL '1 month'
      ) AS month_date
    LOOP
      PERFORM public.calculate_monthly_performance(
        location_record.id,
        year_month.year,
        year_month.month
      );
    END LOOP;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Add RLS policy for monthly performance
ALTER TABLE public.monthly_performance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Multi-role access for monthly performance" ON public.monthly_performance FOR ALL
  USING (
    (public.current_user_role() = 'master_admin') OR
    (public.current_user_role() = 'franchisee' AND franchise_id = public.get_my_franchise_id()) OR
    (public.current_user_role() = 'staff' AND location_id IN (
      SELECT location_id FROM public.staff_assignments WHERE staff_user_id = auth.uid()
    ))
  );

COMMIT;