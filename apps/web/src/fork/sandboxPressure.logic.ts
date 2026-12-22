/** Fork-only. Which sandboxes are short of memory or disk, and what each surface says about it. */
import {
  type HostPressureDismissals,
  type ShownHostPressure,
  shownHostPressureKinds,
} from "@t3tools/client-runtime/host-pressure-dismissals";
import {
  CALM_HOST_PRESSURE,
  EnvironmentId,
  type HostPressure,
  type SandboxPressure,
  type ThreadId,
} from "@t3tools/contracts";
import { msg } from "gt-react";

import { formatBytes } from "../lib/formatBytes";

export type SandboxPressureKind = "memory" | "disk";

export function sandboxOfThread(
  pressure: HostPressure | undefined,
  threadId: ThreadId,
): SandboxPressure | null {
  return pressure?.sandboxes?.find((sandbox) => sandbox.threadIds.includes(threadId)) ?? null;
}

/**
 * A sandbox as the machine upstream's dismissals expect, so a hide covers one sandbox's episode.
 * The composed id never names a real environment, so upstream's own hides do not collide.
 */
export function sandboxPressureTarget(
  environmentId: EnvironmentId,
  sandbox: SandboxPressure,
): Omit<ShownHostPressure, "kinds"> {
  return {
    environmentId: EnvironmentId.make(`${environmentId}/${sandbox.sandboxId}`),
    pressure: {
      ...CALM_HOST_PRESSURE,
      memory: sandbox.memory,
      disk: sandbox.disk,
      severeSince: sandbox.severeSince,
    },
  };
}

export function sandboxPressureTitle(kind: SandboxPressureKind) {
  return kind === "memory"
    ? msg("Sandbox is low on memory")
    : msg("Sandbox is almost out of disk space");
}

/** What is happening, with the numbers the backend last sent. */
export function sandboxPressureNote(sandbox: SandboxPressure, kind: SandboxPressureKind) {
  if (kind === "memory" && sandbox.oomKilledAt !== undefined) {
    return msg("This sandbox ran out of memory and a process in it was stopped.");
  }
  const usage = kind === "memory" ? sandbox.memoryUsage : sandbox.diskUsage;
  if (usage === undefined) return sandboxPressureTitle(kind);
  const used = formatBytes(usage.usedBytes);
  const limit = formatBytes(usage.limitBytes);
  return kind === "memory"
    ? msg`This sandbox uses ${{ used }} of its ${{ limit }} memory. Processes are stopped at the limit.`
    : msg`This sandbox uses ${{ used }} of its ${{ limit }} disk. Agents fail once it is full.`;
}

export function severeSandboxKinds(sandbox: SandboxPressure): ReadonlyArray<SandboxPressureKind> {
  return (["memory", "disk"] as const).filter((kind) => sandbox[kind] === "severe");
}

export interface ShownSandbox {
  readonly environmentId: EnvironmentId;
  readonly sandbox: SandboxPressure;
  readonly target: ShownHostPressure;
  readonly kinds: ReadonlyArray<SandboxPressureKind>;
}

/** Every sandbox with a warning not hidden on this device, each once. */
export function shownSandboxes(
  pressures: ReadonlyMap<EnvironmentId, HostPressure>,
  isConnected: (environmentId: EnvironmentId) => boolean,
  dismissals: HostPressureDismissals,
  now: number,
): ReadonlyArray<ShownSandbox> {
  return [...pressures].flatMap(([environmentId, pressure]) => {
    // A disconnected environment's last reading is stale, not a current warning.
    if (!isConnected(environmentId)) return [];
    return (pressure.sandboxes ?? []).flatMap((sandbox): ReadonlyArray<ShownSandbox> => {
      const target = sandboxPressureTarget(environmentId, sandbox);
      const visible = shownHostPressureKinds(dismissals, target, now);
      const kinds = severeSandboxKinds(sandbox).filter((kind) => visible.includes(kind));
      return kinds.length > 0
        ? [{ environmentId, sandbox, target: { ...target, kinds }, kinds }]
        : [];
    });
  });
}
