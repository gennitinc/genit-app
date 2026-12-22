import type { AgentToolCall } from "./agents-api";
import type { AgentRunView } from "@/hooks/use-agent-runs";

export function mergeAgentHistory(
  current: AgentRunView[],
  history: AgentRunView[],
  changed: Set<string>
) {
  const byId = new Map(history.map((run) => [run.runId, run]));
  for (const local of current) {
    const saved = byId.get(local.runId);
    if (changed.has(local.runId) && !saved) {
      byId.set(local.runId, local);
    } else if (changed.has(local.runId) && saved) {
      byId.set(local.runId, {
        ...local,
        prompt: local.prompt || saved?.prompt || "",
        ...(local.attachedFiles || !saved.attachedFiles
          ? {}
          : { attachedFiles: saved.attachedFiles }),
      });
    } else if (saved?.status === "running" && local.status === "running") {
      // Partial messages are persisted less often than socket deltas arrive.
      const tools = new Map(saved.toolCalls.map((call) => [call.id, call]));
      for (const call of local.toolCalls) {
        if (!tools.get(call.id)?.result) tools.set(call.id, call);
      }
      byId.set(local.runId, {
        ...saved,
        text: local.text.length > saved.text.length ? local.text : saved.text,
        thinking:
          local.thinking.length > saved.thinking.length
            ? local.thinking
            : saved.thinking,
        thinkingActive: local.thinkingActive,
        toolCalls: [...tools.values()],
      });
    }
  }
  return [...byId.values()].sort((a, b) => a.createdAt - b.createdAt);
}

export function applyToolEvent(calls: AgentToolCall[], event: AgentToolCall) {
  const existing = calls.find((call) => call.id === event.id);
  if (!existing) return [...calls, event];
  return calls.map((call) =>
    call.id === event.id
      ? { ...call, ...event, args: event.result ? call.args : event.args }
      : call
  );
}
