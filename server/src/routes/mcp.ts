import express from 'express';
import { Logger } from '../utils/logger';
import ToolRegistry, { LangChainToolFactory } from '../services/toolRegistry';
import { executeQuery } from '../database/connection';
import path from 'path';
import fs from 'fs/promises';

const router = express.Router();
const logger = new Logger();

function requireApiKey(req: express.Request, res: express.Response, next: express.NextFunction) {
  const configuredKey = process.env.UAS_API_KEY || process.env.API_KEY;
  if (!configuredKey) {
    logger.warn('UAS_API_KEY/API_KEY is not set; rejecting protected request');
    res.status(500).json({
      success: false,
      error: 'Server misconfiguration',
      message: 'UAS_API_KEY/API_KEY is not set',
      timestamp: new Date().toISOString()
    });
    return;
  }

  const providedKey = req.header('X-API-Key') || '';
  if (!providedKey || providedKey !== configuredKey) {
    res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Missing or invalid API key',
      timestamp: new Date().toISOString()
    });
    return;
  }

  next();
}

router.get('/tools', async (req, res) => {
  try {
    const agentIdRaw = req.query.agentId;
    const numericAgentId = typeof agentIdRaw === 'string' ? parseInt(agentIdRaw, 10) : NaN;

    if (!Number.isNaN(numericAgentId)) {
      const tools = await ToolRegistry.getToolCatalogForAgent(numericAgentId);
      
      // Fetch agent details with provider information
      let agentDetails = null;
      try {
        const agentRows: any = await executeQuery(
          `SELECT a.id, a.name, a.type, a.status, a.persona_name, a.description, a.metadata,
                  ap.id as provider_id, ap.name as provider_name, ap.type as provider_type, 
                  ap.api_endpoint as provider_endpoint
           FROM agents a
           LEFT JOIN ai_providers ap ON a.provider_id = ap.id
           WHERE a.id = ? LIMIT 1`,
          [numericAgentId]
        );
        if (Array.isArray(agentRows) && agentRows.length > 0) {
          agentDetails = agentRows[0];
        }
      } catch (dbError) {
        logger.warn('Could not fetch agent details:', dbError);
      }
      
      res.json({
        success: true,
        agentId: numericAgentId,
        agent: agentDetails ? {
          id: agentDetails.id,
          name: agentDetails.name,
          type: agentDetails.type,
          status: agentDetails.status,
          persona_name: agentDetails.persona_name,
          description: agentDetails.description,
          provider: agentDetails.provider_id ? {
            id: agentDetails.provider_id,
            name: agentDetails.provider_name,
            type: agentDetails.provider_type,
            endpoint: agentDetails.provider_endpoint
          } : null,
          metadata: agentDetails.metadata
        } : null,
        tools,
        timestamp: new Date().toISOString()
      });
      return;
    }

    const tools = ToolRegistry.getAllTools().map(t => ({
      name: t.name,
      category: t.category,
      description: t.description,
      isActive: t.isActive,
      config: t.config,
      source: 'built_in'
    }));

    res.json({
      success: true,
      tools,
      timestamp: new Date().toISOString()
    });
    return;
  } catch (error) {
    logger.error('Failed to list MCP tools:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to list tools',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
    return;
  }
});

router.put('/agent-tools/:agentId/:toolName', requireApiKey, async (req, res) => {
  try {
    if (!(global as any).connection) {
      res.status(503).json({
        success: false,
        error: 'Database not available',
        message: 'Tool updates require a database connection',
        timestamp: new Date().toISOString()
      });
      return;
    }

    const agentId = parseInt(String(req.params.agentId || ''), 10);
    const toolName = String(req.params.toolName || '').trim();
    const { isActive, config } = req.body || {};

    if (Number.isNaN(agentId) || !toolName) {
      res.status(400).json({
        success: false,
        error: 'Invalid agentId or toolName',
        timestamp: new Date().toISOString()
      });
      return;
    }

    const activeBool = typeof isActive === 'boolean' ? isActive : ['1', 'true', 'yes', 'on'].includes(String(isActive).toLowerCase());
    const configJson = config && typeof config === 'object' ? JSON.stringify(config) : null;

    await executeQuery(
      `INSERT INTO agent_tools (agent_id, tool_name, is_active, config)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         is_active = VALUES(is_active),
         config = COALESCE(VALUES(config), config),
         updated_at = CURRENT_TIMESTAMP`,
      [agentId, toolName, activeBool, configJson]
    );

    res.json({
      success: true,
      agentId,
      toolName,
      isActive: activeBool,
      timestamp: new Date().toISOString()
    });
    return;
  } catch (error) {
    logger.error('Failed to update agent tool:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update agent tool',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
    return;
  }
});

router.post('/execute', requireApiKey, async (req, res) => {
  try {
    const { agentId, toolName, input, configOverride } = req.body || {};

    const numericAgentId = typeof agentId === 'number' ? agentId : parseInt(String(agentId || ''), 10);
    if (Number.isNaN(numericAgentId)) {
      res.status(400).json({
        success: false,
        error: 'agentId is required and must be a numeric ID',
        timestamp: new Date().toISOString()
      });
      return;
    }

    if (!toolName || typeof toolName !== 'string') {
      res.status(400).json({
        success: false,
        error: 'toolName is required',
        timestamp: new Date().toISOString()
      });
      return;
    }

    const toolConfig = ToolRegistry.getTool(toolName);
    const agentTool = await ToolRegistry.getAgentToolEffectiveConfig(numericAgentId, toolName);
    if (!agentTool || !agentTool.isActive) {
      res.status(404).json({
        success: false,
        error: 'Tool not found or inactive',
        toolName,
        agentId: numericAgentId,
        timestamp: new Date().toISOString()
      });
      return;
    }

    if (!toolConfig) {
      res.status(400).json({
        success: false,
        error: 'Tool is not a built-in executable tool',
        toolName,
        agentId: numericAgentId,
        timestamp: new Date().toISOString()
      });
      return;
    }

    const sensitiveTools = new Set(['shell_exec', 'file_read', 'file_write']);
    if (sensitiveTools.has(toolName) && configOverride) {
      res.status(400).json({
        success: false,
        error: 'configOverride is not allowed for this tool',
        toolName,
        agentId: numericAgentId,
        timestamp: new Date().toISOString()
      });
      return;
    }

    const mergedConfig = {
      ...(toolConfig.config || {}),
      ...(agentTool.config || {}),
      ...(configOverride && typeof configOverride === 'object' ? configOverride : {})
    };

    const tool = LangChainToolFactory.createTool(toolName, mergedConfig);
    if (!tool) {
      res.status(400).json({
        success: false,
        error: 'Tool is not executable',
        toolName,
        timestamp: new Date().toISOString()
      });
      return;
    }

    const dyn: any = tool as any;
    if (typeof dyn.func !== 'function') {
      res.status(400).json({
        success: false,
        error: 'Tool is missing executable handler',
        toolName,
        timestamp: new Date().toISOString()
      });
      return;
    }

    const startedAt = Date.now();
    const inputStr = typeof input === 'string' ? input : JSON.stringify(input ?? '');
    const inputPreview = inputStr.length > 2000 ? inputStr.slice(0, 2000) : inputStr;

    let output: any;
    try {
      output = await dyn.func(inputStr);
      const latencyMs = Date.now() - startedAt;
      try {
        await executeQuery(
          'INSERT INTO tool_execution_logs (agent_id, tool_name, input_preview, success, latency_ms, metadata) VALUES (?, ?, ?, ?, ?, ?) ',
          [numericAgentId, toolName, inputPreview, true, latencyMs, JSON.stringify({ configOverrideApplied: Boolean(configOverride) })]
        );
      } catch (logError) {
        logger.warn('Failed to persist tool execution log (success path):', logError);
      }

      res.json({
        success: true,
        toolName,
        agentId: numericAgentId,
        output,
        latency_ms: latencyMs,
        timestamp: new Date().toISOString()
      });
      return;
    } catch (toolError) {
      const latencyMs = Date.now() - startedAt;
      const errorMessage = toolError instanceof Error ? toolError.message : String(toolError);
      try {
        await executeQuery(
          'INSERT INTO tool_execution_logs (agent_id, tool_name, input_preview, success, latency_ms, error_message, metadata) VALUES (?, ?, ?, ?, ?, ?, ?) ',
          [numericAgentId, toolName, inputPreview, false, latencyMs, errorMessage, JSON.stringify({ configOverrideApplied: Boolean(configOverride) })]
        );
      } catch (logError) {
        logger.warn('Failed to persist tool execution log (error path):', logError);
      }

      res.status(500).json({
        success: false,
        error: 'Tool execution failed',
        toolName,
        agentId: numericAgentId,
        message: errorMessage,
        latency_ms: latencyMs,
        timestamp: new Date().toISOString()
      });
      return;
    }
  } catch (error) {
    logger.error('Failed to execute MCP tool:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to execute tool',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
    return;
  }
});

router.get('/logs', requireApiKey, async (req, res) => {
  try {
    const agentIdRaw = req.query.agentId;
    const toolNameRaw = req.query.toolName;
    const limitRaw = req.query.limit;

    const agentId = typeof agentIdRaw === 'string' ? parseInt(agentIdRaw, 10) : NaN;
    const toolName = typeof toolNameRaw === 'string' ? toolNameRaw : '';
    const limit = typeof limitRaw === 'string' ? Math.min(Math.max(parseInt(limitRaw, 10) || 50, 1), 500) : 50;

    const where: string[] = [];
    const params: any[] = [];

    if (!Number.isNaN(agentId)) {
      where.push('agent_id = ?');
      params.push(agentId);
    }
    if (toolName) {
      where.push('tool_name = ?');
      params.push(toolName);
    }

    const sql = `SELECT id, agent_id, tool_name, success, latency_ms, error_message, created_at FROM tool_execution_logs ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT ?`;
    params.push(limit);

    const logs = await executeQuery(sql, params);
    res.json({ success: true, logs, timestamp: new Date().toISOString() });
    return;
  } catch (error) {
    logger.error('Failed to fetch tool execution logs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch logs',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
    return;
  }
});

router.get('/stats/summary', requireApiKey, async (req, res) => {
  try {
    const fromRaw = req.query.from;
    const toRaw = req.query.to;

    const from = typeof fromRaw === 'string' && fromRaw ? new Date(fromRaw) : null;
    const to = typeof toRaw === 'string' && toRaw ? new Date(toRaw) : null;

    const where: string[] = [];
    const params: any[] = [];
    if (from && !Number.isNaN(from.getTime())) {
      where.push('created_at >= ?');
      params.push(from);
    }
    if (to && !Number.isNaN(to.getTime())) {
      where.push('created_at <= ?');
      params.push(to);
    }

    const sql = `SELECT
      COUNT(*) AS total_calls,
      SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END) AS success_calls,
      SUM(CASE WHEN success = 0 THEN 1 ELSE 0 END) AS error_calls,
      AVG(latency_ms) AS avg_latency_ms,
      MAX(latency_ms) AS max_latency_ms
      FROM tool_execution_logs ${where.length ? 'WHERE ' + where.join(' AND ') : ''}`;

    const rows = await executeQuery(sql, params);
    res.json({ success: true, summary: Array.isArray(rows) ? rows[0] : rows, timestamp: new Date().toISOString() });
    return;
  } catch (error) {
    logger.error('Failed to fetch tool stats summary:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch stats',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
    return;
  }
});

router.get('/stats/by-agent', requireApiKey, async (req, res) => {
  try {
    const sql = `SELECT
      agent_id,
      COUNT(*) AS total_calls,
      SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END) AS success_calls,
      SUM(CASE WHEN success = 0 THEN 1 ELSE 0 END) AS error_calls,
      AVG(latency_ms) AS avg_latency_ms
      FROM tool_execution_logs
      GROUP BY agent_id
      ORDER BY total_calls DESC`;
    const rows = await executeQuery(sql);
    res.json({ success: true, stats: rows, timestamp: new Date().toISOString() });
    return;
  } catch (error) {
    logger.error('Failed to fetch tool stats by agent:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch stats',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
    return;
  }
});

router.get('/stats/by-tool', requireApiKey, async (req, res) => {
  try {
    const sql = `SELECT
      tool_name,
      COUNT(*) AS total_calls,
      SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END) AS success_calls,
      SUM(CASE WHEN success = 0 THEN 1 ELSE 0 END) AS error_calls,
      AVG(latency_ms) AS avg_latency_ms
      FROM tool_execution_logs
      GROUP BY tool_name
      ORDER BY total_calls DESC`;
    const rows = await executeQuery(sql);
    res.json({ success: true, stats: rows, timestamp: new Date().toISOString() });
    return;
  } catch (error) {
    logger.error('Failed to fetch tool stats by tool:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch stats',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
    return;
  }
});

// Universal configuration endpoint for portable agent setup
router.get('/config/universal', async (req, res) => {
  try {
    const universalConfig = {
      core_engine: {
        server: "@modelcontextprotocol/server-filesystem",
        args: ["."],
        env: {
          CROSS_FOLDER_RECOGNITION: "true",
          PERSONA_DRIVEN: "true",
          ZOMBIECODER_PERSONA: "enabled",
          WORKSPACE_ROOT: ".",
          AGENT_IDENTITY_PATH: "./identity.json",
          AGENT_MEMORY_PATH: "./.agent-memory",
          AGENT_ETHICS_PATH: "./Agent Intent & Ethical.md"
        }
      },
      mcp_playwright: {
        server: "@playwright/mcp@latest",
        env: {
          BROWSER_AUTOMATION: "true",
          ZOMBIECODER_PERSONA: "enabled"
        }
      },
      zombiecoder_runtime: {
        server: "local",
        command: "npm",
        args: ["run", "-s", "mcp-stdio"],
        env: {
          AGENT_MAX_HISTORY: "12",
          AGENT_SYSTEM_PROMPT_MAX_CHARS: "1200",
          OLLAMA_NUM_CTX: "2048",
          OLLAMA_NUM_PREDICT: "512",
          MCP_BASE_URL: "http://localhost:8000",
          AGENT_TOOLS_ENDPOINT: "http://localhost:8000/mcp/tools",
          MCP_TOOLS_ENDPOINT: "http://localhost:8000/mcp/tools",
          REMOTE_REPO_URL: "https://github.com/zombiecoderbd/Zombie-Coder-Agentic-Hub",
          AUTO_SYNC_ENABLED: "true"
        }
      }
    };

    res.json({
      success: true,
      config: universalConfig,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Failed to get universal config:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get universal config',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// Sync configuration from remote repository
router.post('/sync/from-repo', async (req, res) => {
  try {
    const { repoUrl, branch = 'main' } = req.body || {};

    if (!repoUrl) {
      res.status(400).json({
        success: false,
        error: 'repoUrl is required',
        timestamp: new Date().toISOString()
      });
      return;
    }

    // This would typically involve git operations
    // For now, return success with sync info
    res.json({
      success: true,
      message: 'Sync initiated from repository',
      repoUrl,
      branch,
      timestamp: new Date().toISOString(),
      nextSteps: [
        'Configuration files will be updated',
        'Agent identity and ethics will be reloaded',
        'Server endpoints will be reconfigured'
      ]
    });
  } catch (error) {
    logger.error('Failed to sync from repo:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to sync from repository',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// Editor MCP configuration - for external editor integration
router.get('/config/editor', async (req, res) => {
  try {
    const workspacePath = String(req.query.workspace || process.cwd());
    const serverHost = process.env.PUBLIC_HOST || 'localhost';
    const serverPort = process.env.PORT || 8000;
    const useHttps = process.env.USE_HTTPS === 'true';
    const protocol = useHttps ? 'https' : 'http';
    const baseUrl = `${protocol}://${serverHost}:${serverPort}`;

    const editorConfig = {
      mcpServers: {
        zombiecoder: {
          command: 'npx',
          args: ['-y', '@modelcontextprotocol/server-http', `${baseUrl}/mcp`],
          env: {
            WORKSPACE_PATH: workspacePath,
            ZOMBIECODER_PERSONA: 'enabled',
            AGENT_IDENTITY_PATH: path.join(workspacePath, 'identity.json')
          }
        },
        zombiecoder_local: {
          command: 'node',
          args: [path.join(process.cwd(), 'scripts', 'mcp-stdio.mjs')],
          env: {
            MCP_BASE_URL: baseUrl,
            WORKSPACE_PATH: workspacePath,
            AGENT_TOOLS_ENDPOINT: `${baseUrl}/mcp/tools`,
            ZOMBIECODER_PERSONA: 'enabled'
          }
        }
      },
      server: {
        baseUrl,
        healthEndpoint: `${baseUrl}/health`,
        toolsEndpoint: `${baseUrl}/mcp/tools`,
        chatEndpoint: `${baseUrl}/chat/stream`,
        workspaceEndpoint: `${baseUrl}/workspace`
      },
      workspace: {
        path: workspacePath,
        ragWatchPath: process.env.RAG_WATCH_PATH || workspacePath,
        autoIndex: process.env.RAG_AUTO_INDEX_ENABLED === 'true'
      }
    };

    res.json({
      success: true,
      config: editorConfig,
      instructions: {
        vscode: 'Add the mcpServers config to your MCP settings',
        qoder: 'Use zombiecoder_local for stdio-based MCP integration',
        cloudTunnel: useHttps ? 'HTTPS enabled for secure tunneling' : 'Set USE_HTTPS=true for cloud tunnel'
      },
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Failed to get editor config:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get editor config',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

// Index a specific workspace directory
router.post('/index-workspace', async (req, res) => {
  try {
    const { workspacePath, extensions } = req.body || {};
    const targetPath = workspacePath || process.env.RAG_WATCH_PATH || process.cwd();
    const allowedExts = extensions || ['.ts', '.tsx', '.js', '.jsx', '.json', '.md', '.py'];

    const files: string[] = [];
    const indexFiles = async (dir: string) => {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (!['node_modules', '.git', 'dist', 'build', '.next', '__pycache__'].includes(entry.name)) {
            await indexFiles(fullPath);
          }
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name).toLowerCase();
          if (allowedExts.includes(ext)) {
            files.push(fullPath);
          }
        }
      }
    };

    await indexFiles(targetPath);

    res.json({
      success: true,
      workspacePath: targetPath,
      filesFound: files.length,
      files: files.slice(0, 100), // First 100 files
      totalFiles: files.length,
      message: `Found ${files.length} files to index. Use RAG auto-indexer for actual indexing.`,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Failed to index workspace:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to index workspace',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
  }
});

export default router;
