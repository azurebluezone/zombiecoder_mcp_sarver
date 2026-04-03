# Live MySQL vs Dump Row Diff Report

- **Generated at**: 2026-03-13T08:21:58.549Z
- **Dump path**: `C:/zombie/work/newdb/r8now/uas_admin (2).sql`
- **DB**: `localhost/uas_admin`

## Summary
- **Tables in dump with INSERT rows detected**: 23
- **Tables where live rows < dump rows**: 0
- **Tables missing in live DB (or inaccessible)**: 0

## Tables with missing rows (live < dump)

| table | dump_rows | live_rows | missing_rows |
|---|---:|---:|---:|
| (none) | 0 | 0 | 0 |

## Tables present in dump but not found in live DB

| table | dump_rows | error |
|---|---:|---|
| (none) | 0 | - |

## All tables (from dump INSERT detection)

| table | dump_rows | live_rows | missing_rows |
|---|---:|---:|---:|
| admin_configs | 8 | 8 | 0 |
| admin_dashboards | 1 | 1 | 0 |
| admin_menu_items | 17 | 17 | 0 |
| admin_pages | 17 | 17 | 0 |
| admin_permissions | 18 | 18 | 0 |
| admin_settings | 23 | 23 | 0 |
| agents | 5 | 5 | 0 |
| ai_model_operations | 1 | 1 | 0 |
| ai_models | 19 | 19 | 0 |
| ai_providers | 2 | 2 | 0 |
| api_audit_logs | 254 | 1183 | 0 |
| cli_processes | 1 | 1 | 0 |
| conversations | 13 | 18 | 0 |
| dashboard_widgets | 5 | 5 | 0 |
| mcp_client_sessions | 2 | 7 | 0 |
| messages | 26 | 36 | 0 |
| model_performance_metrics | 3 | 3 | 0 |
| provider_configurations | 5 | 5 | 0 |
| provider_model_mappings | 3 | 3 | 0 |
| roles | 2 | 2 | 0 |
| service_monitoring | 4 | 4 | 0 |
| system_settings | 8 | 8 | 0 |
| users | 2 | 2 | 0 |