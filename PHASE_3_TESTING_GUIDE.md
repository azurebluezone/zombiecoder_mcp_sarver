# 🧪 Phase 3 Agent Memory - Testing Guide

**তারিখ:** মার্চ ২৭, ২০২৬  
**অবস্থা:** ✅ Ready for Testing  

---

## 📋 Testing Checklist

### প্রাথমিক প্রস্তুতি (Pre-requisites)

#### 1. ব্যাকএন্ড সার্ভার চলমান কিনা যাচাই করুন
```bash
# চেক করুন
curl http://localhost:8000/health

# যদি না চলে, তাহলে শুরু করুন:
cd /home/sahon/zombie/server
npm start
```

**প্রত্যাশিত আউটপুট:**
```
✅ WebSocket server initialized
✅ MySQL database connected
✅ Memory service initialized successfully
✅ Server running on port 8000
```

#### 2. ফ্রন্টএন্ড সার্ভার চলমান কিনা যাচাই করুন
```bash
# চেক করুন
curl http://localhost:3001/agents

# যদি না চলে, তাহলে শুরু করুন:
cd /home/sahon/zombie
npm run dev
```

**প্রত্যাশিত আউটপুট:**
```
✓ Ready in 3.2s
- Local: http://localhost:3001
```

---

## 🚀 Automated Test Suite (Recommended)

### সম্পূর্ণ অটোমেটেড টেস্টিং:

```bash
# টেস্ট স্যুট চালান
./test-agent-memory-comprehensive.sh
```

**এই টেস্ট স্যুট যা যাচাই করবে:**

1. ✅ Backend health check
2. ✅ Agent memory stats retrieval
3. ✅ Filtered memories with pagination
4. ✅ Search functionality
5. ✅ Export functionality
6. ✅ Import functionality with test data
7. ✅ Data consistency verification
8. ✅ Database integrity check

**টেস্ট পাস করার মানদণ্ড:**
- সব API endpoints সঠিকভাবে কাজ করবে
- SQLite ডাটাবেসে ডাটা সঠিকভাবে সংরক্ষিত হবে
- Import/Export সঠিকভাবে কাজ করবে
- Search রেজাল্ট প্রদর্শিত হবে

---

## 🔍 Manual Testing (Step-by-Step)

### Test 1: Backend API Testing

#### 1.1 Health Check
```bash
curl http://localhost:8000/memory-new/health | python3 -m json.tool
```

**প্রত্যাশিত ফলাফল:**
```json
{
  "status": "healthy",
  "services": {
    "memory": "active",
    "embedding": "active",
    "ollama": "connected"
  }
}
```

#### 1.2 Get Agent Stats
```bash
curl http://localhost:8000/memory-new/stats/agent/1 | python3 -m json.tool
```

**প্রত্যাশিত ফলাফল:**
```json
{
  "success": true,
  "stats": {
    "totalMemories": 4,
    "sessionsCount": 0,
    "dateRange": {
      "earliest": "2026-03-27T...",
      "latest": "2026-03-27T..."
    }
  }
}
```

#### 1.3 Get Filtered Memories
```bash
curl "http://localhost:8000/memory-new/agent/1/filtered?limit=10" | python3 -m json.tool
```

**প্রত্যাশিত ফলাফল:**
```json
{
  "success": true,
  "memories": [...],
  "total": 4,
  "hasMore": false
}
```

#### 1.4 Search Memories
```bash
curl -X POST http://localhost:8000/memory-new/agent/1/search \
  -H "Content-Type: application/json" \
  -d '{"query": "AI assistant", "useSemantic": true}' | python3 -m json.tool
```

**প্রত্যাশিত ফলাফল:**
```json
{
  "success": true,
  "results": [...]
}
```

#### 1.5 Export Memories
```bash
curl http://localhost:8000/memory-new/agent/1/export | python3 -m json.tool
```

**প্রত্যাশিত ফলাফল:**
```json
{
  "success": true,
  "data": {
    "exportedAt": "...",
    "agentId": "1",
    "memories": [...],
    "stats": {...}
  }
}
```

---

### Test 2: Frontend UI Testing

#### 2.1 Agents Page Access
1. ব্রাউজারে যান: `http://localhost:3001/agents`
2. ✓ এজেন্ট লিস্ট দেখা যাবে
3. ✓ প্রতিটি এজেন্ট কার্ডে **"View Memory"** বাটন থাকবে

#### 2.2 Memory Dashboard Access
1. যেকোনো এজেন্টের **"View Memory"** বাটনে ক্লিক করুন
2. ✓ নতুন পেইজ লোড হবে (`/agents/1/memory`)
3. ✓ ৪টি ট্যাব দেখা যাবে: Overview, All Memories, Search, Settings

#### 2.3 Overview Tab Testing
1. Overview ট্যাবে যান
2. ✓ স্ট্যাটস কার্ড দেখা যাবে:
   - Total Memories
   - Sessions
   - Date Range
   - Storage
3. ✓ Recent Memories লিস্ট দেখা যাবে
4. ✓ Quick Actions buttons কাজ করবে

#### 2.4 All Memories Tab Testing
1. All Memories ট্যাবে যান
2. ✓ মেমোরি লিস্ট দেখা যাবে
3. ✓ Filters প্রয়োগ করুন:
   - Session ID: কোনো session ID দিন
   - Start Date: একটি তারিখ দিন
   - End Date: একটি তারিখ দিন
4. ✓ Pagination buttons (Previous/Next) কাজ করবে
5. ✓ Clear Filters button কাজ করবে

#### 2.5 Search Tab Testing
1. Search ট্যাবে যান
2. Search box এ কিছু লিখুন (যেমন: "AI", "code", "assistant")
3. Enter চাপুন অথবা Search button এ ক্লিক করুন
4. ✓ Search results দেখা যাবে
5. ✓ Relevance scores প্রদর্শিত হবে

#### 2.6 Settings Tab Testing

**Export Test:**
1. Settings ট্যাবে যান
2. "Export" button এ ক্লিক করুন
3. ✓ JSON ফাইল ডাউনলোড হবে
4. ফাইলটি ওপেন করে দেখুন:
   - ✓ Proper JSON structure
   - ✓ All memories included
   - ✓ Metadata preserved

**Import Test:**
1. Settings ট্যাবে যান
2. "Import" button এ ক্লিক করুন
3. ✓ Import dialog খুলবে
4. একটি JSON ফাইল সিলেক্ট করুন
5. Merge Strategy সিলেক্ট করুন:
   - Skip Duplicates
   - Merge
   - Replace
6. "Import" button এ ক্লিক করুন
7. ✓ Success message দেখা যাবে
8. ✓ মেমোরি কাউন্ট আপডেট হবে

**Delete All Test:**
⚠️ **সতর্কতা:** এই টেস্ট শুধুমাত্র টেস্ট ডাটার জন্য করবেন!

1. Settings ট্যাবে যান
2. "Delete All" button এ ক্লিক করুন
3. ✓ Confirmation dialog খুলবে
4. "Delete All" confirm করুন
5. ✓ Success message দেখা যাবে
6. ✓ মেমোরি কাউন্ট 0 হয়ে যাবে

---

## 📊 Database Verification

### SQLite Database Check

```bash
cd /home/sahon/zombie/server

# টেবিল লিস্ট দেখুন
sqlite3 data/memory.db ".tables"

# Agent memories গণনা করুন
sqlite3 data/memory.db "SELECT COUNT(*) FROM agent_memories;"

# Agent memories বিস্তারিত দেখুন
sqlite3 data/memory.db "SELECT id, agent_id, content, created_at FROM agent_memories LIMIT 5;"

# Individual memories দেখুন
sqlite3 data/memory.db "SELECT * FROM individual_memories LIMIT 5;"

# Memory index দেখুন
sqlite3 data/memory.db "SELECT * FROM memory_index LIMIT 5;"
```

### MySQL Database Check

```bash
cd /home/sahon/zombie/server

# Provider লিস্ট দেখুন
mysql -u root -p105585 uas_admin -e "SELECT id, name, type, api_endpoint, is_active FROM ai_providers;"

# Vector embeddings দেখুন
mysql -u root -p105585 uas_admin -e "SELECT COUNT(*) FROM vector_embeddings;"
```

---

## 🐛 Troubleshooting

### সমস্যা 1: Backend routes not found (404)

**লক্ষণ:**
```json
{
  "error": "Not Found",
  "message": "Route /memory-new/stats/agent/1 not found"
}
```

**সমাধান:**
1. ব্যাকএন্ড সার্ভার রিস্টার্ট করুন
2. নিশ্চিত হোন যে `server/src/index.ts` এ memory routes register করা আছে
3. Build errors চেক করুন: `npm run build`

### সমস্যা 2: Frontend can't connect

**লক্ষণ:** Network errors in browser console

**সমাধান:**
1. Backend port 8000 এ চলছে কিনা চেক করুন
2. `.env.local` ফাইলে `BACKEND_URL` সঠিক আছে কিনা দেখুন
3. Browser cache clear করুন

### সমস্যা 3: No memories showing

**লক্ষণ:** Dashboard এ "No memories found" দেখাচ্ছে

**সমাধান:**
1. Database এ ডাটা আছে কিনা চেক করুন:
   ```bash
   sqlite3 data/memory.db "SELECT COUNT(*) FROM agent_memories;"
   ```
2. যদি না থাকে, তাহলে Test Import section এর মাধ্যমে টেস্ট ডাটা ইমপোর্ট করুন

### সমস্যা 4: Import fails

**লক্ষণ:** "Invalid file format" error

**সমাধান:**
JSON ফাইলের structure চেক করুন:
```json
{
  "exportedAt": "2026-03-27T00:00:00.000Z",
  "agentId": "1",
  "version": "1.0",
  "memories": [
    {
      "content": "...",
      "sessionId": "...",
      "metadata": {}
    }
  ]
}
```

---

## ✅ Success Criteria

### Backend Tests (সবগুলো পাস হতে হবে):
- [ ] Health endpoint returns healthy status
- [ ] Stats endpoint returns valid statistics
- [ ] Filtered endpoint returns paginated results
- [ ] Search endpoint returns matching memories
- [ ] Export endpoint downloads valid JSON
- [ ] Import endpoint processes test data correctly
- [ ] Delete endpoint removes all memories

### Frontend Tests (সবগুলো পাস হতে হবে):
- [ ] Agents page loads successfully
- [ ] "View Memory" button visible on each agent
- [ ] Memory dashboard loads with 4 tabs
- [ ] Overview tab shows stats and recent memories
- [ ] All Memories tab shows filterable list
- [ ] Search tab performs search and shows results
- [ ] Settings tab allows export/import/delete
- [ ] Notifications appear for all actions

### Database Tests (সবগুলো পাস হতে হবে):
- [ ] SQLite database accessible
- [ ] agent_memories table has data
- [ ] memory_index table synchronized
- [ ] Import increases memory count
- [ ] Export preserves all data
- [ ] Delete removes all records

---

## 📝 Test Results Template

```
Test Date: _______________
Tester: _______________

Backend Tests:
✓ Health Check: ___
✓ Stats API: ___
✓ Filtered API: ___
✓ Search API: ___
✓ Export API: ___
✓ Import API: ___
✓ Delete API: ___

Frontend Tests:
✓ Agents Page: ___
✓ Memory Dashboard: ___
✓ Overview Tab: ___
✓ All Memories Tab: ___
✓ Search Tab: ___
✓ Settings Tab: ___
✓ Export Function: ___
✓ Import Function: ___

Database Tests:
✓ SQLite Access: ___
✓ Data Integrity: ___
✓ Import/Export: ___

Overall Status: PASS / FAIL

Notes:
_________________________________
_________________________________
```

---

## 🎯 Next Steps After Testing

### If All Tests Pass ✅
1. Update RUNBOOK_VECTOR_DB_MCP.md with test results
2. Document any issues found and resolved
3. Proceed to Phase 4 planning
4. Consider production deployment

### If Tests Fail ❌
1. Document failed tests with error messages
2. Check backend logs: `tail -f logs/combined.log`
3. Verify database state
4. Fix issues and re-test
5. Don't proceed until all tests pass

---

## 📞 Support

If you encounter issues:

1. **Check Logs:**
   ```bash
   # Backend logs
   tail -f /home/sahon/zombie/server/logs/combined.log
   
   # Frontend logs (in separate terminal)
   npm run dev 2>&1 | tee frontend.log
   ```

2. **Verify Services:**
   ```bash
   # Check if ports are in use
   lsof -ti:8000
   lsof -ti:3001
   
   # Restart services if needed
   ```

3. **Database Debug:**
   ```bash
   # SQLite debug
   sqlite3 data/memory.db
   
   # MySQL debug
   mysql -u root -p105585 uas_admin
   ```

---

**Happy Testing!** 🚀

Remember: Thorough testing now prevents production issues later.
