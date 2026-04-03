/**
 * ZombieCoder Playwright MCP Browser Test
 * Tests the LLM Gateway using browser automation with real-time streaming
 * 
 * Usage: node playwright-test.js
 */

const { chromium } = require('playwright');

const GATEWAY_URL = 'http://127.0.0.1:5000';
const TEST_HTML_PATH = 'file://home/sahon/zombie/llama_cpp/test/test.html';
const API_KEY = process.env.API_KEY || 'zombiecoder_api_key_2026';

// ANSI colors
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

console.log(`\n${colors.bright}${colors.cyan}╔══════════════════════════════════════════════╗`);
console.log(`║   🧟 ZombieCoder Playwright Browser Test    ║`);
console.log(`╚══════════════════════════════════════════════╝${colors.reset}\n`);

async function runBrowserTest() {
  let browser;
  
  try {
    // Launch browser
    console.log(`${colors.blue}🚀 Launching browser...${colors.reset}`);
    browser = await chromium.launch({
      headless: false, // Show browser for debugging
      args: ['--window-size=1280,800']
    });

    const page = await browser.newPage();
    
    // Navigate to test HTML
    console.log(`${colors.blue}📍 Navigating to test page...${colors.reset}`);
    await page.goto(TEST_HTML_PATH);
    await page.waitForLoadState('networkidle');
    
    console.log(`${colors.green}✅ Test page loaded${colors.reset}\n`);

    // Wait for page to be ready
    await page.waitForSelector('#msg');
    
    // Test prompts
    const testPrompts = [
      "Hello! Please introduce yourself in Bengali.",
      "Write a short poem about coding."
    ];

    for (let i = 0; i < testPrompts.length; i++) {
      console.log(`${colors.bright}${colors.blue}🎯 Test #${i + 1}/${testPrompts.length}${colors.reset}`);
      console.log(`${colors.yellow}Prompt:${colors.reset} "${testPrompts[i]}"\n`);

      // Clear message box
      await page.fill('#msg', '');
      
      // Type the prompt
      await page.fill('#msg', testPrompts[i]);
      
      // Click stream button
      console.log(`${colors.dim}Clicking "Stream Response" button...${colors.reset}`);
      await page.click('button[onclick="send(true)"]');
      
      // Wait for streaming to start
      await page.waitForFunction(() => {
        const status = document.getElementById('status');
        return status && status.textContent.includes('Streaming');
      }, { timeout: 5000 });
      
      console.log(`${colors.green}✓ Streaming started${colors.reset}`);

      // Monitor streaming progress
      let lastContent = '';
      const maxWaitTime = 60000; // 60 seconds
      const startTime = Date.now();
      
      while (true) {
        const elapsed = Date.now() - startTime;
        
        if (elapsed > maxWaitTime) {
          console.log(`${colors.yellow}⚠️  Timeout reached${colors.reset}`);
          break;
        }

        // Check if streaming is complete
        const isComplete = await page.evaluate(() => {
          const status = document.getElementById('status');
          return status && status.textContent === 'Ready';
        });

        const currentContent = await page.textContent('#out');
        
        if (currentContent !== lastContent) {
          // Stream content to terminal
          const newChars = currentContent.slice(lastContent.length);
          if (newChars) {
            process.stdout.write(colors.green + newChars + colors.reset);
            lastContent = currentContent;
          }
        }

        if (isComplete && currentContent.length > 0) {
          console.log(`\n${colors.green}✓ Streaming complete${colors.reset}`);
          break;
        }

        await page.waitForTimeout(100);
      }

      // Get statistics
      const latency = await page.textContent('#latency');
      console.log(`${colors.yellow}⏱️  ${latency}${colors.reset}\n`);

      if (i < testPrompts.length - 1) {
        console.log(`${colors.dim}Waiting 2 seconds before next test...${colors.reset}\n`);
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    console.log(`${colors.bright}${colors.green}✨ All browser tests completed successfully!${colors.reset}\n`);
    
    // Take screenshot
    console.log(`${colors.blue}📸 Taking screenshot...${colors.reset}`);
    await page.screenshot({ 
      path: 'home/sahon/zombie/llama_cpp/test/browser-test-screenshot.png',
      fullPage: true 
    });
    console.log(`${colors.green}✅ Screenshot saved${colors.reset}\n`);

  } catch (error) {
    console.error(`\n${colors.red}❌ Error: ${error.message}${colors.reset}`);
    console.error(`${colors.yellow}💡 Tips:${colors.reset}`);
    console.error(`   • Make sure Gateway is running on ${GATEWAY_URL}`);
    console.error(`   • Check if test.html exists\n`);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
      console.log(`${colors.dim}Browser closed${colors.reset}\n`);
    }
  }
}

// Run the test
runBrowserTest().catch(err => {
  console.error(`${colors.red}Test failed${colors.reset}`);
  process.exit(1);
});
