#!/usr/bin/env node
/**
 * Writes a compressed backup of the whole database to Backend/backups/ and keeps the newest 30.
 *   node scripts/backup.js            (schedule it daily with Windows Task Scheduler or cron)
 *   node scripts/backup.js --audit    (include the audit log too)
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const fs = require('fs');
const path = require('path');
const { writeBackup } = require('../utils/backup');

const KEEP = 30;
const dir = path.join(__dirname, '..', 'backups');

(async () => {
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
  const file = path.join(dir, `backup-${stamp}.json.gz`);
  const counts = await writeBackup(fs.createWriteStream(file), { includeAudit: process.argv.includes('--audit') });
  const rows = Object.values(counts).reduce((t, n) => t + n, 0);
  console.log(`Saved ${file} (${Object.keys(counts).length} tables, ${rows} rows, ${(fs.statSync(file).size / 1024).toFixed(1)} KB)`);

  const old = fs.readdirSync(dir).filter((f) => /^backup-.*\.json\.gz$/.test(f)).sort().reverse().slice(KEEP);
  old.forEach((f) => fs.unlinkSync(path.join(dir, f)));
  if (old.length) console.log(`Removed ${old.length} old backup(s)`);
})().catch((e) => {
  console.error(`Backup failed: ${e.message}`);
  process.exit(1);
});
