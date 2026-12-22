CREATE TABLE public.gift_vouchers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  stripe_session_id text NOT NULL UNIQUE,
  purchaser_email text,
  purchaser_name text,
  amount_total integer NOT NULL,
  currency text NOT NULL DEFAULT 'chf',
  reserved_at timestamptz,
  redeemed_at timestamptz,
  redeemed_session_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.gift_vouchers TO authenticated;
GRANT ALL ON public.gift_vouchers TO service_role;
ALTER TABLE public.gift_vouchers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view gift vouchers" ON public.gift_vouchers
  FOR SELECT TO authenticated USING ((select public.is_admin_email()));