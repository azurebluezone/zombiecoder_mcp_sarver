# Agent Memory Management Implementation Plan

## 📋 Current State Analysis

### ✅ What Already Exists:
1. **Memory Service** (`server/src/services/memory.ts`)
   - SQLite-based storage with `agent_memories` and `individual_memories` tables
   - Full CRUD operations (add, get, update, delete)
   - Embedding integration for semantic search
   - Session chat history support

2. **Memory Routes** (`server/src/routes/memory-new.ts`)
   - REST API endpoints for agent/individual memories
   - Proper error handling and logging
   - Initialized in main server

3. **Memory UI** (`app/memory/page.tsx`)
   - Conversation viewer
   - RAG Dashboard
   - Export/clear functionality

4. **Vector Database** (Phase 1 & 2 Complete)
   - MySQL vector_embeddings table
   - all-MiniLM-L6-v2 embedding model
   - Semantic search with relevance scoring

### ⚠️ What's Missing (Our Focus):
1. **Agent-Specific Memory Dashboard** - View/manage memories per agent
2. **Memory Timeline Visualization** - See memory evolution over time
3. **Advanced Search/Filtering** - Filter by agent, session, date range, type
4. **Memory Statistics** - Per-agent metrics and analytics
5. **Import/Export** - Backup/restore agent memories
6. **Integration with Vector DB** - Link agent memories to vector embeddings

---

## 🎯 Implementation Strategy

### Phase 3A: Backend Enhancements (2-3 hours)

#### Step 1: Enhanced Memory Service Methods
**File:** `server/src/services/memory.ts`

Add these methods:
```typescript
// Get memory stats per agent
async getAgentMemoryStats(agentId: string): Promise<{
  totalMemories: number;
  sessionsCount: number;
  avgImportance: number;
  dateRange: { earliest: string; latest: string };
}>

// Get memories with pagination and filtering
async getAgentMemoriesFiltered(filters: {
  agentId: string;
  sessionId?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}): Promise<{ memories: any[]; total: number; hasMore: boolean; }>

// Search within agent's memories (keyword + semantic)
async searchAgentMemories(
  agentId: string, 
  query: string, 
  useSemantic: boolean = true
): Promise<any[]>

// Export agent memories to JSON
async exportAgentMemories(agentId: string): Promise<any>;

// Import memories from JSON export
async importAgentMemories(
  agentId: string, 
  memories: any[], 
  mergeStrategy: 'skip' | 'merge' | 'replace'
): Promise<{ imported: number; skipped: number; errors: number; }>;

// Delete all memories for an agent
async deleteAllAgentMemories(agentId: string): Promise<number>;
```

#### Step 2: New Memory API Endpoints
**File:** `server/src/routes/memory-new.ts`

Add these endpoints:
```typescript
// GET /memory/stats/agent/:agentId - Get agent memory statistics
router.get('/stats/agent/:agentId', async (req, res) => {
  const stats = await memoryService.getAgentMemoryStats(req.params.agentId);
  return res.json({ success: true, stats });
});

// GET /memory/agent/:agentId/filtered - Get filtered memories
router.get('/agent/:agentId/filtered', async (req, res) => {
  const filters = req.query as any;
  const result = await memoryService.getAgentMemoriesFiltered({
    agentId: req.params.agentId,
    ...filters
  });
  return res.json({ success: true, ...result });
});

// POST /memory/agent/:agentId/search - Search agent memories
router.post('/agent/:agentId/search', async (req, res) => {
  const { query, useSemantic = true } = req.body;
  const results = await memoryService.searchAgentMemories(
    req.params.agentId, 
    query, 
    useSemantic
  );
  return res.json({ success: true, results });
});

// GET /memory/agent/:agentId/export - Export agent memories
router.get('/agent/:agentId/export', async (req, res) => {
  const data = await memoryService.exportAgentMemories(req.params.agentId);
  return res.json({ success: true, data });
});

// POST /memory/agent/:agentId/import - Import agent memories
router.post('/agent/:agentId/import', async (req, res) => {
  const { memories, mergeStrategy = 'skip' } = req.body;
  const result = await memoryService.importAgentMemories(
    req.params.agentId, 
    memories, 
    mergeStrategy
  );
  return res.json({ success: true, ...result });
});

// DELETE /memory/agent/:agentId/all - Delete all agent memories
router.delete('/agent/:agentId/all', async (req, res) => {
  const count = await memoryService.deleteAllAgentMemories(req.params.agentId);
  return res.json({ success: true, deletedCount: count });
});
```

---

### Phase 3B: Frontend UI Components (3-4 hours)

#### Step 3: Create Agent Memory Dashboard Page
**File:** `app/agents/[agentId]/memory/page.tsx` (NEW)

Create a dedicated memory management page for each agent:
```typescript
"use client"

interface AgentMemoryDashboardProps {
  params: { agentId: string }
}

export default function AgentMemoryPage({ params }: AgentMemoryDashboardProps) {
  const [memories, setMemories] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [filters, setFilters] = useState({
    sessionId: "",
    startDate: "",
    endDate: "",
    limit: 50
  })
  
  // Tabs: Overview | All Memories | Search | Timeline | Settings
  const [activeTab, setActiveTab] = useState("overview")
  
  return (
    <div className="p-8">
      {/* Header with agent info */}
      {/* Stats cards */}
      {/* Tab navigation */}
      {/* Tab content panels */}
    </div>
  )
}
```

#### Step 4: UI Components to Build

**Component 1: Memory Stats Cards**
- Total memories count
- Sessions count
- Date range
- Average importance score
- Storage size

**Component 2: Memory List with Filters**
- Filter by session ID
- Date range picker
- Pagination controls
- Sort options (date, importance)
- Bulk actions (delete selected)

**Component 3: Search Interface**
- Text search input
- Toggle keyword vs semantic search
- Highlight matching terms
- Show relevance scores

**Component 4: Timeline Visualization**
- Horizontal timeline showing memory distribution
- Click to jump to specific date
- Density heatmap

**Component 5: Import/Export Dialog**
- Export to JSON button
- Import file upload
- Merge strategy selector (skip/merge/replace)
- Preview before import

---

### Phase 3C: Integration & Testing (1-2 hours)

#### Step 5: Link Agents Page to Memory Dashboard

**File:** `app/agents/page.tsx`

Add "View Memory" button to each agent card:
```typescript
<Link href={`/agents/${agent.id}/memory`}>
  <Button variant="outline" size="sm">
    <Database className="h-4 w-4 mr-2" />
    View Memory
  </Button>
</Link>
```

#### Step 6: Navigation & Routing

**File:** `app/agents/[agentId]/memory/page.tsx`
**File:** `app/api/proxy/memory/agents/[agentId]/route.ts` (Next.js API proxy)

Create proper routing and API proxies for seamless integration.

---

## 📊 Database Schema Considerations

### Current Schema (SQLite):
```sql
CREATE TABLE agent_memories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_id TEXT NOT NULL,
  session_id TEXT,
  content TEXT NOT NULL,
  embedding BLOB,
  metadata TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### Optional Enhancement - MySQL Integration:
If you want to unify with your Vector DB (MySQL):

```sql
-- Add agent_memory table to MySQL
CREATE TABLE agent_memory_mysql (
  id INT AUTO_INCREMENT PRIMARY KEY,
  agent_id VARCHAR(255) NOT NULL,
  vector_id INT,  -- Link to vector_embeddings
  session_id VARCHAR(255),
  content TEXT NOT NULL,
  metadata JSON,
  importance_score DECIMAL(3,2) DEFAULT 1.0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (vector_id) REFERENCES vector_embeddings(id),
  INDEX idx_agent (agent_id),
  INDEX idx_session (session_id),
  FULLTEXT INDEX ft_content (content)
);
```

**Decision Point:** Keep SQLite (simpler) or migrate to MySQL (unified)? 
- **Recommendation:** Keep SQLite for now, add migration later if needed

---

## 🧪 Testing Checklist

### Backend Tests:
- [ ] Get agent memories with various filters
- [ ] Search with keyword and semantic modes
- [ ] Export/import round-trip
- [ ] Delete all memories
- [ ] Statistics calculation accuracy

### Frontend Tests:
- [ ] Load agent memory dashboard
- [ ] Switch between tabs
- [ ] Apply filters and see results update
- [ ] Perform search (both modes)
- [ ] Export memories to file
- [ ] Import memories from file
- [ ] Delete individual and bulk memories

### Integration Tests:
- [ ] Navigate from agents page to memory dashboard
- [ ] Verify real-time updates
- [ ] Check error handling for network failures

---

## 📁 Files to Create/Modify

### New Files:
1. `app/agents/[agentId]/memory/page.tsx` - Main memory dashboard
2. `app/api/proxy/memory/agents/[agentId]/route.ts` - Next.js API proxy
3. `components/agent-memory-stats.tsx` - Stats display component
4. `components/memory-timeline.tsx` - Timeline visualization
5. `components/memory-search.tsx` - Search interface
6. `components/memory-import-export.tsx` - Import/export dialog

### Modified Files:
1. `server/src/services/memory.ts` - Add new methods
2. `server/src/routes/memory-new.ts` - Add new endpoints
3. `app/agents/page.tsx` - Add "View Memory" button
4. `RUNBOOK_VECTOR_DB_MCP.md` - Update with Phase 3 completion

---

## 🎯 Success Criteria

### Functional Requirements:
✅ View all memories for a specific agent  
✅ Filter memories by session, date, type  
✅ Search memories (keyword + semantic)  
✅ Export agent memories to JSON  
✅ Import memories from JSON  
✅ View memory statistics and timeline  
✅ Delete individual or all memories  

### Non-Functional Requirements:
✅ Response time < 200ms for all operations  
✅ Handle 1000+ memories per agent efficiently  
✅ No memory leaks in UI  
✅ Proper error handling and user feedback  
✅ Responsive design (mobile-friendly)  

---

## 🚀 Implementation Order

1. **Start:** Backend service methods (Step 1)
2. **Then:** API endpoints (Step 2)
3. **Then:** Test backend with curl/Postman
4. **Then:** Create main dashboard page (Step 3)
5. **Then:** Build UI components (Step 4)
6. **Then:** Integration with agents page (Step 5)
7. **Finally:** Testing and polish (Step 6)

**Estimated Total Time:** 6-9 hours

---

## 💡 Future Enhancements (Post-Phase 3)

1. **Memory Sharing** - Share memories between agents
2. **Memory Versioning** - Track changes over time
3. **Automated Memory Cleanup** - TTL-based expiration
4. **Memory Analytics** - Usage patterns, hot spots
5. **Cross-Agent Search** - Search across all agents simultaneously
6. **Memory Templates** - Pre-defined memory structures

---

## 🔗 Related Documentation

- Runbook: `RUNBOOK_VECTOR_DB_MCP.md` (update after completion)
- Memory Service: `server/src/services/memory.ts`
- Memory Routes: `server/src/routes/memory-new.ts`
- Existing Memory UI: `app/memory/page.tsx`

---

**Ready to start implementation?** Let me know if you want to proceed with this plan or if you'd like to adjust anything!