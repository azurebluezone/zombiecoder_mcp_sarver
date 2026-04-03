// Auto-generated tool registry types - DO NOT EDIT MANUALLY
// This file is regenerated whenever tools are added, removed, or updated during development
// Generated at: 2026-04-03T19:26:48.648Z

declare module "mcp-use/react" {
  interface ToolRegistry {
    "uas_agent_call": {
      input: { "agentId": number; "action": string; "payload"?: unknown | undefined };
      output: Record<string, unknown>;
    };
    "uas_agents_list": {
      input: Record<string, never>;
      output: Record<string, unknown>;
    };
    "uas_health": {
      input: Record<string, never>;
      output: Record<string, unknown>;
    };
    "uas_status": {
      input: Record<string, never>;
      output: Record<string, unknown>;
    };
  }
}

export {};
