#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP_DIR="${ROOT_DIR}/.tmp"

VECTOR_PID_FILE="$TMP_DIR/vector-db.pid"
GATEWAY_PID_FILE="$TMP_DIR/gateway.pid"
ADMIN_PID_FILE="$TMP_DIR/admin-api.pid"

stop_pid() {
  local name="$1"
  local pid_file="$2"

  if [[ -f "$pid_file" ]]; then
    local pid
    pid="$(cat "$pid_file")"
    if kill -0 "$pid" >/dev/null 2>&1; then
      echo "[STOP] $name pid=$pid"
      kill "$pid" || true
      sleep 0.3
      kill -0 "$pid" >/dev/null 2>&1 && kill -9 "$pid" || true
    else
      echo "[SKIP] $name not running"
    fi
    rm -f "$pid_file"
  else
    echo "[SKIP] $name pid file missing"
  fi
}

stop_pid "admin-api" "$ADMIN_PID_FILE"
stop_pid "gateway" "$GATEWAY_PID_FILE"
stop_pid "vector-db" "$VECTOR_PID_FILE"
