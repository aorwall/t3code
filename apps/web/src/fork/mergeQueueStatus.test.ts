import { describe, expect, it } from "@effect/vitest";
import { prStatusIndicator } from "../components/ThreadStatusIndicators";
import { MERGE_QUEUE_TONE, withMergeQueue } from "./mergeQueueStatus";

const open = prStatusIndicator(
  {
    number: 42,
    title: "Queue me",
    url: "https://github.com/acme/app/pull/42",
    baseRef: "main",
    headRef: "feature",
    state: "open",
  },
  null,
);

describe("withMergeQueue", () => {
  it("names the queue position and state in what a badge says", () => {
    const queued = withMergeQueue(open, { state: "awaiting-checks", position: 3 });
    expect(queued?.label).toBe("PR open · Queued (#3, awaiting checks)");
    expect(queued?.tooltipLead).toBe("PR #42 - Open · Queued (#3, awaiting checks)");
    expect(queued?.tooltip).toContain("Queued (#3, awaiting checks)");
    expect(queued?.colorClass).toBe(MERGE_QUEUE_TONE);
  });

  it("leaves a pull request outside a queue as it was", () => {
    expect(withMergeQueue(open, undefined)).toBe(open);
    expect(withMergeQueue(null, { state: "queued", position: 1 })).toBeNull();
  });
});
