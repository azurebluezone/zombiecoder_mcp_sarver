#!/bin/bash

# Test Agent Memory Management API Endpoints

BACKEND_URL="http://localhost:8000"
AGENT_ID="1"

echo "======================================"
echo "Testing Agent Memory Management APIs"
echo "======================================"
echo ""

# Test 1: Health Check
echo "1. Testing Health Check..."
curl -s "$BACKEND_URL/memory-new/health" | python3 -m json.tool
echo ""
echo "Press enter to continue..."
read

# Test 2: Get Agent Memory Stats
echo "2. Testing Get Agent Memory Stats (Agent ID: $AGENT_ID)..."
curl -s "$BACKEND_URL/memory-new/stats/agent/$AGENT_ID" | python3 -m json.tool
echo ""
echo "Press enter to continue..."
read

# Test 3: Get Filtered Memories
echo "3. Testing Get Filtered Memories..."
curl -s "$BACKEND_URL/memory-new/agent/$AGENT_ID/filtered?limit=10" | python3 -m json.tool
echo ""
echo "Press enter to continue..."
read

# Test 4: Search Memories
echo "4. Testing Search Memories..."
curl -s -X POST "$BACKEND_URL/memory-new/agent/$AGENT_ID/search" \
  -H "Content-Type: application/json" \
  -d '{"query": "test", "useSemantic": true}' | python3 -m json.tool
echo ""
echo "Press enter to continue..."
read

# Test 5: Export Memories
echo "5. Testing Export Memories..."
curl -s "$BACKEND_URL/memory-new/agent/$AGENT_ID/export" | python3 -m json.tool
echo ""
echo "Press enter to continue..."
read

echo "======================================"
echo "All tests completed!"
echo "======================================"
