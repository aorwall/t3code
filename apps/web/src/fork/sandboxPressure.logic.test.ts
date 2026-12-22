import { hideHostPressure } from "@t3tools/client-runtime/host-pressure-dismissals";
import {
  CALM_HOST_PRESSURE,
  EnvironmentId,
  type SandboxPressure,
  ThreadId,
} from "@t3tools/contracts";
import { describe, expect, it } from "vite-plus/test";

import { sandboxOfThread, shownSandboxes } from "./sandboxPressure.logic";

const moatless = EnvironmentId.make("moatless");

const fullDisk = (sandboxId: string, threads: string[], since = 1_000): SandboxPressure => ({
  sandboxId,
  threadIds: threads.map((id) => ThreadId.make(id)),
  memory: "none",
  disk: "severe",
  diskUsage: { usedBytes: 95, limitBytes: 100 },
  severeSince: { disk: since },
});

const pressures = (...sandboxes: SandboxPressure[]) =>
  new Map([[moatless, { ...CALM_HOST_PRESSURE, sandboxes }]]);

const shownIds = (...args: Parameters<typeof shownSandboxes>) =>
  shownSandboxes(...args).map((entry) => entry.sandbox.sandboxId);

const connected = () => true;

describe("sandbox pressure", () => {
  it("marks every thread in the sandbox and no other", () => {
    const pressure = pressures(fullDisk("s1", ["a", "b"])).get(moatless);
    expect(sandboxOfThread(pressure, ThreadId.make("b"))?.sandboxId).toBe("s1");
    expect(sandboxOfThread(pressure, ThreadId.make("c"))).toBeNull();
    expect(sandboxOfThread(CALM_HOST_PRESSURE, ThreadId.make("a"))).toBeNull();
  });

  it("hides one episode of one sandbox and shows the next", () => {
    const first = shownSandboxes(pressures(fullDisk("s1", ["a"])), connected, [], 5_000);
    expect(first.map((entry) => entry.kinds)).toEqual([["disk"]]);
    const hidden = hideHostPressure(
      [],
      first.map((entry) => entry.target),
      "untilClear",
      5_000,
    );

    const both = pressures(fullDisk("s1", ["a"]), fullDisk("s2", ["b"]));
    expect(shownIds(both, connected, hidden, 6_000)).toEqual(["s2"]);
    const returned = pressures(fullDisk("s1", ["a"], 9_000));
    expect(shownIds(returned, connected, hidden, 10_000)).toEqual(["s1"]);
  });

  it("shows nothing from a dropped connection", () => {
    expect(shownIds(pressures(fullDisk("s1", ["a"])), () => false, [], 5_000)).toEqual([]);
  });
});
