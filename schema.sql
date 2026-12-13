-- Base D1 de Tempo. À exécuter une fois : npx wrangler d1 execute tempo --remote --file=schema.sql
-- (toutes les instructions sont rejouables sans risque : IF NOT EXISTS)
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT, google_sub TEXT, created_at INTEGER NOT NULL, plan TEXT NOT NULL DEFAULT 'free', plan_until INTEGER, cal_token_hash TEXT UNIQUE);
CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS magic_tokens (token_hash TEXT PRIMARY KEY, email TEXT NOT NULL, ip TEXT, expires_at INTEGER NOT NULL, created_at INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0, attempts INTEGER NOT NULL DEFAULT 0, salt TEXT);
CREATE INDEX IF NOT EXISTS magic_email ON magic_tokens(email, created_at);
CREATE INDEX IF NOT EXISTS magic_ip ON magic_tokens(ip, created_at);
CREATE TABLE IF NOT EXISTS states (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS shares (id TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, token_hash TEXT NOT NULL UNIQUE, email TEXT NOT NULL, scope TEXT NOT NULL CHECK (scope IN ('all','cats','busy')), cats TEXT NOT NULL DEFAULT '[]', created_at INTEGER NOT NULL, revoked INTEGER NOT NULL DEFAULT 0);
CREATE INDEX IF NOT EXISTS shares_owner ON shares(owner_id);
CREATE TABLE IF NOT EXISTS invites (id TEXT PRIMARY KEY, token_hash TEXT NOT NULL UNIQUE, sender_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, to_email TEXT NOT NULL, payload TEXT NOT NULL, assign INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'pending', created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS invites_sender ON invites(sender_id, created_at);
CREATE TABLE IF NOT EXISTS inbox (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, invite_id TEXT NOT NULL REFERENCES invites(id) ON DELETE CASCADE, token TEXT NOT NULL, payload TEXT NOT NULL, from_name TEXT, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS inbox_user ON inbox(user_id);
-- Proches : chaque lien est à sens unique (ce que owner montre à peer : all, cats ou busy)
CREATE TABLE IF NOT EXISTS links (owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, peer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, level TEXT NOT NULL DEFAULT 'busy' CHECK (level IN ('all','cats','busy')), cats TEXT NOT NULL DEFAULT '[]', created_at INTEGER NOT NULL, PRIMARY KEY (owner_id, peer_id));
CREATE INDEX IF NOT EXISTS links_peer ON links(peer_id);
-- Groupes : listes privées de proches (Couple, Famille, Amis…)
CREATE TABLE IF NOT EXISTS groups (id TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, name TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'autre', created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS groups_owner ON groups(owner_id);
CREATE TABLE IF NOT EXISTS group_members (group_id TEXT NOT NULL REFERENCES groups(id) ON DELETE CASCADE, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, PRIMARY KEY (group_id, user_id));
CREATE TABLE IF NOT EXISTS people_invites (code_hash TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, group_id TEXT REFERENCES groups(id) ON DELETE SET NULL, until INTEGER NOT NULL, created_at INTEGER NOT NULL);
-- Alertes « créneau pris par X »
CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, from_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, payload TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS events_user ON events(user_id, id);
