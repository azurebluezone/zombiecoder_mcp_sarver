import mysql from 'mysql2/promise';

function env(name, fallback = '') {
  const v = process.env[name];
  return typeof v === 'string' && v.trim() ? v.trim() : fallback;
}

async function main() {
  const host = env('DB_HOST', 'localhost');
  const user = env('DB_USER', 'root');
  const password = env('DB_PASSWORD', '');
  const database = env('DB_NAME', 'uas_admin');

  const pool = await mysql.createPool({
    host,
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 2,
    queueLimit: 0,
  });

  await pool.query(`CREATE TABLE IF NOT EXISTS tool_execution_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    agent_id INT NOT NULL,
    tool_name VARCHAR(100) NOT NULL,
    input_preview TEXT,
    success BOOLEAN DEFAULT TRUE,
    latency_ms INT DEFAULT 0,
    error_message TEXT,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE,
    INDEX idx_agent_id (agent_id),
    INDEX idx_tool_name (tool_name),
    INDEX idx_created_at (created_at),
    INDEX idx_agent_tool_created (agent_id, tool_name, created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;`);

  await pool.end();

  process.stdout.write(JSON.stringify({ success: true, database, table: 'tool_execution_logs' }, null, 2) + '\n');
}

main().catch((err) => {
  const msg = err instanceof Error ? err.stack || err.message : String(err);
  process.stderr.write(msg + '\n');
  process.exit(1);
});
