import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { writeFile } from 'node:fs/promises';

function env(name, fallback = '') {
  const v = process.env[name];
  return typeof v === 'string' && v.trim() ? v.trim() : fallback;
}

function nowIso() {
  return new Date().toISOString();
}

function countTuples(valuesSql) {
  const s = valuesSql.trim();
  if (!s) return 0;
  const normalized = s.replace(/;\s*$/, '');
  const tupleSep = /\)\s*,\s*\(/g;
  const matches = normalized.match(tupleSep);
  const base = normalized.includes('(') ? 1 : 0;
  return base + (matches ? matches.length : 0);
}

async function parseDumpInsertCounts(dumpPath) {
  const counts = new Map();

  const stream = fs.createReadStream(dumpPath, { encoding: 'utf8' });
  let buffer = '';
  let currentTable = null;
  let collecting = false;
  let valuesBuf = '';

  const insertStartRe = /INSERT\s+INTO\s+`([^`]+)`/i;
  const valuesKeywordRe = /\bVALUES\b/i;

  for await (const chunk of stream) {
    buffer += chunk;

    // Process by semicolon (statement end) to keep memory bounded.
    let idx;
    while ((idx = buffer.indexOf(';')) !== -1) {
      const stmt = buffer.slice(0, idx + 1);
      buffer = buffer.slice(idx + 1);

      if (!collecting) {
        const m = stmt.match(insertStartRe);
        if (!m) continue;
        const table = m[1];
        const valuesIdx = stmt.search(valuesKeywordRe);
        if (valuesIdx === -1) continue;

        const afterValues = stmt.slice(valuesIdx).replace(valuesKeywordRe, '');
        const tuples = countTuples(afterValues);
        if (tuples > 0) {
          counts.set(table, (counts.get(table) || 0) + tuples);
        }
        continue;
      }

      // (Not used: kept for future multi-part handling)
      currentTable = null;
      collecting = false;
      valuesBuf = '';
    }
  }

  // Handle trailing buffer without semicolon (rare)
  if (buffer) {
    const m = buffer.match(insertStartRe);
    if (m) {
      const table = m[1];
      const valuesIdx = buffer.search(valuesKeywordRe);
      if (valuesIdx !== -1) {
        const afterValues = buffer.slice(valuesIdx).replace(valuesKeywordRe, '');
        const tuples = countTuples(afterValues);
        if (tuples > 0) {
          counts.set(table, (counts.get(table) || 0) + tuples);
        }
      }
    }
  }

  return counts;
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, '..');

  const dumpPath = env('DUMP_PATH', 'C:/zombie/work/newdb/r8now/uas_admin (2).sql');
  const outPath = env('OUT_PATH', path.join(repoRoot, 'DB_ROW_DIFF_REPORT.md'));

  const dbHost = env('DB_HOST', 'localhost');
  const dbUser = env('DB_USER', 'root');
  const dbPassword = env('DB_PASSWORD', '');
  const dbName = env('DB_NAME', 'uas_admin');

  const dumpCounts = await parseDumpInsertCounts(dumpPath);

  const pool = await mysql.createPool({
    host: dbHost,
    user: dbUser,
    password: dbPassword,
    database: dbName,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
  });

  const results = [];
  const missingTables = [];

  for (const [table, dumpCount] of [...dumpCounts.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    try {
      const [rows] = await pool.query(`SELECT COUNT(*) AS c FROM \`${table}\``);
      const liveCount = Array.isArray(rows) && rows[0] ? Number(rows[0].c) : 0;
      results.push({ table, dumpCount, liveCount, missing: Math.max(dumpCount - liveCount, 0) });
    } catch (e) {
      missingTables.push({ table, dumpCount, error: e instanceof Error ? e.message : String(e) });
    }
  }

  await pool.end();

  const lines = [];
  lines.push('# Live MySQL vs Dump Row Diff Report');
  lines.push('');
  lines.push(`- **Generated at**: ${nowIso()}`);
  lines.push(`- **Dump path**: \`${dumpPath}\``);
  lines.push(`- **DB**: \`${dbHost}/${dbName}\``);
  lines.push('');

  lines.push('## Summary');
  const totalTables = results.length + missingTables.length;
  const tablesWithMissing = results.filter((r) => r.missing > 0).length;
  lines.push(`- **Tables in dump with INSERT rows detected**: ${totalTables}`);
  lines.push(`- **Tables where live rows < dump rows**: ${tablesWithMissing}`);
  lines.push(`- **Tables missing in live DB (or inaccessible)**: ${missingTables.length}`);
  lines.push('');

  lines.push('## Tables with missing rows (live < dump)');
  lines.push('');
  lines.push('| table | dump_rows | live_rows | missing_rows |');
  lines.push('|---|---:|---:|---:|');
  for (const r of results.filter((x) => x.missing > 0).sort((a, b) => b.missing - a.missing)) {
    lines.push(`| ${r.table} | ${r.dumpCount} | ${r.liveCount} | ${r.missing} |`);
  }
  if (!results.some((r) => r.missing > 0)) {
    lines.push('| (none) | 0 | 0 | 0 |');
  }
  lines.push('');

  lines.push('## Tables present in dump but not found in live DB');
  lines.push('');
  lines.push('| table | dump_rows | error |');
  lines.push('|---|---:|---|');
  for (const t of missingTables) {
    lines.push(`| ${t.table} | ${t.dumpCount} | ${String(t.error).replace(/\|/g, '\\|')} |`);
  }
  if (!missingTables.length) {
    lines.push('| (none) | 0 | - |');
  }
  lines.push('');

  lines.push('## All tables (from dump INSERT detection)');
  lines.push('');
  lines.push('| table | dump_rows | live_rows | missing_rows |');
  lines.push('|---|---:|---:|---:|');
  for (const r of results.sort((a, b) => a.table.localeCompare(b.table))) {
    lines.push(`| ${r.table} | ${r.dumpCount} | ${r.liveCount} | ${r.missing} |`);
  }

  await writeFile(outPath, lines.join('\n'), 'utf8');
  process.stdout.write(JSON.stringify({ success: true, outPath, totalTables }, null, 2) + '\n');
}

main().catch((err) => {
  const msg = err instanceof Error ? err.stack || err.message : String(err);
  process.stderr.write(`${msg}\n`);
  process.exit(1);
});
