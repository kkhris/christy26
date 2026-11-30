-- Run once against each environment's primary database using an admin connection.
-- The gateway needs SELECT, INSERT and UPDATE privileges on this table only.
CREATE TABLE IF NOT EXISTS portfolio_sessions (
  session_id_hash CHAR(64) PRIMARY KEY,
  credential_version CHAR(64) NOT NULL,
  created_at BIGINT NOT NULL,
  last_active_at BIGINT NOT NULL CHECK (last_active_at >= created_at),
  revoked_at BIGINT
);
