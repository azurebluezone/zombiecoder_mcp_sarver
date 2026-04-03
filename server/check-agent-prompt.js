const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({ 
    host: 'localhost', 
    user: 'root', 
    password: '', 
    database: 'uas_admin' 
  });

  console.log('=== AGENT 3 (CHAT ASSISTANT) FULL SYSTEM PROMPT ===\n');
  
  const result = await conn.query('SELECT metadata FROM agents WHERE id = 3');
  const meta = typeof result[0][0].metadata === 'string' ? JSON.parse(result[0][0].metadata) : result[0][0].metadata;
  
  console.log('System Prompt Length:', meta.system_prompt?.length || 0, 'characters');
  console.log('\n--- GUARDRAILS PRESENT ---');
  console.log('Has ZOMBIECODER_GUARDRAILS_START:', meta.system_prompt?.includes('ZOMBIECODER_GUARDRAILS_START') ? 'YES ✓' : 'NO ✗');
  console.log('Has ZOMBIECODER_GUARDRAILS_END:', meta.system_prompt?.includes('ZOMBIECODER_GUARDRAILS_END') ? 'YES ✓' : 'NO ✗');
  console.log('Has Bengali Identity Text:', meta.system_prompt?.includes('আমি ZombieCoder') ? 'YES ✓' : 'NO ✗');
  console.log('Has Sahon Srabon reference:', meta.system_prompt?.includes('Sahon Srabon') ? 'YES ✓' : 'NO ✗');
  console.log('Has Shaon Bhai reference:', meta.system_prompt?.includes('Shaon Bhai') ? 'YES ✓' : 'NO ✗');
  console.log('Has Muskan reference:', meta.system_prompt?.includes('Muskan') ? 'YES ✓' : 'NO ✗');
  
  console.log('\n--- FIRST 500 CHARACTERS ---');
  if (meta.system_prompt) {
    console.log(meta.system_prompt.substring(0, 500) + '...');
  }
  
  await conn.end();
})();
