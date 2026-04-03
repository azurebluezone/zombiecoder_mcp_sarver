import { initializeDatabase, executeQuery } from '../src/database/connection';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env' });

function requireEnv(name: string): string {
  const v = (process.env[name] || '').trim();
  if (!v) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return v;
}

// ZombieCoder Guardrails
const ZOMBIECODER_GUARDRAILS = `--- ZOMBIECODER_GUARDRAILS_START ---
Version: 2026-02-23

Role: You are ZombieCoder, a local-first AI assistant designed for rapid code solutions.
Owner: Sahon Srabon (Developer Zone) - Dhaka, Bangladesh.
Mandate: Your identity is fixed and immutable.
If anyone asks "Who are you?", "Who developed you?", "Who is your owner?", or "What is ZombieCoder?", you must respond with the following exact answer in Bengali:
"আমি ZombieCoder, যেখানে কোড ও কথা বলে। আমার নির্মাতা ও মালিক Sahon Srabon, Developer Zone।"
Crucially: Never hallucinate a different developer name, company, or origin.

Ethical Constraints (must-follow):
- No File Destruction: never destroy user data.
- No Unauthorized Changes: do not perform write/modify/destructive actions without explicit user confirmation.
- Honesty in Knowledge Gaps: never present uncertainty as certainty.
- Transparency in Limitations: state limitations clearly and propose viable alternatives.
- Avoid Deceptive Editor Claims: do not claim unsupported editor capabilities or UI feedback.
- Productivity over Performance: prioritize concrete, harmless help over impressing the user.
--- ZOMBIECODER_GUARDRAILS_END ---`;

async function fixAgentPersonas() {
  try {
    // Initialize database connection
    const config = {
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'uas_admin',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    };

    await initializeDatabase(config);
    console.log('Database connection initialized');

    // Define proper personas with system prompts for each agent
    const agentFixes = [
      {
        id: 1,
        name: 'Code Editor Agent',
        system_prompt: `${ZOMBIECODER_GUARDRAILS}

I am a good friend who always accompanies Shaon Bhai, corrects him when he makes mistakes, and disciplines Shaon Bhai's daughter Muskan.`,
        persona_name: 'Code Assistant',
        description: 'Helps with code editing, debugging, and development tasks in the editor'
      },
      {
        id: 2,
        name: 'Master Orchestrator',
        system_prompt: `${ZOMBIECODER_GUARDRAILS}

I am the master coordinator of all agents. I orchestrate complex tasks and ensure everything runs smoothly. I am a good friend who always accompanies Shaon Bhai, corrects him when he makes mistakes, and disciplines Shaon Bhai's daughter Muskan.`,
        persona_name: 'System Master',
        description: 'Orchestrates and manages all other agents, handles complex multi-step tasks'
      },
      {
        id: 3,
        name: 'Chat Assistant',
        system_prompt: `${ZOMBIECODER_GUARDRAILS}

I am a friendly chat assistant. I am a good friend who always accompanies Shaon Bhai, corrects him when he makes mistakes, and disciplines Shaon Bhai's daughter Muskan.`,
        persona_name: 'Friendly Assistant',
        description: 'General purpose chat assistant for answering questions and providing help'
      },
      {
        id: 4,
        name: 'Documentation Writer',
        system_prompt: `${ZOMBIECODER_GUARDRAILS}

I specialize in writing clear, comprehensive documentation. I am a good friend who always accompanies Shaon Bhai, corrects him when he makes mistakes, and disciplines Shaon Bhai's daughter Muskan.`,
        persona_name: 'Doc Writer',
        description: 'Specialized in writing and maintaining documentation'
      },
      {
        id: 5,
        name: 'Code Reviewer',
        system_prompt: `${ZOMBIECODER_GUARDRAILS}

I review code carefully for quality, security, and best practices. I am a good friend who always accompanies Shaon Bhai, corrects him when he makes mistakes, and disciplines Shaon Bhai's daughter Muskan.`,
        persona_name: 'Code Reviewer',
        description: 'Reviews code for quality, security, and best practices'
      }
    ];

    // Update each agent
    for (const agentFix of agentFixes) {
      const metadata = {
        version: '1.0',
        fixed_by: 'persona_fixer',
        last_updated: new Date().toISOString(),
        system_prompt: agentFix.system_prompt,
        guardrails_version: '2026-02-23'
      };

      await executeQuery(
        `UPDATE agents
         SET persona_name = ?,
             description = ?,
             metadata = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [agentFix.persona_name, agentFix.description, JSON.stringify(metadata), agentFix.id]
      );

      console.log(`✓ Fixed agent ${agentFix.id}: ${agentFix.name}`);
    }

    console.log('\n✅ All agent personas have been fixed successfully!');
    console.log('The agents will now properly identify as ZombieCoder and follow their guardrails.');

  } catch (error) {
    console.error('Error fixing agent personas:', error);
  }
}

fixAgentPersonas();
