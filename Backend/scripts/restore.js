#!/usr/bin/env node
/**
 * Restores a backup made by scripts/backup.js or the Backup screen.
 * REPLACES the data in every table contained in the file.
 *   node scripts/restore.js backups/backup-2026-01-01-10-00-00.json.gz --yes [--database other_db]
 * On a fresh database run the migrations first (npm run migrate) so the tables exist.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const { restoreBackup } = require('../utils/backup');

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--database');
const dbIndex = args.indexOf('--database');
const database = dbIndex >= 0 ? args[dbIndex + 1] : undefined;

if (!file || !args.includes('--yes')) {
  console.log('Usage: node scripts/restore.js <backup.json.gz> --yes [--database name]');
  console.log('This replaces the current data with the backup. Take a fresh backup first.');
  process.exit(1);
}

restoreBackup(fs.readFileSync(file), { database })
  .then(({ meta, restored }) => {
    const rows = Object.values(restored).reduce((t, n) => t + n, 0);
    console.log(`Restored ${Object.keys(restored).length} tables, ${rows} rows from backup taken ${meta?.created_at || '?'}`);
  })
  .catch((e) => {
    console.error(`Restore failed: ${e.message}`);
    process.exit(1);
  });
