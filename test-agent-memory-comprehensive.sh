#!/bin/bash

# ============================================
# Agent Memory Management - Comprehensive Test Suite
# ============================================
# This script tests all Phase 3 functionality
# ============================================

BACKEND_URL="http://localhost:8000"
FRONTEND_URL="http://localhost:3001"
AGENT_ID="1"  # Default test agent ID

echo "=============================================="
echo "🧪 Agent Memory Management - Test Suite"
echo "=============================================="
echo ""

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# Function to print test result
print_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ PASS${NC}: $2"
        ((TESTS_PASSED++))
    else
        echo -e "${RED}✗ FAIL${NC}: $2"
        ((TESTS_FAILED++))
    fi
}

# Function to check if backend is running
check_backend() {
    echo "📡 Checking backend server..."
    if curl -s "$BACKEND_URL/health" > /dev/null 2>&1; then
        print_result 0 "Backend server is running on $BACKEND_URL"
    else
        print_result 1 "Backend server is NOT running on $BACKEND_URL"
        echo -e "${YELLOW}⚠️  Please start the backend server first:${NC}"
        echo "   cd /home/sahon/zombie/server"
        echo "   npm start"
        exit 1
    fi
}

# Function to check if frontend is running
check_frontend() {
    echo ""
    echo "🌐 Checking frontend server..."
    if curl -s "$FRONTEND_URL" > /dev/null 2>&1; then
        print_result 0 "Frontend server is running on $FRONTEND_URL"
    else
        print_result 1 "Frontend server is NOT running on $FRONTEND_URL"
        echo -e "${YELLOW}⚠️  Please start the frontend server first:${NC}"
        echo "   cd /home/sahon/zombie"
        echo "   npm run dev"
    fi
}

# Test 1: Health Check
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test 1: Backend Health Check"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
curl -s "$BACKEND_URL/memory-new/health" | python3 -m json.tool > /tmp/health_check.json 2>&1
if [ $? -eq 0 ]; then
    print_result 0 "Memory service health endpoint accessible"
    echo "Response:"
    cat /tmp/health_check.json | head -20
else
    print_result 1 "Memory service health endpoint not accessible"
fi

# Test 2: Get Agent Memory Stats
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test 2: Get Agent Memory Stats (Agent ID: $AGENT_ID)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
STATS_RESPONSE=$(curl -s "$BACKEND_URL/memory-new/stats/agent/$AGENT_ID")
echo "$STATS_RESPONSE" | python3 -m json.tool > /tmp/stats_check.json 2>&1
if [ $? -eq 0 ]; then
    SUCCESS=$(echo "$STATS_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('success', False))" 2>/dev/null)
    if [ "$SUCCESS" = "True" ]; then
        print_result 0 "Successfully retrieved agent memory stats"
        echo "Stats:"
        echo "$STATS_RESPONSE" | python3 -m json.tool
    else
        print_result 1 "API returned success=false"
        echo "$STATS_RESPONSE" | python3 -m json.tool
    fi
else
    print_result 1 "Failed to parse JSON response"
    cat /tmp/stats_check.json
fi

# Test 3: Get Filtered Memories
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test 3: Get Filtered Memories (Limit: 10)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
FILTERED_RESPONSE=$(curl -s "$BACKEND_URL/memory-new/agent/$AGENT_ID/filtered?limit=10")
echo "$FILTERED_RESPONSE" | python3 -m json.tool > /tmp/filtered_check.json 2>&1
if [ $? -eq 0 ]; then
    SUCCESS=$(echo "$FILTERED_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('success', False))" 2>/dev/null)
    if [ "$SUCCESS" = "True" ]; then
        MEMORIES_COUNT=$(echo "$FILTERED_RESPONSE" | python3 -c "import sys, json; print(len(json.load(sys.stdin).get('memories', [])))" 2>/dev/null)
        TOTAL=$(echo "$FILTERED_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('total', 0))" 2>/dev/null)
        print_result 0 "Successfully retrieved filtered memories (Showing: $MEMORIES_COUNT, Total: $TOTAL)"
        echo "Response preview:"
        echo "$FILTERED_RESPONSE" | python3 -m json.tool | head -30
    else
        print_result 1 "API returned success=false"
        echo "$FILTERED_RESPONSE" | python3 -m json.tool
    fi
else
    print_result 1 "Failed to parse JSON response"
    cat /tmp/filtered_check.json
fi

# Test 4: Search Memories
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test 4: Search Memories (Query: 'test')"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
SEARCH_RESPONSE=$(curl -s -X POST "$BACKEND_URL/memory-new/agent/$AGENT_ID/search" \
  -H "Content-Type: application/json" \
  -d '{"query": "test", "useSemantic": true}')
echo "$SEARCH_RESPONSE" | python3 -m json.tool > /tmp/search_check.json 2>&1
if [ $? -eq 0 ]; then
    SUCCESS=$(echo "$SEARCH_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('success', False))" 2>/dev/null)
    if [ "$SUCCESS" = "True" ]; then
        RESULTS_COUNT=$(echo "$SEARCH_RESPONSE" | python3 -c "import sys, json; print(len(json.load(sys.stdin).get('results', [])))" 2>/dev/null)
        print_result 0 "Search executed successfully (Results: $RESULTS_COUNT)"
        if [ "$RESULTS_COUNT" -gt 0 ]; then
            echo "Sample result:"
            echo "$SEARCH_RESPONSE" | python3 -m json.tool | head -20
        else
            echo "No matching memories found (this is OK)"
        fi
    else
        print_result 1 "API returned success=false"
        echo "$SEARCH_RESPONSE" | python3 -m json.tool
    fi
else
    print_result 1 "Failed to parse JSON response"
    cat /tmp/search_check.json
fi

# Test 5: Export Memories
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test 5: Export Agent Memories"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
EXPORT_RESPONSE=$(curl -s "$BACKEND_URL/memory-new/agent/$AGENT_ID/export")
echo "$EXPORT_RESPONSE" | python3 -m json.tool > /tmp/export_check.json 2>&1
if [ $? -eq 0 ]; then
    SUCCESS=$(echo "$EXPORT_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('success', False))" 2>/dev/null)
    if [ "$SUCCESS" = "True" ]; then
        MEMORIES_EXPORTED=$(echo "$EXPORT_RESPONSE" | python3 -c "import sys, json; print(len(json.load(sys.stdin).get('data', {}).get('memories', [])))" 2>/dev/null)
        print_result 0 "Export successful ($MEMORIES_EXPORTED memories)"
        echo "Export preview:"
        echo "$EXPORT_RESPONSE" | python3 -m json.tool | head -25
    else
        print_result 1 "API returned success=false"
        echo "$EXPORT_RESPONSE" | python3 -m json.tool
    fi
else
    print_result 1 "Failed to parse JSON response"
    cat /tmp/export_check.json
fi

# Test 6: Import Test (Create test data)
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test 6: Import Agent Memories (Test Data)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Create test import file
cat > /tmp/test_import.json << 'EOF'
{
  "exportedAt": "2026-03-27T00:00:00.000Z",
  "agentId": "1",
  "version": "1.0",
  "memories": [
    {
      "content": "Test memory 1: Agent Memory Management system testing",
      "sessionId": "test-session-001",
      "metadata": {"source": "automated_test", "priority": "high"}
    },
    {
      "content": "Test memory 2: Provider configuration includes Ollama, LlamaCPP, and Gemini",
      "sessionId": "test-session-002",
      "metadata": {"source": "automated_test", "category": "providers"}
    }
  ]
}
EOF

IMPORT_RESPONSE=$(curl -s -X POST "$BACKEND_URL/memory-new/agent/$AGENT_ID/import" \
  -H "Content-Type: application/json" \
  -d @/tmp/test_import.json)
echo "$IMPORT_RESPONSE" | python3 -m json.tool > /tmp/import_check.json 2>&1
if [ $? -eq 0 ]; then
    SUCCESS=$(echo "$IMPORT_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('success', False))" 2>/dev/null)
    if [ "$SUCCESS" = "True" ]; then
        IMPORTED=$(echo "$IMPORT_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('imported', 0))" 2>/dev/null)
        SKIPPED=$(echo "$IMPORT_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('skipped', 0))" 2>/dev/null)
        ERRORS=$(echo "$IMPORT_RESPONSE" | python3 -c "import sys, json; print(json.load(sys.stdin).get('errors', 999))" 2>/dev/null)
        
        if [ "$ERRORS" -eq 0 ]; then
            print_result 0 "Import successful (Imported: $IMPORTED, Skipped: $SKIPPED, Errors: $ERRORS)"
        else
            print_result 1 "Import completed with errors (Imported: $IMPORTED, Skipped: $SKIPPED, Errors: $ERRORS)"
        fi
        echo "Response:"
        echo "$IMPORT_RESPONSE" | python3 -m json.tool
    else
        print_result 1 "API returned success=false"
        echo "$IMPORT_RESPONSE" | python3 -m json.tool
    fi
else
    print_result 1 "Failed to parse JSON response"
    cat /tmp/import_check.json
fi

# Test 7: Verify Import (Re-fetch stats)
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test 7: Verify Import - Updated Stats"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
UPDATED_STATS=$(curl -s "$BACKEND_URL/memory-new/stats/agent/$AGENT_ID")
if [ $? -eq 0 ]; then
    NEW_TOTAL=$(echo "$UPDATED_STATS" | python3 -c "import sys, json; print(json.load(sys.stdin).get('stats', {}).get('totalMemories', 0))" 2>/dev/null)
    print_result 0 "Updated total memories: $NEW_TOTAL"
    echo "Updated stats:"
    echo "$UPDATED_STATS" | python3 -m json.tool
else
    print_result 1 "Failed to fetch updated stats"
fi

# Test 8: Database Consistency Check
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Test 8: SQLite Database Consistency"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
cd /home/sahon/zombie/server
DB_COUNT=$(sqlite3 data/memory.db "SELECT COUNT(*) FROM agent_memories WHERE agent_id='$AGENT_ID';" 2>&1)
if [ $? -eq 0 ]; then
    API_TOTAL=$(echo "$UPDATED_STATS" | python3 -c "import sys, json; print(json.load(sys.stdin).get('stats', {}).get('totalMemories', -1))" 2>/dev/null)
    if [ "$DB_COUNT" = "$API_TOTAL" ]; then
        print_result 0 "Database consistency verified (DB: $DB_COUNT, API: $API_TOTAL)"
    else
        print_result 1 "Database mismatch (DB: $DB_COUNT, API: $API_TOTAL)"
    fi
else
    print_result 1 "Failed to query SQLite database"
fi

# Summary
echo ""
echo "=============================================="
echo "📊 Test Summary"
echo "=============================================="
echo -e "${GREEN}Tests Passed: $TESTS_PASSED${NC}"
echo -e "${RED}Tests Failed: $TESTS_FAILED${NC}"
echo "Total Tests: $((TESTS_PASSED + TESTS_FAILED))"
echo ""

if [ $TESTS_FAILED -eq 0 ]; then
    echo -e "${GREEN}✅ All tests passed! Phase 3 is working correctly.${NC}"
    exit 0
else
    echo -e "${RED}❌ Some tests failed. Please review the output above.${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Check backend logs: tail -f /home/sahon/zombie/server/logs/combined.log"
    echo "2. Verify database: sqlite3 /home/sahon/zombie/server/data/memory.db '.tables'"
    echo "3. Restart backend if needed"
    exit 1
fi
