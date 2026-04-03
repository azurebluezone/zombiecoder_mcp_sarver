/**
 * ZombieCoder Real-time Streaming Test
 * Tests the LLM Gateway API with real-time streaming response
 * 
 * Usage: node stream-test.js
 */

const http = require('http');

const GATEWAY_URL = 'http://127.0.0.1:5000';
const MODEL_NAME = 'qwen2.5-1.5b-instruct-q4_k_m.gguf';
const API_KEY = process.env.API_KEY || 'zombiecoder_api_key_2026';

// ANSI colors for terminal
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  blue: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[96m'
};

console.log(`\n${colors.bright}${colors.cyan}╔════════════════════════════════════════════╗`);
console.log(`║   🧟 ZombieCoder Real-time Stream Test    ║`);
console.log(`╚════════════════════════════════════════════╝${colors.reset}\n`);

async function getAuthToken() {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/v1/auth',
      method: 'GET',
      headers: {
        'X-API-Key': API_KEY
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.token) {
            resolve(parsed.token);
          } else {
            reject(new Error('No token in response'));
          }
        } catch (e) {
          reject(new Error('Invalid auth response'));
        }
      });
    });
    
    req.on('error', reject);
    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error('Auth timeout'));
    });
    req.end();
  });
}

async function checkHealth() {
  return new Promise((resolve, reject) => {
    const req = http.get(`${GATEWAY_URL}/health`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error('Invalid health response'));
        }
      });
    });
    
    req.on('error', reject);
    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error('Health check timeout'));
    });
  });
}

async function testStreaming(prompt, authToken) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      model: MODEL_NAME,
      messages: [
        { role: 'user', content: prompt }
      ],
      stream: true,
      max_tokens: 500,
      temperature: 0.7
    });

    const options = {
      hostname: '127.0.0.1',
      port: 5000,
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-HelloZombie-Status': 'Setup-Complete',
        'Authorization': `Bearer ${authToken}`,
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`Request failed with status ${res.statusCode}`));
        return;
      }

      console.log(`\n${colors.dim}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
      console.log(`${colors.bright}📡 Streaming Response:${colors.reset}\n`);
      
      let fullResponse = '';
      let chunkCount = 0;
      const startTime = Date.now();

      res.on('data', (chunk) => {
        const chunkStr = chunk.toString();
        const lines = chunkStr.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            
            if (dataStr === '[DONE]') {
              return;
            }
            
            try {
              const json = JSON.parse(dataStr);
              const delta = json.choices?.[0]?.delta?.content || '';
              
              if (delta) {
                fullResponse += delta;
                chunkCount++;
                
                // Stream to terminal with typing effect
                process.stdout.write(colors.green + delta + colors.reset);
              }
            } catch (e) {
              // Skip invalid JSON chunks
            }
          }
        }
      });

      res.on('end', () => {
        const duration = Date.now() - startTime;
        
        console.log(`\n\n${colors.dim}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}`);
        console.log(`${colors.bright}📊 Statistics:${colors.reset}`);
        console.log(`${colors.yellow}⏱️  Total Time:${colors.reset} ${duration}ms`);
        console.log(`${colors.yellow}📦 Chunks Received:${colors.reset} ${chunkCount}`);
        console.log(`${colors.yellow}📝 Characters:${colors.reset} ${fullResponse.length}`);
        console.log(`${colors.yellow}⚡ Speed:${colors.reset} ${Math.round(fullResponse.length / (duration / 1000))} chars/sec`);
        console.log(`${colors.dim}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${colors.reset}\n`);
        
        resolve({
          response: fullResponse,
          duration,
          chunkCount
        });
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function runTests() {
  const testPrompts = [
    "Hello! Please introduce yourself in Bengali.",
    "Write a short poem about coding in Bengali.",
    "Explain what is artificial intelligence in simple Bengali."
  ];

  try {
    // Health check
    console.log(`${colors.blue}🔍 Checking Gateway health...${colors.reset}`);
    const health = await checkHealth();
    console.log(`${colors.green}✅ Gateway Status: ${health.status}${colors.reset}`);
    console.log(`${colors.dim}Service: ${health.service}${colors.reset}`);
    console.log(`${colors.dim}Version: ${health.version}${colors.reset}\n`);

    // Get JWT token
    console.log(`${colors.blue}🔑 Obtaining JWT token...${colors.reset}`);
    const authToken = await getAuthToken();
    console.log(`${colors.green}✅ Token obtained${colors.reset}\n`);

    // Run streaming tests
    for (let i = 0; i < testPrompts.length; i++) {
      console.log(`\n${colors.bright}${colors.blue}🎯 Test #${i + 1}/${testPrompts.length}${colors.reset}`);
      console.log(`${colors.yellow}Prompt:${colors.reset} "${testPrompts[i]}"\n`);
      
      await testStreaming(testPrompts[i], authToken);
      
      if (i < testPrompts.length - 1) {
        console.log(`${colors.dim}Waiting 2 seconds before next test...${colors.reset}\n`);
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    console.log(`${colors.bright}${colors.green}✨ All tests completed successfully!${colors.reset}\n`);
    
  } catch (error) {
    console.error(`\n${colors.red}❌ Error: ${error.message}${colors.reset}`);
    console.error(`${colors.yellow}💡 Tips:${colors.reset}`);
    console.error(`   • Make sure Gateway is running on ${GATEWAY_URL}`);
    console.error(`   • Check if model file exists in /models/gguf/`);
    console.error(`   • Set API_KEY environment variable (default: zombie-coder-default-key)`);
    console.error(`   • Run: npm run dev (in server folder)\n`);
    process.exit(1);
  }
}

// Run the test
runTests();
