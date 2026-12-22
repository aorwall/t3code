import { EnvironmentId, NodeId, ThreadId } from "@t3tools/contracts";
import { describe, expect, it } from "vite-plus/test";

import { nativeChildThreadId } from "./nativeChildWork.logic";

const parentRef = {
  environmentId: EnvironmentId.make("env"),
  threadId: ThreadId.make("task-1"),
};

describe("nativeChildThreadId", () => {
  it("names a Moatless subagent by its parent and its own id", () => {
    const id = "11111111-1111-1111-1111-111111111111:subagent";
    expect(nativeChildThreadId(parentRef, NodeId.make(id))).toBe(`task-1:${id}`);
  });

  it("names no subagent another server issued", () => {
    for (const id of ["node:subagent", "11111111-1111-1111-1111-111111111111", "subagent"]) {
      expect(nativeChildThreadId(parentRef, NodeId.make(id))).toBeNull();
    }
  });
});
