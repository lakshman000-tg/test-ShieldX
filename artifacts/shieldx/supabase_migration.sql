-- ============================================================
-- ShieldX: Active Login Devices Migration
-- Run this in your Supabase SQL Editor (supabase.com → SQL editor)
-- ============================================================

-- 1. Add new columns to the existing "devices" table
--    (safe to run multiple times – uses IF NOT EXISTS pattern)

ALTER TABLE devices
  ADD COLUMN IF NOT EXISTS is_online      boolean       NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS battery_level  numeric(5,4)  NULL,
  ADD COLUMN IF NOT EXISTS is_suspicious  boolean       NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS login_time     timestamptz   NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS session_id     text          NULL;

-- Make sure last_seen column exists (it should already)
ALTER TABLE devices
  ADD COLUMN IF NOT EXISTS last_seen      timestamptz   NULL;

-- 2. Create the login_history table
CREATE TABLE IF NOT EXISTS login_history (
  id           uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid          NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_id    text          NULL,
  device_name  text          NULL,
  platform     text          NULL,
  login_time   timestamptz   NOT NULL DEFAULT now(),
  latitude     numeric(10,7) NULL,
  longitude    numeric(10,7) NULL,
  created_at   timestamptz   NOT NULL DEFAULT now()
);

-- 3. Enable Row Level Security
ALTER TABLE login_history ENABLE ROW LEVEL SECURITY;

-- 4. RLS policy: users can only see their own login history
DROP POLICY IF EXISTS "Users see own login history" ON login_history;
CREATE POLICY "Users see own login history"
  ON login_history FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Also ensure devices table has RLS (add if missing)
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own devices" ON devices;
CREATE POLICY "Users manage own devices"
  ON devices FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 5. Index for fast lookups
CREATE INDEX IF NOT EXISTS idx_login_history_user_id ON login_history(user_id);
CREATE INDEX IF NOT EXISTS idx_login_history_device_id ON login_history(device_id);
CREATE INDEX IF NOT EXISTS idx_devices_user_id ON devices(user_id);
