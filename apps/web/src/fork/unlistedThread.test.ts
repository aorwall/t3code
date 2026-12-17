import { ThreadSyncError } from "@t3tools/client-runtime/state/threads";
import { describe, expect, it } from "vite-plus/test";

import { threadAwaitsFirstAnswer } from "./unlistedThread";

describe("threadAwaitsFirstAnswer", () => {
  it("waits while the subscription has neither data nor an answer", () => {
    expect(threadAwaitsFirstAnswer("empty", null)).toBe(true);
    // `markSynchronizing` runs before the subscription sends anything, so this
    // is the state a cold deep link spends its whole first round trip in.
    expect(threadAwaitsFirstAnswer("synchronizing", null)).toBe(true);
  });

  it("stops waiting once the environment has answered", () => {
    expect(threadAwaitsFirstAnswer("empty", new ThreadSyncError({}))).toBe(false);
    expect(
      threadAwaitsFirstAnswer(
        "synchronizing",
        new ThreadSyncError({ detail: "Thread not found." }),
      ),
    ).toBe(false);
    expect(threadAwaitsFirstAnswer("deleted", null)).toBe(false);
    expect(threadAwaitsFirstAnswer("cached", null)).toBe(false);
    expect(threadAwaitsFirstAnswer("live", null)).toBe(false);
  });
});
