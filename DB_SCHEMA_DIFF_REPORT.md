# DB Schema Diff Report (work/newdb vs server/database/schema.sql)

## Sources
- **Reference dump (newdb)**: `home/sahon/zombie/\work\newdb\blank.sql` (schema snapshot)
- **Current project schema**: `home/sahon/zombie/\server\database\schema.sql`

## Summary
The `newdb` dump contains a *superset* schema compared to the current project `schema.sql`.

- The current project schema covers the core runtime tables (`ai_providers`, `servers`, `ai_models`, `agents`, `agent_tools`, `agent_memory`, `conversations`, `messages`, `prompt_templates`, `system_settings`, `api_audit_logs`, MCP tables, RBAC tables, vector indexing tables, etc.).
- The `newdb` dump contains many **additional tables** and **additional columns** on existing tables that are **not present** in the current project schema.

## Missing / Different Tables (present in newdb, missing in current project schema.sql)
From `blank.sql` snapshot (partial list confirmed by reading the dump):

### Agent analytics / monitoring
- `agent_executions`
- `agent_monitoring`
- `agent_requests`
- `agent_response_templates`
- `agent_runtime`
- `agent_sessions`
- `agent_statistics`

### CLI / process management
- `cli_commands`
- `cli_processes`

### Connection tracking
- `connections`
- `connection_status`

### Dynamic admin UI / widgets
- `dashboard_widgets`
- `dynamic_forms`

### Editor connection runtime (different from `editor_integrations`)
- `editor_connections`

### Indexing / logs / dependencies
- `dependency_installations`
- `file_index`
- `logs`

### Admin system tables (newdb has a full admin meta-schema)
- `admin_audit_logs`
- `admin_configs`
- `admin_dashboards`
- `admin_forms`
- `admin_menu_items`
- `admin_pages`
- `admin_permissions`
- `admin_settings`

## Missing / Different Columns (tables exist in both, but newdb has extra columns)

### `ai_providers`
Current project (`schema.sql`) columns:
- `id`, `name`, `type`, `api_endpoint`, `api_key_encrypted`, `config_json`, `is_active`, `created_at`, `updated_at`

NewDB (`blank.sql`) **additional** columns:
- `display_name`
- `ui_config`
- `sort_order`
- `is_visible`
- `category`
- `tags`

### `ai_models`
Current project (`schema.sql`) columns:
- `id`, `provider_id`, `model_name`, `model_version`, `status`, `cpu_usage`, `memory_usage`, `requests_handled`, `last_response_time`, `total_tokens_used`, `metadata`, `created_at`, `updated_at`

NewDB (`blank.sql`) **additional** columns:
- `display_name`
- `sort_order`
- `is_visible`
- `category`
- `tags`
- `ui_config`
- `is_running`
- `last_heartbeat`
- `system_resources`

### `agents`
Current project (`schema.sql`) columns:
- `id`, `name`, `type`, `persona_name`, `description`, `status`, `config`, `request_count`, `active_sessions`, `metadata`, `created_at`, `updated_at`

NewDB (`blank.sql`) **additional** columns:
- `model_name`
- `display_name`
- `system_prompt` (note: current project stores prompts under `metadata.system_prompt`)
- `sort_order`
- `is_visible`
- `category`
- `tags`
- `ui_config`
- `is_enabled`
- `last_active`
- `auto_restart`
- `communication_style`
- `primary_language`
- `greeting_prefix`
- `technical_depth`
- `response_format`
- `personality_traits`
- `workflow_steps`
- `tool_access`
- `communication_rules`
- `is_zombie_coder`
- `signature_prefix`
- `transparency_mode`
- `error_handling_strategy`
- `memory_limit`
- `rag_enabled`
- `buffer_memory_size`
- `enable_latency_tracking`

### `agent_memory`
Current project (`schema.sql`) columns:
- `id`, `agent_id`, `content_type`, `content`, `metadata`, `is_cached`, `cache_key`, `summary`, `created_at`, `updated_at`

NewDB (`blank.sql`) **additional** columns:
- `embedding_vector` (blob)
- `embedding_model`
- `semantic_hash`

### `editor_integrations`
Current project (`schema.sql`) columns:
- `id`, `name`, `editor_type`, `connection_url`, `api_token_encrypted`, `lsp_port`, `dap_port`, `is_connected`, `metadata`, `created_at`, `updated_at`

NewDB (`blank.sql`) **additional** columns:
- `display_name`
- `sort_order`
- `is_visible`
- `category`
- `tags`
- `ui_config`

## Data mismatch (rows) note
I have not yet executed database queries against your live MySQL instance to compare row-level data (only dump/schema comparison so far).

If you want row-level diff (e.g., seed rows missing in `ai_providers`, `agents`, `system_settings`, etc.), I need one of the following:
- A live DB connection query (`mysql` CLI access or connection info) OR
- A full dump of the *current* MySQL `uas_admin` database exported from the environment you care about.

## Recommendations
- If you want **Admin to fully manage tools + show per-agent tool-call counts + latency**, the simplest path is:
  - Keep current `agent_tools` table for enable/disable/config.
  - Add a new table (or reuse) for metrics:
    - Option A: reuse `api_audit_logs` by extending metadata to include `{agentId, toolName, latencyMs}`
    - Option B (cleaner): add `tool_execution_logs` table similar to newdb’s `agent_requests`.

## Next step I can implement
- Add backend endpoints to:
  - list tools for an agent (already exists: `GET /mcp/tools?agentId=...`)
  - enable/disable tools per agent (needs endpoints + UI wiring)
  - return aggregated stats per agent/tool/time window (needs DB persistence)
- Add Admin UI page for tool management + metrics dashboard.
