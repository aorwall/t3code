/** Fork-only. The pushed pressure of the sandbox a thread runs in. */
import { useAtomValue } from "@effect/atom-react";
import type { EnvironmentId, SandboxPressure, ThreadId } from "@t3tools/contracts";
import { useMessages } from "gt-react";

import { environmentHostPressureAtom, environmentPresentations } from "../state/presentation";
import { sandboxOfThread, sandboxPressureNote, severeSandboxKinds } from "./sandboxPressure.logic";

/** The sandbox a thread runs in while it is short; null when it is fine or the socket is down. */
export function useThreadSandboxPressure(
  environmentId: EnvironmentId,
  threadId: ThreadId,
): SandboxPressure | null {
  const sandbox = useAtomValue(environmentHostPressureAtom, (pressures) =>
    sandboxOfThread(pressures.get(environmentId), threadId),
  );
  const connected = useAtomValue(
    environmentPresentations.presentationsAtom,
    (presentations) => presentations.get(environmentId)?.connection.phase === "connected",
  );
  return connected ? sandbox : null;
}

export function useThreadSandboxPressureNote(
  environmentId: EnvironmentId,
  threadId: ThreadId,
): string | null {
  const m = useMessages();
  const sandbox = useThreadSandboxPressure(environmentId, threadId);
  if (sandbox === null) return null;
  return severeSandboxKinds(sandbox)
    .map((kind) => m(sandboxPressureNote(sandbox, kind)))
    .join(" ");
}
