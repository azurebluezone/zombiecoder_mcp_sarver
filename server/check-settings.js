const mysql = require('mysql2/promise');

(async () => {
  const conn = await mysql.createConnection({ 
    host: 'localhost', 
    user: 'root', 
    password: '', 
    database: 'uas_admin' 
  });

  console.log('=== SYSTEM SETTINGS ===');
  const settings = await conn.query("SELECT setting_key, setting_value FROM system_settings WHERE setting_key IN ('default_model', 'active_provider_id', 'prefer_streaming')");
  console.table(settings[0]);
  
  console.log('\n=== ACTIVE PROVIDER ===');
  const providers = await conn.query("SELECT id, name, type, api_endpoint, is_active FROM ai_providers WHERE is_active = 1");
  console.table(providers[0]);
  
  await conn.end();
})();
