/**
 * Fork-only. A thread group's row traits against Moatless, where every thread shares one
 * environment: the project and the thread's owner take the environment's place on the detail
 * line, before the model.
 */
import type { GroupDifferences } from "@t3tools/client-runtime/state/thread-groups";
import { resolveSidebarRowLayout } from "@t3tools/client-runtime/thread-row-layout";

import { moatlessApiAvailable } from "./features";

// Indexed by project | model << 1 | pullRequest << 2. One shared object for each combination,
// as upstream's table is: `groupRowsEqual` compares them by identity.
const MOATLESS_DIFFERENCES: readonly GroupDifferences[] = Array.from({ length: 8 }, (_, mask) => {
  const [project, model, pullRequest] = [1, 2, 4].map((bit) => (mask & bit) !== 0);
  const multiline = Number(project) + Number(model) + Number(pullRequest) > 1;
  const top = [
    ...(project ? ["projectIcon"] : []),
    "title",
    ...(pullRequest ? ["pullRequest"] : []),
  ];
  // `environment` shows the owner of someone else's thread, and nothing for the viewer's own.
  const detail = [
    ...(project ? ["projectName"] : []),
    "environment:wide",
    ...(model ? ["agents"] : []),
  ];
  return {
    environment: false,
    model: model!,
    pullRequest: pullRequest!,
    project: project!,
    multiline,
    layout: resolveSidebarRowLayout({
      top: multiline ? top : [...top, ...detail],
      bottom: multiline ? detail : [],
      keep: multiline ? ["bottom"] : [],
      hidden: [
        "projectIcon",
        "projectName",
        "environment",
        "branch",
        "terminals",
        "subagents",
        "pullRequest",
        "issues",
        "agents",
        "time",
      ],
    }),
  };
});

/** Upstream's `groupDifferences` result, recast for Moatless; unchanged against a T3 server. */
export function moatlessGroupDifferences(differences: GroupDifferences): GroupDifferences {
  if (!moatlessApiAvailable()) return differences;
  return MOATLESS_DIFFERENCES[
    (differences.project ? 1 : 0) | (differences.model ? 2 : 0) | (differences.pullRequest ? 4 : 0)
  ]!;
}
