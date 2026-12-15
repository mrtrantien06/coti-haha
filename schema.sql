-- Cloudflare D1 schema for Coti Haha (tự động tạo khi Worker chạy lần đầu, không cần chạy tay)
CREATE TABLE IF NOT EXISTS user_sync_state (
  uid TEXT PRIMARY KEY,
  email TEXT NOT NULL DEFAULT '',
  display_name TEXT NOT NULL DEFAULT '',
  cards_json TEXT NOT NULL,
  progress_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_user_sync_updated_at ON user_sync_state(updated_at);
