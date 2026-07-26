ALTER TABLE public.submissions
  ADD COLUMN IF NOT EXISTS wants_website boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS wants_automation boolean NOT NULL DEFAULT false;