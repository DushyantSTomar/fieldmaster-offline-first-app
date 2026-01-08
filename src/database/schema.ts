export const TABLES = {
  USERS: 'users',
  CLIENTS: 'clients',
  VISITS: 'visits',
  VISIT_PHOTOS: 'visit_photos',
  SYNC_QUEUE: 'sync_queue',
  SETTINGS: 'settings',
};

export const CREATE_TABLES_QUERIES = [
  `CREATE TABLE IF NOT EXISTS ${TABLES.USERS} (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    token TEXT
  );`,
  // ... Clients, Visits, Photos ...
  `CREATE TABLE IF NOT EXISTS ${TABLES.CLIENTS} (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    lat REAL,
    long REAL,
    phone TEXT,
    email TEXT,
    last_visited TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    sync_status TEXT DEFAULT 'pending'
  );`,
  `CREATE TABLE IF NOT EXISTS ${TABLES.VISITS} (
    id TEXT PRIMARY KEY,
    client_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    scheduled_at TEXT NOT NULL,
    purpose TEXT NOT NULL,
    notes TEXT,
    status TEXT DEFAULT 'pending',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    sync_status TEXT DEFAULT 'pending',
    FOREIGN KEY (client_id) REFERENCES ${TABLES.CLIENTS} (id),
    FOREIGN KEY (user_id) REFERENCES ${TABLES.USERS} (id)
  );`,
  `CREATE TABLE IF NOT EXISTS ${TABLES.VISIT_PHOTOS} (
    id TEXT PRIMARY KEY,
    visit_id TEXT NOT NULL,
    local_path TEXT NOT NULL,
    created_at TEXT NOT NULL,
    sync_status TEXT DEFAULT 'pending',
    FOREIGN KEY (visit_id) REFERENCES ${TABLES.VISITS} (id)
  );`,
  `CREATE TABLE IF NOT EXISTS ${TABLES.SYNC_QUEUE} (
    id TEXT PRIMARY KEY,
    table_name TEXT NOT NULL,
    record_id TEXT NOT NULL,
    action TEXT NOT NULL,
    timestamp TEXT NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS ${TABLES.SETTINGS} (
      key TEXT PRIMARY KEY,
      value TEXT
  );`
];
