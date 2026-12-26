-- Schema database resmi Bamsayota University Fair (BUF) #11
-- Dirancang untuk Neon Serverless Postgres (@neondatabase/serverless)

CREATE TABLE IF NOT EXISTS buf_attendances (
  id BIGSERIAL PRIMARY KEY,
  pass_code VARCHAR(16) NOT NULL UNIQUE,
  full_name VARCHAR(100) NOT NULL,
  origin VARCHAR(140) NOT NULL,
  role VARCHAR(60) NOT NULL,
  visit_day VARCHAR(24) NOT NULL,
  phone VARCHAR(24),
  interest VARCHAR(120),
  dedupe_key CHAR(64) NOT NULL UNIQUE,
  checked_in BOOLEAN NOT NULL DEFAULT FALSE,
  checked_in_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_buf_attendances_created_at
  ON buf_attendances (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_buf_attendances_role_day
  ON buf_attendances (role, visit_day);

CREATE INDEX IF NOT EXISTS idx_buf_attendances_checked_in
  ON buf_attendances (checked_in);

CREATE INDEX IF NOT EXISTS idx_buf_attendances_lower_name_origin
  ON buf_attendances (LOWER(TRIM(full_name)), LOWER(TRIM(origin)));

CREATE TABLE IF NOT EXISTS buf_proposal_leads (
  id BIGSERIAL PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  organization VARCHAR(140) NOT NULL,
  whatsapp VARCHAR(24) NOT NULL,
  proposal_type VARCHAR(32) NOT NULL,
  notes VARCHAR(280),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_buf_proposal_leads_created_at
  ON buf_proposal_leads (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_buf_proposal_leads_type
  ON buf_proposal_leads (proposal_type);

CREATE TABLE IF NOT EXISTS buf_rate_limits (
  bucket_key VARCHAR(128) PRIMARY KEY,
  hit_count INTEGER NOT NULL,
  reset_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_buf_rate_limits_reset_at
  ON buf_rate_limits (reset_at);

CREATE TABLE IF NOT EXISTS buf_guestbook (
  id BIGSERIAL PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  origin VARCHAR(140) NOT NULL,
  role VARCHAR(60) NOT NULL,
  rating SMALLINT NOT NULL DEFAULT 5,
  message VARCHAR(400) NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  dedupe_key CHAR(64) NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_buf_guestbook_featured
  ON buf_guestbook (is_featured, created_at DESC);

CREATE TABLE IF NOT EXISTS buf_booth_visits (
  id BIGSERIAL PRIMARY KEY,
  pass_code VARCHAR(16) NOT NULL,
  campus_slug VARCHAR(80) NOT NULL,
  campus_name VARCHAR(160) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (pass_code, campus_slug)
);

CREATE INDEX IF NOT EXISTS idx_buf_booth_visits_slug
  ON buf_booth_visits (campus_slug);

CREATE INDEX IF NOT EXISTS idx_buf_booth_visits_pass
  ON buf_booth_visits (pass_code);

CREATE TABLE IF NOT EXISTS buf_session_checkins (
  id BIGSERIAL PRIMARY KEY,
  pass_code VARCHAR(16) NOT NULL,
  session_day VARCHAR(16) NOT NULL,
  class_label VARCHAR(80),
  source VARCHAR(24) NOT NULL DEFAULT 'proyektor',
  device_hash VARCHAR(64),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (pass_code, session_day)
);

CREATE INDEX IF NOT EXISTS idx_buf_session_checkins_day_created
  ON buf_session_checkins (session_day, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_buf_session_checkins_class_created
  ON buf_session_checkins (class_label, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_buf_session_checkins_day_device
  ON buf_session_checkins (session_day, device_hash)
  WHERE device_hash IS NOT NULL;
