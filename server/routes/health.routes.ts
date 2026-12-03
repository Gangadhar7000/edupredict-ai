import { Router } from 'express';
import type { Request, Response } from 'express';
import { queryOne, queryAll } from '../db.ts';

export const healthRouter = Router();

export interface DatabaseHealthStatus {
  connected: boolean;
  engine: 'sqlite';
  schemaVersion: string | null;
  tables: string[];
}

export function checkDatabaseHealth(): DatabaseHealthStatus {
  try {
    const ping = queryOne<{ ok: number }>('SELECT 1 AS ok');
    if (!ping || ping.ok !== 1) {
      return {
        connected: false,
        engine: 'sqlite',
        schemaVersion: null,
        tables: [],
      };
    }

    const metaRow = queryOne<{ value: string }>(
      'SELECT value FROM system_metadata WHERE key = ?',
      ['schema_version']
    );

    const tableRows = queryAll<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name ASC"
    );

    return {
      connected: true,
      engine: 'sqlite',
      schemaVersion: metaRow?.value ?? null,
      tables: tableRows.map((row) => row.name),
    };
  } catch {
    return {
      connected: false,
      engine: 'sqlite',
      schemaVersion: null,
      tables: [],
    };
  }
}

healthRouter.get('/', (_req: Request, res: Response) => {
  try {
    const database = checkDatabaseHealth();
    const isHealthy = database.connected;

    res.status(isHealthy ? 200 : 503).json({
      status: isHealthy ? 'ok' : 'degraded',
      service: 'EduPredict AI',
      timestamp: new Date().toISOString(),
      database,
    });
  } catch {
    res.status(503).json({
      status: 'error',
      service: 'EduPredict AI',
      timestamp: new Date().toISOString(),
      database: {
        connected: false,
        engine: 'sqlite',
        schemaVersion: null,
        tables: [],
      },
    });
  }
});
