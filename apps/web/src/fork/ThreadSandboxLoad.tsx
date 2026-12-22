/**
 * Fork-only. The thread details machine-load item against Moatless: the memory and disk of the
 * thread's sandbox while either is short. The backend pushes it, so nothing is polled, and it
 * sends no numbers for a calm sandbox, so the item is empty then.
 */
import type { EnvironmentId, SandboxPressure, ThreadId } from "@t3tools/contracts";
import { useGT, useMessages } from "gt-react";

import { ThreadDetailsSection } from "../components/chat/ThreadDetailsSection";
import { UsageRow } from "../components/chat/ThreadDetailsUsage";
import { formatBytes } from "../lib/formatBytes";
import { useThreadSandboxPressure } from "./sandboxPressure";
import { type SandboxPressureKind, sandboxPressureNote } from "./sandboxPressure.logic";

export function ThreadSandboxLoad(props: {
  readonly environmentId: EnvironmentId;
  readonly threadId: ThreadId;
}) {
  const gt = useGT();
  const sandbox = useThreadSandboxPressure(props.environmentId, props.threadId);
  if (sandbox === null) return null;
  return (
    <ThreadDetailsSection
      headingId="thread-details-sandbox-load-heading"
      title={gt`Sandbox load`}
      showHeading={false}
      data-thread-details-compact-rows
    >
      <div className="grid grid-cols-[auto_minmax(1.5rem,1fr)_auto] gap-x-3 text-xs">
        <SandboxUsageRow
          sandbox={sandbox}
          kind="memory"
          label={gt({ context: "machine load row label" })`Memory`}
        />
        <SandboxUsageRow
          sandbox={sandbox}
          kind="disk"
          label={gt({ context: "machine load row label" })`Disk`}
        />
      </div>
    </ThreadDetailsSection>
  );
}

function SandboxUsageRow(props: {
  readonly sandbox: SandboxPressure;
  readonly kind: SandboxPressureKind;
  readonly label: string;
}) {
  const m = useMessages();
  const usage = props.kind === "memory" ? props.sandbox.memoryUsage : props.sandbox.diskUsage;
  if (usage === undefined) return null;
  const note = m(sandboxPressureNote(props.sandbox, props.kind));
  return (
    <UsageRow
      label={props.label}
      fill={Math.min(100, Math.round((usage.usedBytes / Math.max(1, usage.limitBytes)) * 100))}
      tone="error"
      muted
      value={`${formatBytes(usage.usedBytes)} / ${formatBytes(usage.limitBytes)}`}
      description={[note]}
      tooltip={<span className="text-foreground">{note}</span>}
    />
  );
}
