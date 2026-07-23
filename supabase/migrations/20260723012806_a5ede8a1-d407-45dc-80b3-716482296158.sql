
ALTER TABLE public.submissions
  ADD COLUMN IF NOT EXISTS office_address text,
  ADD COLUMN IF NOT EXISTS business_phone text,
  ADD COLUMN IF NOT EXISTS business_hours text,
  ADD COLUMN IF NOT EXISTS audience jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS audience_other text,
  ADD COLUMN IF NOT EXISTS has_domain boolean,
  ADD COLUMN IF NOT EXISTS domain_name text,
  ADD COLUMN IF NOT EXISTS email_accounts text,
  ADD COLUMN IF NOT EXISTS knowledge_other text,
  ADD COLUMN IF NOT EXISTS bottlenecks_other text,
  ADD COLUMN IF NOT EXISTS features_other text;
