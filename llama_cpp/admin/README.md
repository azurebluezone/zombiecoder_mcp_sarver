# Admin

## Purpose

Admin panel and operational dashboards.

## Recommended Subfolders

- `admin/ui/` - Admin web UI (if/when implemented)
- `admin/api/` - Admin-only endpoints (if separated)
- `admin/docs/` - Admin UX documentation

## Notes

- Admin must be protected (auth + RBAC).
- Do not mix admin UI runtime into llama.cpp provider runtime.
