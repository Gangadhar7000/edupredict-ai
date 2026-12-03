export interface DatabaseHealth {
  connected: boolean;
  engine: 'sqlite';
  schemaVersion: string | null;
  tables: string[];
}

export interface HealthResponse {
  status: 'ok' | 'degraded' | 'error';
  service: string;
  timestamp: string;
  database: DatabaseHealth;
}
