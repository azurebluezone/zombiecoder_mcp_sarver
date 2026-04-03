# 🚀 Quick Start - Agent Memory Management

**TL;DR:** Phase 3 is complete! Here's how to use it.

---

## ⚡ Quick Start (3 Steps)

### 1. Restart Backend
```bash
cd /home/sahon/zombie/server
# Ctrl+C to stop, then:
npm start
```

### 2. Open Frontend
Navigate to: **http://localhost:3001/agents**

### 3. Click "View Memory"
Click the button on any agent card

---

## 🎯 What You Can Do

### View Memories
- See all memories for an agent
- Filter by session or date range
- Paginate through results

### Search
- Enter search query
- Get results with relevance scores

### Export
- Go to Settings tab
- Click "Export"
- Downloads JSON file

### Import
- Go to Settings tab
- Click "Import"
- Select JSON file
- Choose merge strategy
- Click Import

### Delete All
- Go to Settings tab
- Click "Delete All"
- Confirm (can't undo!)

---

## 🔗 Important URLs

| Page | URL |
|------|-----|
| Agents List | http://localhost:3001/agents |
| Agent Memory | http://localhost:3001/agents/[agentId]/memory |
| Vector DB | http://localhost:3001/vector-db |
| Memory UI (old) | http://localhost:3001/memory |

---

## 📊 API Endpoints

```bash
# Stats
GET /memory-new/stats/agent/:agentId

# Filtered memories
GET /memory-new/agent/:agentId/filtered?limit=50&offset=0

# Search
POST /memory-new/agent/:agentId/search
Body: {"query": "...", "useSemantic": true}

# Export
GET /memory-new/agent/:agentId/export

# Import
POST /memory-new/agent/:agentId/import
Body: {"memories": [...], "mergeStrategy": "skip"}

# Delete all
DELETE /memory-new/agent/:agentId/all
```

---

## 🧪 Test Script

```bash
chmod +x test-memory-apis.sh
./test-memory-apis.sh
```

---

## 📁 Key Files

- **Dashboard:** `app/agents/[agentId]/memory/page.tsx`
- **Service:** `server/src/services/memory.ts`
- **Routes:** `server/src/routes/memory-new.ts`
- **Summary:** `PHASE_3_COMPLETE_SUMMARY.md`
- **Report:** `AGENT_MEMORY_IMPLEMENTATION_REPORT.md`
- **Runbook:** `RUNBOOK_VECTOR_DB_MCP.md`

---

## ✅ Success Indicators

You'll know it works when:
- ✅ Stats cards show numbers
- ✅ Memories list displays content
- ✅ Filters change results
- ✅ Search returns matches
- ✅ Export downloads file
- ✅ Import uploads successfully

---

## ❓ Troubleshooting

**Problem:** 404 errors  
**Fix:** Restart backend server

**Problem:** No memories showing  
**Fix:** Agent has no memories yet - add some via API

**Problem:** Import fails  
**Fix:** Check JSON format - must have `memories` array

---

## 🎉 That's It!

You're ready to manage agent memories like a pro! 🚀

For detailed documentation, see:
- `PHASE_3_COMPLETE_SUMMARY.md` - Full details
- `AGENT_MEMORY_IMPLEMENTATION_REPORT.md` - Technical deep dive
- `RUNBOOK_VECTOR_DB_MCP.md` - Project runbook
