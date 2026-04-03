import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';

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

async function main() {
  loadEnv();

  const host = env('DB_HOST', 'localhost');
  const user = env('DB_USER', 'root');
  const password = env('DB_PASSWORD', '');
  const database = env('DB_NAME', 'uas_admin');

  const pool = await mysql.createPool({ host, user, password, database, connectionLimit: 2 });

  const [[convCount]] = await pool.query('SELECT COUNT(*) AS n FROM conversations');
  const [[msgCount]] = await pool.query('SELECT COUNT(*) AS n FROM messages');

  const [lastConvRows] = await pool.query(
    'SELECT id, title, agent_id, message_count, created_at, updated_at FROM conversations ORDER BY id DESC LIMIT 5'
  );

  const [lastMsgRows] = await pool.query(
    'SELECT id, conversation_id, sender_type, model_used, CHAR_LENGTH(content) AS len, created_at FROM messages ORDER BY id DESC LIMIT 10'
  );

  await pool.end();

  process.stdout.write(
    JSON.stringify(
      {
        success: true,
        database,
        counts: { conversations: Number(convCount.n), messages: Number(msgCount.n) },
        lastConversations: lastConvRows,
        lastMessages: lastMsgRows,
        proof: {
          note: 'If you see recent rows matching your last /chat usage timestamps, conversations are persisted in MySQL.'
        }
      },
      null,
      2
    ) + '\n'
  );
}

main().catch((err) => {
  const msg = err instanceof Error ? err.stack || err.message : String(err);
  process.stderr.write(msg + '\n');
  process.exit(1);
});
