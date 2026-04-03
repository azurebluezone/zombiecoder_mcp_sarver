#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP_DIR="${ROOT_DIR}/.tmp"
mkdir -p "$TMP_DIR"

VECTOR_PID_FILE="$TMP_DIR/vector-db.pid"
GATEWAY_PID_FILE="$TMP_DIR/gateway.pid"
ADMIN_PID_FILE="$TMP_DIR/admin-api.pid"

VECTOR_LOG="$TMP_DIR/vector-db.log"
GATEWAY_LOG="$TMP_DIR/gateway.log"
ADMIN_LOG="$TMP_DIR/admin-api.log"

ADMIN_PORT="${ADMIN_PORT:-5050}"
ADMIN_HOST="${ADMIN_HOST:-127.0.0.1}"
GATEWAY_PORT="${PORT:-5000}"
GATEWAY_HOST="${HOST:-127.0.0.1}"
VECTOR_PORT="${VECTOR_DB_PORT:-3031}"

VECTOR_DB_URL="${VECTOR_DB_URL:-http://${GATEWAY_HOST}:${VECTOR_PORT}}"
GATEWAY_URL="${GATEWAY_URL:-http://${GATEWAY_HOST}:${GATEWAY_PORT}}"

# When running gateway from server/, model path must point to repo root models/
LLM_MODEL_PATH_DEFAULT="${LLM_MODEL_PATH:-../models/qwen2.5-1.5b-instruct-q4_k_m.gguf}"

wait_http() {
  local url="$1"
  local name="$2"
  local tries="${3:-50}"
  local delay="${4:-0.2}"

  for ((i=1; i<=tries; i++)); do
    if curl -fsS "$url" >/dev/null 2>&1; then
      echo "[OK] $name: $url"
      return 0
    fi
    sleep "$delay"
  done

  echo "[ERR] $name did not become healthy: $url" >&2
  return 1
}

start_bg() {
  local name="$1"
  local pid_file="$2"
  local log_file="$3"
  shift 3

  if [[ -f "$pid_file" ]] && kill -0 "$(cat "$pid_file")" >/dev/null 2>&1; then
    echo "[SKIP] $name already running (pid=$(cat "$pid_file"))"
    return 0
  fi

  echo "[START] $name"
  ("$@") >>"$log_file" 2>&1 &
  echo $! >"$pid_file"
  echo "[PID] $name pid=$(cat "$pid_file")"
}

stop_pid() {
  local name="$1"
  local pid_file="$2"
  if [[ -f "$pid_file" ]]; then
    local pid
    pid="$(cat "$pid_file")"
    if kill -0 "$pid" >/dev/null 2>&1; then
      echo "[STOP] $name pid=$pid"
      kill "$pid" || true
      # Give it a moment
      sleep 0.3
      kill -0 "$pid" >/dev/null 2>&1 && kill -9 "$pid" || true
    fi
    rm -f "$pid_file"
  fi
}

cleanup() {
  stop_pid "admin-api" "$ADMIN_PID_FILE"
  stop_pid "gateway" "$GATEWAY_PID_FILE"
  stop_pid "vector-db" "$VECTOR_PID_FILE"
}

trap cleanup EXIT INT TERM

# Vector DB
start_bg "vector-db" "$VECTOR_PID_FILE" "$VECTOR_LOG" bash -lc "cd '$ROOT_DIR/services/vector-db' && npm run dev"
wait_http "http://127.0.0.1:${VECTOR_PORT}/health" "vector-db"

# Gateway
start_bg "gateway" "$GATEWAY_PID_FILE" "$GATEWAY_LOG" bash -lc "cd '$ROOT_DIR/server' && PORT='${GATEWAY_PORT}' HOST='${GATEWAY_HOST}' VECTOR_DB_URL='${VECTOR_DB_URL}' LLM_MODEL_PATH='${LLM_MODEL_PATH_DEFAULT}' npm run dev"
wait_http "http://${GATEWAY_HOST}:${GATEWAY_PORT}/health" "gateway"

# Admin API
start_bg "admin-api" "$ADMIN_PID_FILE" "$ADMIN_LOG" bash -lc "cd '$ROOT_DIR/admin/api' && ADMIN_PORT='${ADMIN_PORT}' ADMIN_HOST='${ADMIN_HOST}' VECTOR_DB_URL='${VECTOR_DB_URL}' GATEWAY_URL='${GATEWAY_URL}' npm run dev"
wait_http "http://${ADMIN_HOST}:${ADMIN_PORT}/health" "admin-api"

echo ""
echo "[READY]"
echo "- Vector DB : http://127.0.0.1:${VECTOR_PORT} (log: $VECTOR_LOG)"
echo "- Gateway   : http://${GATEWAY_HOST}:${GATEWAY_PORT} (log: $GATEWAY_LOG)"
echo "- Admin API : http://${ADMIN_HOST}:${ADMIN_PORT} (log: $ADMIN_LOG)"
echo ""
echo "Press Ctrl+C to stop all services."

# Keep process alive
while true; do
  sleep 1
  # If any pid dies, exit and cleanup
  kill -0 "$(cat "$VECTOR_PID_FILE")" >/dev/null 2>&1 || exit 1
  kill -0 "$(cat "$GATEWAY_PID_FILE")" >/dev/null 2>&1 || exit 1
  kill -0 "$(cat "$ADMIN_PID_FILE")" >/dev/null 2>&1 || exit 1
done
