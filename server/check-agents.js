const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({ 
    host: 'localhost', 
    user: 'root', 
    password: '', 
    database: 'uas_admin' 
  });

  console.log('=== AGENT METADATA ANALYSIS ===\n');
  
  const agents = await conn.query('SELECT id, name, persona_name, metadata FROM agents');
  
  agents[0].forEach(agent => {
    const meta = typeof agent.metadata === 'string' ? JSON.parse(agent.metadata) : agent.metadata;
    console.log(`Agent ${agent.id}: ${agent.name} (${agent.persona_name})`);
    console.log('  Has System Prompt:', meta?.system_prompt ? 'YES ✓' : 'NO ✗');
    console.log('  Guardrails Version:', meta?.guardrails_version || 'MISSING');
    console.log('  Last Updated:', meta?.last_updated || 'N/A');
    console.log('  Fixed By:', meta?.fixed_by || 'ORIGINAL');
    console.log('');
  });

  await conn.end();
})();
