ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS utm_source text,
  ADD COLUMN IF NOT EXISTS utm_medium text,
  ADD COLUMN IF NOT EXISTS utm_campaign text;

COMMENT ON COLUMN public.orders.utm_source IS 'Marketing source captured from the ticket landing link';
COMMENT ON COLUMN public.orders.utm_medium IS 'Marketing medium captured from the ticket landing link';
COMMENT ON COLUMN public.orders.utm_campaign IS 'Marketing campaign captured from the ticket landing link';