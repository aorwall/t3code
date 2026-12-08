/**
 * Fork-only. Groups a thread's linked pull request lines by the repository each one lives in,
 * for a Moatless task that places several repositories.
 */
import type { PullRequestListLine } from "@t3tools/client-runtime/thread-pull-requests";

export interface ThreadPullRequestGroup {
  /** The `host/owner/repo` the lines share, case-folded. */
  readonly key: string;
  /** The `owner/repo` as the first line spells it. */
  readonly repository: string;
  readonly lines: ReadonlyArray<PullRequestListLine>;
}

/**
 * Groups in the order their first line appears, and keeps each group's lines in their given order,
 * so a chain's layers stay together under its base.
 */
export function groupPullRequestLinesByRepository(
  lines: ReadonlyArray<PullRequestListLine>,
): ReadonlyArray<ThreadPullRequestGroup> {
  const groups = new Map<string, { repository: string; lines: PullRequestListLine[] }>();
  for (const line of lines) {
    const key = `${line.link.host}/${line.link.repository}`.toLowerCase();
    const group = groups.get(key);
    if (group === undefined) {
      groups.set(key, { repository: line.link.repository, lines: [line] });
    } else {
      group.lines.push(line);
    }
  }
  return [...groups].map(([key, group]) => ({ key, ...group }));
}
