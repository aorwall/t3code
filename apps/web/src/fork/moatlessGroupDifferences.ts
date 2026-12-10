/**
 * Fork-only. A thread group's row traits against Moatless, where every thread shares one
 * environment: the project and the thread's owner take the environment's place on the detail
 * line, before the model. Both always show, so threads that share a project still name it.
 */
import type { GroupDifferences } from "@t3tools/client-runtime/state/thread-groups";
import { resolveSidebarRowLayout } from "@t3tools/client-runtime/thread-row-layout";

import { moatlessApiAvailable } from "./features";

// Every grouped row shows its project and model, whether or not they differ, so a group is
// always two lines. Indexed by pullRequest. One shared object for each, as upstream's table is:
// `groupRowsEqual` compares them by identity.
const MOATLESS_DIFFERENCES: readonly GroupDifferences[] = [false, true].map((pullRequest) => ({
  environment: false,
  model: true,
  pullRequest,
  project: true,
  multiline: true,
  layout: resolveSidebarRowLayout({
    top: ["projectIcon", "title", ...(pullRequest ? ["pullRequest"] : [])],
    // `environment` shows the owner of someone else's thread, and nothing for the viewer's own.
    bottom: ["projectName", "environment:wide", "agents"],
    keep: ["bottom"],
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
}));

/** Upstream's `groupDifferences` result, recast for Moatless; unchanged against a T3 server. */
export function moatlessGroupDifferences(differences: GroupDifferences): GroupDifferences {
  if (!moatlessApiAvailable()) return differences;
  return MOATLESS_DIFFERENCES[differences.pullRequest ? 1 : 0]!;
}
