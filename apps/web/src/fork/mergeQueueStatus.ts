/** Fork-only. Says in a thread's pull request badge that the pull request waits in a merge queue. */
import type { PullRequestMergeQueueEntry } from "@t3tools/contracts";
import { msg, mSource, select } from "gt-react";
import type { PrStatusIndicator } from "../components/ThreadStatusIndicators";
import type { MessageResolver } from "../i18n/messages";

export const MERGE_QUEUE_TONE = "text-amber-600 dark:text-amber-400/90";

/** The wording the pull request detail uses, so both read alike and share one translation. */
export function mergeQueueLabel(
  queue: PullRequestMergeQueueEntry,
  resolve: MessageResolver = mSource,
): string {
  return resolve(
    msg`Queued (#${{ position: queue.position }}, ${select({ state: queue.state }, { queued: "waiting", mergeable: "ready to merge", unmergeable: "cannot merge", locked: "locked", other: "awaiting checks" })})`,
  );
}

export function withMergeQueue(
  status: PrStatusIndicator | null,
  queue: PullRequestMergeQueueEntry | undefined,
  resolve: MessageResolver = mSource,
): PrStatusIndicator | null {
  if (status === null || queue === undefined) return status;
  const queued = mergeQueueLabel(queue, resolve);
  return {
    ...status,
    label: `${status.label} · ${queued}`,
    colorClass: MERGE_QUEUE_TONE,
    tooltip: `${queued} · ${status.tooltip}`,
    tooltipLead: `${status.tooltipLead} · ${queued}`,
  };
}
