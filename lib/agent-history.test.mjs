import assert from "node:assert/strict";
import test from "node:test";
import { applyToolEvent, mergeAgentHistory } from "./agent-history.ts";

const run = {
  runId: "r", prompt: "research", status: "running", text: "", thinking: "",
  createdAt: 1, toolCalls: [],
};
const result = {
  id: "t", name: "browser_open", args: {}, result: { ok: true }, render: "browser_session",
};

test("a result received before its call keeps the preview and arguments", () => {
  const calls = applyToolEvent([], result);
  const start = { id: "t", name: "browser_open", args: { url: "https://example.org" } };
  assert.deepEqual(applyToolEvent(calls, start), [{ ...result, args: start.args }]);
  assert.deepEqual(applyToolEvent([start], result), [{ ...result, args: start.args }]);
});

test("delayed history cannot drop a new run or undo a pause", () => {
  const paused = { ...run, status: "awaiting_input" };
  for (const history of [[], [run]]) {
    assert.deepEqual(mergeAgentHistory([paused], history, new Set(["r"])), [paused]);
  }
});

test("a partial save preserves live deltas until the final response", () => {
  const live = { ...run, text: "in progress", thinkingActive: true, toolCalls: [result] };
  assert.deepEqual(mergeAgentHistory([live], [run], new Set()), [live]);
  const final = { ...run, status: "completed", text: "done" };
  assert.deepEqual(mergeAgentHistory([live], [final], new Set()), [final]);
});
