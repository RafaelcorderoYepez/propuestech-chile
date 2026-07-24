
ALTER TABLE public.submissions
  ADD COLUMN IF NOT EXISTS value_proposition text,
  ADD COLUMN IF NOT EXISTS brand_tone text,
  ADD COLUMN IF NOT EXISTS color_preferences text,
  ADD COLUMN IF NOT EXISTS sii_invoice_handling text,
  ADD COLUMN IF NOT EXISTS bank_reconciliation text,
  ADD COLUMN IF NOT EXISTS knowledge_others jsonb NOT NULL DEFAULT '{}'::jsonb;
