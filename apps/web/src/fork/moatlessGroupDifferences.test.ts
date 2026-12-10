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

  it("always shows the project and model on a second line", () => {
    useServer(true);
    for (const traits of [{}, { project: true }, { model: true }, { environment: true }]) {
      const { layout, multiline, environment, project, model } = moatlessGroupDifferences(
        upstream(traits),
      );
      expect({ multiline, environment, project, model }).toEqual({
        multiline: true,
        environment: false,
        project: true,
        model: true,
      });
      expect(ids(layout.top)).toEqual(["projectIcon", "title"]);
      expect(ids(layout.bottom)).toEqual(["projectName", "environment", "agents"]);
    }
  });

  it("adds a differing pull request to the title line", () => {
    useServer(true);
    const { layout } = moatlessGroupDifferences(upstream({ pullRequest: true }));
    expect(ids(layout.top)).toEqual(["projectIcon", "title", "pullRequest"]);
    expect(ids(layout.bottom)).toEqual(["projectName", "environment", "agents"]);
  });

  it("returns one shared object per combination", () => {
    useServer(true);
    expect(moatlessGroupDifferences(upstream({ model: true }))).toBe(
      moatlessGroupDifferences(upstream({ project: true, environment: true })),
    );
  });
});
