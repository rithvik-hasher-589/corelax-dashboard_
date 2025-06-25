-- Franchise Management Enhancements
-- Adds support for business entities and flexible commission systems

BEGIN;

-- Add new owner type enum
CREATE TYPE public.owner_type_enum AS ENUM ('individual', 'business');

-- Add new commission type enum  
CREATE TYPE public.commission_type_enum AS ENUM ('percentage', 'fixed');

-- Update franchises table to support business entities and flexible commissions
ALTER TABLE public.franchises 
ADD COLUMN owner_type public.owner_type_enum NOT NULL DEFAULT 'individual',
ADD COLUMN business_registration_number TEXT,
ADD COLUMN tax_id TEXT,
ADD COLUMN commission_type public.commission_type_enum NOT NULL DEFAULT 'percentage',
ADD COLUMN commission_fixed_amount INTEGER; -- amount in cents

-- Ensure status has proper NOT NULL constraint
ALTER TABLE public.franchises 
ALTER COLUMN status SET NOT NULL,
ALTER COLUMN status SET DEFAULT 'active';

-- Ensure created_at and updated_at are NOT NULL
ALTER TABLE public.franchises 
ALTER COLUMN created_at SET NOT NULL,
ALTER COLUMN updated_at SET NOT NULL;

-- Add constraints for commission system
ALTER TABLE public.franchises 
ADD CONSTRAINT commission_consistency CHECK (
  (commission_type = 'percentage' AND commission_rate IS NOT NULL AND commission_fixed_amount IS NULL) OR
  (commission_type = 'fixed' AND commission_fixed_amount IS NOT NULL AND commission_rate IS NULL)
);

-- Add constraint for business entity fields
ALTER TABLE public.franchises 
ADD CONSTRAINT business_entity_consistency CHECK (
  (owner_type = 'individual') OR
  (owner_type = 'business' AND business_registration_number IS NOT NULL)
);

-- Create index for business registration numbers
CREATE INDEX idx_franchises_business_registration ON public.franchises(business_registration_number) 
WHERE business_registration_number IS NOT NULL;

-- Create index for tax IDs  
CREATE INDEX idx_franchises_tax_id ON public.franchises(tax_id) 
WHERE tax_id IS NOT NULL;

COMMIT;