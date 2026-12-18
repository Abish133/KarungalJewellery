'use strict';
/**
 * Whole-database backup and restore as gzip-compressed JSON.
 *
 * Values are read with dateStrings so dates go back exactly as MySQL stored them.
 * Format: { meta: { database, created_at, tables: { name: rowCount } }, tables: { name: [rows] } }
 */
const zlib = require('zlib');
const mysql = require('mysql2/promise');
const env = process.env.NODE_ENV || 'development';
const dbConfig = require('../config/config')[env];

const connect = (database = dbConfig.database) => mysql.createConnection({
  host: dbConfig.host,
  user: dbConfig.username,
  password: dbConfig.password,
  database,
  dateStrings: true,
  supportBigNumbers: true,
  bigNumberStrings: true,
  multipleStatements: false,
});

const quote = (name) => `\`${String(name).replace(/`/g, '``')}\``;

async function baseTables(conn) {
  const [rows] = await conn.query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'");
  return rows.map((r) => Object.values(r)[0]);
}

/**
 * Stream a gzip backup into `out` (an HTTP response or a file stream).
 * Tables are written one at a time so memory stays at one table's rows.
 */
async function writeBackup(out, { includeAudit = false } = {}) {
  const conn = await connect();
  const gz = zlib.createGzip();
  gz.pipe(out);
  const write = (s) => new Promise((resolve) => { if (gz.write(s)) resolve(); else gz.once('drain', resolve); });
  const counts = {};
  try {
    const tables = (await baseTables(conn)).filter((t) => includeAudit || t !== 'audit_logs');
    await write(`{"tables":{`);
    for (let i = 0; i < tables.length; i += 1) {
      const [rows] = await conn.query(`SELECT * FROM ${quote(tables[i])}`);
      counts[tables[i]] = rows.length;
      await write(`${i ? ',' : ''}${JSON.stringify(tables[i])}:${JSON.stringify(rows)}`);
    }
    await write(`},"meta":${JSON.stringify({ database: dbConfig.database, created_at: new Date().toISOString(), format: 1, tables: counts })}}`);
  } finally {
    await conn.end();
    await new Promise((resolve) => { out.once('finish', resolve); out.once('close', resolve); gz.end(); });
  }
  return counts;
}

/**
 * Replace the contents of every table found in the backup. Tables must already exist
 * (run the migrations first on a new database). Everything happens in one transaction.
 */
async function restoreBackup(buffer, { database = dbConfig.database } = {}) {
  const data = JSON.parse(zlib.gunzipSync(buffer).toString('utf8'));
  if (!data || !data.tables) throw new Error('Not a backup file');
  const conn = await connect(database);
  const restored = {};
  try {
    const existing = new Set(await baseTables(conn));
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    await conn.beginTransaction();
    for (const [table, rows] of Object.entries(data.tables)) {
      if (!existing.has(table)) continue;
      await conn.query(`DELETE FROM ${quote(table)}`);
      for (let i = 0; i < rows.length; i += 500) {
        const chunk = rows.slice(i, i + 500);
        const cols = Object.keys(chunk[0] || {});
        if (!cols.length) continue;
        const values = chunk.map((r) => cols.map((c) => r[c]));
        await conn.query(`INSERT INTO ${quote(table)} (${cols.map(quote).join(',')}) VALUES ?`, [values]);
      }
      restored[table] = rows.length;
    }
    await conn.commit();
  } catch (e) {
    await conn.rollback().catch(() => {});
    throw e;
  } finally {
    await conn.query('SET FOREIGN_KEY_CHECKS = 1').catch(() => {});
    await conn.end();
  }
  return { meta: data.meta, restored };
}

module.exports = { writeBackup, restoreBackup };
