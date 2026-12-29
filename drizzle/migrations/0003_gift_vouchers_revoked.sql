ALTER TABLE public.gift_vouchers
  ADD COLUMN revoked_at timestamptz,
  ADD COLUMN revoked_reason text;