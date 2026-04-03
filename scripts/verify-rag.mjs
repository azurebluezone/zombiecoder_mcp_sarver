import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

function loadEnv() {
  const root = process.cwd();
  const candidates = [path.join(root, '.env.local'), path.join(root, '.env'), path.join(root, 'server', '.env')];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) dotenv.config({ path: p, override: false });
    } catch {
    }
  }
}

function env(name, fallback = '') {
  const v = process.env[name];
  return typeof v === 'string' && v.trim() ? v.trim() : fallback;
}

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers: { Accept: 'application/json', ...headers } });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { _nonJsonBody: text };
  }
  return { ok: res.ok, status: res.status, json };
}

async function main() {
  loadEnv();

  const baseUrl = env('UAS_API_URL', 'http://localhost:8000').replace(/\/+$/, '');
  const query = process.argv.slice(2).join(' ').trim() || 'mcp tools';

  const statusUrl = `${baseUrl}/status/rag`;
  const sampleUrl = `${baseUrl}/status/rag?q=${encodeURIComponent(query)}&k=3`;

  const status = await fetchJson(statusUrl);
  const sample = await fetchJson(sampleUrl);

  const evidence = {
    statusOk: status.ok,
    statusHttp: status.status,
    enabled: status.json?.enabled,
    vectorBackend: status.json?.vectorBackend,
    storage: status.json?.storage,
    metrics: status.json?.metrics,
    autoIndexer: status.json?.autoIndexer,
    sampleOk: sample.ok,
    sampleHttp: sample.status,
    sample: sample.json?.sample || null,
  };

  process.stdout.write(JSON.stringify({ success: true, query, evidence }, null, 2) + '\n');
}

main().catch((err) => {
  const msg = err instanceof Error ? err.stack || err.message : String(err);
  process.stderr.write(msg + '\n');
  process.exit(1);
});
