#!/usr/bin/env bash
# Integration tests for obsidian-local-rest-api-cli
# Requires Obsidian to be running with the plugin loaded.
#
# Usage: ./test.sh

set -euo pipefail

API_KEY=$(cat ~/.claude-templates/obsidian-vault-api/obsidian-vault-api.key)
BASE="https://127.0.0.1:27124"
CURL=(curl -sk -H "Authorization: Bearer $API_KEY")

PASS=0
FAIL=0
ERRORS=""

pass() { ((PASS++)); printf "  \033[32m✓\033[0m %s\n" "$1"; }
fail() { ((FAIL++)); ERRORS+="  FAIL: $1 — $2"$'\n'; printf "  \033[31m✗\033[0m %s — %s\n" "$1" "$2"; }

assert_status() {
    local label="$1" expected="$2" actual="$3"
    if [[ "$actual" == "$expected" ]]; then
        pass "$label (HTTP $expected)"
    else
        fail "$label" "expected HTTP $expected, got $actual"
    fi
}

assert_json() {
    local label="$1" jq_expr="$2" expected="$3" body="$4"
    local actual
    actual=$(echo "$body" | jq -r "$jq_expr" 2>/dev/null || echo "JQ_ERROR")
    if [[ "$actual" == "$expected" ]]; then
        pass "$label"
    else
        fail "$label" "expected '$expected', got '$actual'"
    fi
}

# ── Setup: create a temp test file ────────────────────────────────────

TEST_PATH="__test_tasks_$(date +%s).md"
TEST_CONTENT="# Test Tasks

- [ ] Buy milk
- [x] Walk dog
- [ ] Write tests
	- [ ] Subtask one
"

echo "Creating test file: $TEST_PATH"
STATUS=$(curl -sk -o /dev/null -w '%{http_code}' \
    -X PUT "$BASE/vault/$TEST_PATH" \
    -H "Authorization: Bearer $API_KEY" \
    -H "Content-Type: text/markdown" \
    -d "$TEST_CONTENT")

if [[ "$STATUS" != "204" && "$STATUS" != "200" ]]; then
    echo "FATAL: Could not create test file (HTTP $STATUS). Is Obsidian running?"
    exit 1
fi
echo ""

cleanup() {
    echo ""
    echo "Cleaning up test file..."
    curl -sk -o /dev/null -X DELETE "$BASE/vault/$TEST_PATH" \
        -H "Authorization: Bearer $API_KEY" || true
}
trap cleanup EXIT

# ── Tests ─────────────────────────────────────────────────────────────

echo "── GET /cli/tasks?path=... (single file) ──"

RESP=$("${CURL[@]}" "$BASE/cli/tasks?path=$TEST_PATH")
STATUS=$("${CURL[@]}" -o /dev/null -w '%{http_code}' "$BASE/cli/tasks?path=$TEST_PATH")
assert_status "tasks list by path" "200" "$STATUS"
assert_json "returns success" ".success" "true" "$RESP"
assert_json "total is 4" ".data.total" "4" "$RESP"
assert_json "path matches" ".data.path" "$TEST_PATH" "$RESP"
assert_json "first task content" ".data.tasks[0].content" "Buy milk" "$RESP"
assert_json "first task not completed" ".data.tasks[0].completed" "false" "$RESP"
assert_json "second task completed" ".data.tasks[1].completed" "true" "$RESP"
assert_json "subtask indent" ".data.tasks[3].indent" "1" "$RESP"

echo ""
echo "── GET /cli/tasks?path=... (nonexistent file) ──"

STATUS=$("${CURL[@]}" -o /dev/null -w '%{http_code}' "$BASE/cli/tasks?path=nonexistent_file_xyz.md")
assert_status "tasks list nonexistent file" "404" "$STATUS"

echo ""
echo "── GET /cli/tasks (vault-wide, no path) ──"

RESP=$("${CURL[@]}" "$BASE/cli/tasks")
STATUS=$("${CURL[@]}" -o /dev/null -w '%{http_code}' "$BASE/cli/tasks")
assert_status "tasks list vault-wide" "200" "$STATUS"
assert_json "returns success" ".success" "true" "$RESP"
# Should have at least our 4 test tasks
TOTAL=$(echo "$RESP" | jq '.data.total')
if [[ "$TOTAL" -ge 4 ]]; then
    pass "vault-wide total >= 4 (got $TOTAL)"
else
    fail "vault-wide total >= 4" "got $TOTAL"
fi

echo ""
echo "── POST /cli/task (toggle done) ──"

RESP=$("${CURL[@]}" -X POST "$BASE/cli/task" \
    -H "Content-Type: application/json" \
    -d "{\"path\":\"$TEST_PATH\",\"line\":3,\"done\":true}")
STATUS=$("${CURL[@]}" -o /dev/null -w '%{http_code}' -X POST "$BASE/cli/task" \
    -H "Content-Type: application/json" \
    -d "{\"path\":\"$TEST_PATH\",\"line\":3}")
assert_status "toggle task" "200" "$STATUS"
assert_json "toggle returns success" ".success" "true" "$RESP"
assert_json "toggle marks completed" ".data.completed" "true" "$RESP"
assert_json "toggle returns content" ".data.content" "Buy milk" "$RESP"

# Verify it actually changed
RESP=$("${CURL[@]}" "$BASE/cli/tasks?path=$TEST_PATH")
assert_json "task 1 now completed" ".data.tasks[0].completed" "true" "$RESP"

echo ""
echo "── POST /cli/task (toggle undone) ──"

RESP=$("${CURL[@]}" -X POST "$BASE/cli/task" \
    -H "Content-Type: application/json" \
    -d "{\"path\":\"$TEST_PATH\",\"line\":3,\"done\":false}")
assert_json "untoggle returns success" ".success" "true" "$RESP"
assert_json "untoggle marks not completed" ".data.completed" "false" "$RESP"

echo ""
echo "── POST /cli/task (update content) ──"

RESP=$("${CURL[@]}" -X POST "$BASE/cli/task" \
    -H "Content-Type: application/json" \
    -d "{\"path\":\"$TEST_PATH\",\"line\":3,\"content\":\"Buy oat milk\"}")
assert_json "update content returns success" ".success" "true" "$RESP"
assert_json "update content value" ".data.content" "Buy oat milk" "$RESP"

# Verify
RESP=$("${CURL[@]}" "$BASE/cli/tasks?path=$TEST_PATH")
assert_json "content actually updated" ".data.tasks[0].content" "Buy oat milk" "$RESP"

echo ""
echo "── POST /cli/task (missing path) ──"

STATUS=$("${CURL[@]}" -o /dev/null -w '%{http_code}' -X POST "$BASE/cli/task" \
    -H "Content-Type: application/json" \
    -d '{"line":1}')
assert_status "task missing path" "400" "$STATUS"

echo ""
echo "── POST /cli/task (nonexistent file) ──"

STATUS=$("${CURL[@]}" -o /dev/null -w '%{http_code}' -X POST "$BASE/cli/task" \
    -H "Content-Type: application/json" \
    -d '{"path":"nonexistent_xyz.md","line":1}')
assert_status "task nonexistent file" "404" "$STATUS"

echo ""
echo "── POST /cli/task (invalid line) ──"

STATUS=$("${CURL[@]}" -o /dev/null -w '%{http_code}' -X POST "$BASE/cli/task" \
    -H "Content-Type: application/json" \
    -d "{\"path\":\"$TEST_PATH\",\"line\":999}")
assert_status "task invalid line" "400" "$STATUS"

echo ""
echo "── POST /cli/task (line is not a task) ──"

STATUS=$("${CURL[@]}" -o /dev/null -w '%{http_code}' -X POST "$BASE/cli/task" \
    -H "Content-Type: application/json" \
    -d "{\"path\":\"$TEST_PATH\",\"line\":1}")
assert_status "task non-task line" "400" "$STATUS"

echo ""
echo "── POST /cli/task (read-only, no line) ──"

RESP=$("${CURL[@]}" -X POST "$BASE/cli/task" \
    -H "Content-Type: application/json" \
    -d "{\"path\":\"$TEST_PATH\"}")
STATUS=$("${CURL[@]}" -o /dev/null -w '%{http_code}' -X POST "$BASE/cli/task" \
    -H "Content-Type: application/json" \
    -d "{\"path\":\"$TEST_PATH\"}")
assert_status "task read-only mode" "200" "$STATUS"
assert_json "read-only returns tasks" ".data.total" "4" "$RESP"

echo ""
echo "── Daily tasks endpoints (existing) ──"

STATUS=$("${CURL[@]}" -o /dev/null -w '%{http_code}' "$BASE/cli/daily/tasks")
assert_status "daily tasks list" "200" "$STATUS"

# ── Summary ───────────────────────────────────────────────────────────

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
printf "Results: \033[32m%d passed\033[0m" "$PASS"
if [[ "$FAIL" -gt 0 ]]; then
    printf ", \033[31m%d failed\033[0m" "$FAIL"
fi
echo ""

if [[ "$FAIL" -gt 0 ]]; then
    echo ""
    echo "Failures:"
    echo "$ERRORS"
    exit 1
fi
