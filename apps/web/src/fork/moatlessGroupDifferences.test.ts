import type { ExecutionEnvironmentDescriptor } from "@t3tools/contracts";
import type { GroupDifferences } from "@t3tools/client-runtime/state/thread-groups";
import { afterEach, describe, expect, it } from "vite-plus/test";

import { applyPrimaryEnvironmentDescriptor } from "./features";
import { moatlessGroupDifferences } from "./moatlessGroupDifferences";

function useServer(moatlessApi: boolean) {
  applyPrimaryEnvironmentDescriptor({
    environmentId: "env" as ExecutionEnvironmentDescriptor["environmentId"],
    label: "Server",
    platform: { os: "linux", arch: "x64" },
    serverVersion: "1.0.0",
    capabilities: { moatlessApi },
  } as ExecutionEnvironmentDescriptor);
}

function upstream(traits: Partial<GroupDifferences>): GroupDifferences {
  return {
    environment: false,
    model: false,
    pullRequest: false,
    project: false,
    multiline: false,
    layout: { top: [], middle: [], bottom: [], hidden: [], keepLines: [] },
    ...traits,
  };
}

const ids = (tokens: ReadonlyArray<{ readonly id: string }>) => tokens.map((token) => token.id);

afterEach(() => {
  applyPrimaryEnvironmentDescriptor(null);
});

describe("moatlessGroupDifferences", () => {
  it("leaves upstream's result alone against a T3 server", () => {
    useServer(false);
    const differences = upstream({ environment: true, model: true, multiline: true });
    expect(moatlessGroupDifferences(differences)).toBe(differences);
  });

  it("puts the project before the model on the detail line", () => {
    useServer(true);
    const { layout, multiline, environment } = moatlessGroupDifferences(
      upstream({ project: true, model: true }),
    );
    expect(multiline).toBe(true);
    expect(environment).toBe(false);
    expect(ids(layout.top)).toEqual(["projectIcon", "title"]);
    expect(ids(layout.bottom)).toEqual(["projectName", "environment", "agents"]);
  });

  it("keeps one differing trait on the title line", () => {
    useServer(true);
    const { layout, multiline } = moatlessGroupDifferences(upstream({ project: true }));
    expect(multiline).toBe(false);
    expect(ids(layout.top)).toEqual(["projectIcon", "title", "projectName", "environment"]);
    expect(layout.bottom).toEqual([]);
  });

  it("ignores an environment difference, which one deployment never has", () => {
    useServer(true);
    const { layout, multiline } = moatlessGroupDifferences(
      upstream({ environment: true, model: true }),
    );
    expect(multiline).toBe(false);
    expect(ids(layout.top)).toEqual(["title", "environment", "agents"]);
  });

  it("places the owner even when no trait differs", () => {
    useServer(true);
    const { layout } = moatlessGroupDifferences(upstream({}));
    expect(ids(layout.top)).toEqual(["title", "environment"]);
  });

  it("returns one shared object per combination", () => {
    useServer(true);
    expect(moatlessGroupDifferences(upstream({ model: true }))).toBe(
      moatlessGroupDifferences(upstream({ model: true, environment: true })),
    );
  });
});
