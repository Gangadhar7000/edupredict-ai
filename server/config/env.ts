import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config();

const PROJECT_ROOT = path.resolve(process.cwd());

function parsePort(rawPort: string | undefined): number {
  const parsed = Number(rawPort ?? '3000');
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    return 3000;
  }
  return parsed;
}

function resolveDatabasePath(rawPath: string | undefined): string {
  const relativeTarget = (rawPath ?? 'data/edupredict.db').trim() || 'data/edupredict.db';
  const resolvedPath = path.resolve(PROJECT_ROOT, relativeTarget);

  if (!resolvedPath.startsWith(PROJECT_ROOT + path.sep)) {
    throw new Error('DATABASE_PATH must resolve inside the project workspace directory.');
  }

  return resolvedPath;
}

export interface ServerEnv {
  readonly nodeEnv: 'development' | 'production' | 'test';
  readonly isProduction: boolean;
  readonly port: number;
  readonly host: string;
  readonly databasePath: string;
  readonly projectRoot: string;
}

const rawNodeEnv = process.env.NODE_ENV;
const nodeEnv: ServerEnv['nodeEnv'] =
  rawNodeEnv === 'production' || rawNodeEnv === 'test' ? rawNodeEnv : 'development';

export const env: ServerEnv = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port: parsePort(process.env.PORT),
  host: '0.0.0.0',
  databasePath: resolveDatabasePath(process.env.DB_PATH ?? process.env.DATABASE_PATH),
  projectRoot: PROJECT_ROOT,
};
