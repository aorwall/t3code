/** Fork-only. Names the subagent whose history `NativeChildWork` reads. */
import { type NodeId, type ScopedThreadRef, ThreadId } from "@t3tools/contracts";

/** The subagent ids Moatless issues: the spawning call's activity id, then `:subagent`. */
const MOATLESS_SUBAGENT_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}:subagent$/;

/**
 * The `threadId` that `orchestration.getNativeChildWork` takes for a provider-native subagent
 * here, or null for a subagent of another server: Moatless gives a native subagent no thread, so
 * its parent and its own id name it together.
 */
export function nativeChildThreadId(
  parentRef: ScopedThreadRef,
  subagentId: NodeId,
): ThreadId | null {
  return MOATLESS_SUBAGENT_ID.test(subagentId)
    ? ThreadId.make(`${parentRef.threadId}:${subagentId}`)
    : null;
}
