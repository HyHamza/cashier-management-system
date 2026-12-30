import mysql from 'mysql2/promise';

/*
 * Database layer — raw SQL har jagah visible hai (viva ke liye).
 * Production: MySQL / TiDB Cloud via mysql2 (DB_HOST set karein).
 * Demo fallback: DB_HOST khaali ho to Node ki built-in SQLite chalti hai
 * aur seed data khud ban jata hai, taake baghair MySQL preview ho sakay.
 */
export const DEMO_MODE = !process.env.DB_HOST;

let pool: mysql.Pool | null = null;
function getPool(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'cashier_db',
      ssl: process.env.DB_SSL === 'true' ? { minVersion: 'TLSv1.2', rejectUnauthorized: true } : undefined,
      waitForConnections: true,
      connectionLimit: 5,
    });
  }
  return pool;
}

/* ---------------- SQLite demo fallback ---------------- */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let sqlite: any = null;
function getSqlite() {
  if (sqlite) return sqlite;
  // Node 22+ built-in SQLite — koi extra package nahi chahiye
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { DatabaseSync } = require('node:sqlite');
  const fs = require('fs');
  const path = require('path');
  const dir = path.join(process.cwd(), 'data');
  fs.mkdirSync(dir, { recursive: true });
  sqlite = new DatabaseSync(path.join(dir, 'demo.sqlite'));
  sqlite.exec('PRAGMA foreign_keys = ON');
  const exists = sqlite.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'").get();
  if (!exists) {
    const schema = fs.readFileSync(path.join(process.cwd(), 'db', 'schema.sqlite.sql'), 'utf8');
    const seed = fs.readFileSync(path.join(process.cwd(), 'db', 'seed.sql'), 'utf8');
    sqlite.exec(schema);
    sqlite.exec(seed);
  }
  return sqlite;
}

type Row = Record<string, unknown>;

/** SELECT query — rows return karta hai */
export async function query<T = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  if (DEMO_MODE) {
    return getSqlite().prepare(sql).all(...params) as T[];
  }
  const [rows] = await getPool().query(sql, params);
  return rows as T[];
}

/** INSERT/UPDATE/DELETE — insertId aur affectedRows return karta hai */
export async function execute(sql: string, params: unknown[] = []): Promise<{ insertId: number; affectedRows: number }> {
  if (DEMO_MODE) {
    const r = getSqlite().prepare(sql).run(...params);
    return { insertId: Number(r.lastInsertRowid), affectedRows: Number(r.changes) };
  }
  const [r] = await getPool().query(sql, params);
  const res = r as mysql.ResultSetHeader;
  return { insertId: res.insertId, affectedRows: res.affectedRows };
}

/** Transaction: callback ke andar tx.query / tx.execute use karein */
export async function transaction<T>(
  fn: (tx: { query: typeof query; execute: typeof execute }) => Promise<T>,
): Promise<T> {
  if (DEMO_MODE) {
    const db = getSqlite();
    db.exec('BEGIN');
    try {
      const out = await fn({ query, execute });
      db.exec('COMMIT');
      return out;
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const tx = {
      query: async <T = Row>(sql: string, params: unknown[] = []): Promise<T[]> => {
        const [rows] = await conn.query(sql, params);
        return rows as T[];
      },
      execute: async (sql: string, params: unknown[] = []) => {
        const [r] = await conn.query(sql, params);
        const res = r as mysql.ResultSetHeader;
        return { insertId: res.insertId, affectedRows: res.affectedRows };
      },
    };
    const out = await fn(tx);
    await conn.commit();
    return out;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}
