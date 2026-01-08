export interface User {
  id: string;
  name: string;
  email: string;
  token?: string;
}

export interface Client {
  id: string;
  name: string;
  address: string;
  lat?: number;
  long?: number;
  phone?: string;
  email?: string;
  last_visited?: string;
  created_at: string;
  updated_at: string;
  sync_status: 'pending' | 'synced' | 'failed';
}

export interface Visit {
  id: string;
  client_id: string;
  user_id: string;
  scheduled_at: string;
  purpose: string;
  notes?: string;
  status: 'pending' | 'completed';
  signature?: string;
  created_at: string;
  updated_at: string;
  sync_status: 'pending' | 'synced' | 'failed';
}

export interface VisitPhoto {
  id: string;
  visit_id: string;
  local_path: string;
  created_at: string;
  sync_status: 'pending' | 'synced' | 'failed';
}

export interface SyncQueueItem {
  id: string;
  table_name: 'users' | 'clients' | 'visits' | 'visit_photos';
  record_id: string;
  action: 'create' | 'update' | 'delete';
  timestamp: string;
}
