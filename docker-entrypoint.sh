#!/bin/sh
set -e

# Start backend in background
cd /app/backend
node dist/index.js &
BACKEND_PID=$!

# Start frontend in foreground
cd /app/frontend
export PORT=3000
export HOSTNAME=0.0.0.0
node server.js &
FRONTEND_PID=$!

# Wait for either process to exit; propagate its exit code
wait -n "$BACKEND_PID" "$FRONTEND_PID"
EXIT_CODE=$?
kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
exit "$EXIT_CODE"
