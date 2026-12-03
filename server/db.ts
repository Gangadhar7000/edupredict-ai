import fs from 'node:fs';
import path from 'node:path';
import initSqlJs, { type BindParams, type Database, type SqlValue } from 'sql.js';
import { env } from './config/env.ts';
import { logger } from './utils/logger.ts';

export const SCHEMA_VERSION = '2.0.0';

let sqlModulePromise: Promise<Awaited<ReturnType<typeof initSqlJs>>> | null = null;
let dbInstance: Database | null = null;
let initPromise: Promise<Database> | null = null;

function getSqlModule() {
  if (!sqlModulePromise) {
    sqlModulePromise = initSqlJs({
      locateFile: (file: string) =>
        path.resolve(env.projectRoot, 'node_modules', 'sql.js', 'dist', file),
    });
  }
  return sqlModulePromise;
}

function ensureDatabaseDirectory(dbPath: string): void {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function removeWalSidecarsIfAny(dbPath: string): void {
  for (const suffix of ['-wal', '-shm']) {
    const sidecarPath = `${dbPath}${suffix}`;
    if (fs.existsSync(sidecarPath)) {
      try {
        fs.unlinkSync(sidecarPath);
      } catch {
        // Ignore cleanup errors for stale sidecar files
      }
    }
  }
}

function hasLegacyStudentsSchema(db: Database): boolean {
  const tableCheck = db.exec(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'students'"
  );
  if (tableCheck.length === 0 || tableCheck[0].values.length === 0) {
    return false;
  }

  const columnsResult = db.exec('PRAGMA table_info(students)');
  const columnNames = new Set(
    (columnsResult[0]?.values ?? []).map((row) => String(row[1]))
  );

  return !columnNames.has('student_name') || !columnNames.has('study_hours');
}

function createSchema(db: Database): void {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS system_metadata (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_code TEXT NOT NULL UNIQUE,
      student_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      department TEXT NOT NULL DEFAULT 'Computer Science',
      semester TEXT NOT NULL DEFAULT 'Sem 4',
      enrollment_year INTEGER NOT NULL DEFAULT 2025,
      advisor TEXT NOT NULL DEFAULT 'Dr. R. Subramanian',
      attendance_percentage REAL NOT NULL CHECK (attendance_percentage >= 0 AND attendance_percentage <= 100),
      internal_marks REAL NOT NULL CHECK (internal_marks >= 0 AND internal_marks <= 100),
      assignment_completion INTEGER NOT NULL CHECK (assignment_completion >= 0 AND assignment_completion <= 100),
      study_hours REAL NOT NULL CHECK (study_hours >= 0 AND study_hours <= 80),
      previous_academic_score REAL NOT NULL CHECK (previous_academic_score >= 0 AND previous_academic_score <= 100),
      primary_factor TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS attendance_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      attendance_status TEXT NOT NULL CHECK (attendance_status IN ('Present', 'Absent', 'Late')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS assessment_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      subject TEXT NOT NULL,
      assessment_name TEXT NOT NULL,
      marks REAL NOT NULL CHECK (marks >= 0),
      maximum_marks REAL NOT NULL CHECK (maximum_marks > 0),
      assessment_date TEXT NOT NULL,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS risk_assessments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      risk_score REAL NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
      risk_category TEXT NOT NULL CHECK (risk_category IN ('Low', 'Medium', 'High')),
      assessment_date TEXT NOT NULL,
      assessment_method TEXT NOT NULL,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON attendance_records(student_id);
    CREATE INDEX IF NOT EXISTS idx_assessment_student_id ON assessment_records(student_id);
    CREATE INDEX IF NOT EXISTS idx_risk_student_id ON risk_assessments(student_id);
  `);

  db.run(
    `
    INSERT INTO system_metadata (key, value, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET
      value = excluded.value,
      updated_at = datetime('now')
    `,
    ['app_name', 'EduPredict AI']
  );

  db.run(
    `
    INSERT INTO system_metadata (key, value, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET
      value = excluded.value,
      updated_at = datetime('now')
    `,
    ['schema_version', SCHEMA_VERSION]
  );
}

export function saveDatabase(): void {
  if (!dbInstance) {
    return;
  }

  try {
    ensureDatabaseDirectory(env.databasePath);
    const data = dbInstance.export();
    const tempPath = `${env.databasePath}.tmp`;
    fs.writeFileSync(tempPath, Buffer.from(data));
    fs.renameSync(tempPath, env.databasePath);
  } catch (error) {
    logger.error('Failed to export and save SQLite database to disk', error);
  }
}

export async function initDatabase(): Promise<Database> {
  if (dbInstance) {
    return dbInstance;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const SQL = await getSqlModule();
    ensureDatabaseDirectory(env.databasePath);

    let db: Database;
    let shouldPersist = false;

    if (fs.existsSync(env.databasePath) && fs.statSync(env.databasePath).size > 0) {
      try {
        const fileBuffer = fs.readFileSync(env.databasePath);
        db = new SQL.Database(new Uint8Array(fileBuffer));
        db.exec("SELECT name FROM sqlite_master WHERE type = 'table'");

        if (hasLegacyStudentsSchema(db)) {
          logger.warn('Legacy placeholder schema detected. Reinitializing SQLite schema...');
          db.close();
          removeWalSidecarsIfAny(env.databasePath);
          db = new SQL.Database();
          shouldPersist = true;
        }
      } catch (err) {
        logger.warn(
          `Existing SQLite file could not be loaded by sql.js (${
            err instanceof Error ? err.message : 'unknown error'
          }). Creating fresh SQLite database file.`
        );
        removeWalSidecarsIfAny(env.databasePath);
        db = new SQL.Database();
        shouldPersist = true;
      }
    } else {
      db = new SQL.Database();
      shouldPersist = true;
    }

    createSchema(db);
    dbInstance = db;

    if (shouldPersist || !fs.existsSync(env.databasePath)) {
      saveDatabase();
    }

    logger.info(
      `sql.js SQLite ready at ${path.relative(env.projectRoot, env.databasePath)}`
    );
    return db;
  })();

  try {
    return await initPromise;
  } finally {
    initPromise = null;
  }
}

export function getDb(): Database {
  if (!dbInstance) {
    throw new Error('Database is not initialized. Call await initDatabase() first.');
  }
  return dbInstance;
}

export function queryAll<T extends Record<string, unknown>>(
  sql: string,
  params: BindParams = []
): T[] {
  const db = getDb();
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows: T[] = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject() as T);
    }
    return rows;
  } finally {
    stmt.free();
  }
}

export function queryOne<T extends Record<string, unknown>>(
  sql: string,
  params: BindParams = []
): T | undefined {
  const rows = queryAll<T>(sql, params);
  return rows[0];
}

export function runStatement(
  sql: string,
  params: SqlValue[] = [],
  options: { persist?: boolean } = { persist: true }
): { changes: number; lastInsertRowid: number } {
  const db = getDb();
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    stmt.step();
    const changes = db.getRowsModified();
    const idRow = queryOne<{ id: number }>('SELECT last_insert_rowid() AS id');
    if (options.persist !== false) {
      saveDatabase();
    }
    return {
      changes,
      lastInsertRowid: Number(idRow?.id ?? 0),
    };
  } finally {
    stmt.free();
  }
}

export function runInTransaction<T>(fn: (db: Database) => T): T {
  const db = getDb();
  db.run('BEGIN TRANSACTION');
  try {
    const result = fn(db);
    db.run('COMMIT');
    saveDatabase();
    return result;
  } catch (error) {
    try {
      db.run('ROLLBACK');
    } catch {
      // Ignore rollback errors if transaction already aborted
    }
    throw error;
  }
}

export function closeDatabase(): void {
  if (dbInstance) {
    try {
      saveDatabase();
      dbInstance.close();
    } catch {
      // Ignore close errors
    } finally {
      dbInstance = null;
      logger.info('sql.js SQLite database saved and closed.');
    }
  }
}
