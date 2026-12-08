import type { PullRequestListLine } from "@t3tools/client-runtime/thread-pull-requests";
import type { ThreadPullRequestLink } from "@t3tools/contracts";
import { describe, expect, it } from "vite-plus/test";

import { groupPullRequestLinesByRepository } from "./threadPullRequestGroups";

const line = (
  host: string,
  repository: string,
  number: number,
  depth = 0,
): PullRequestListLine => ({
  link: { host, repository, number } as ThreadPullRequestLink,
  depth,
  chainKey: `${host}/${repository}#${number}`,
  stack: null,
});

const numbersOf = (groups: ReturnType<typeof groupPullRequestLinesByRepository>) =>
  groups.map((group) => [group.repository, group.lines.map((entry) => entry.link.number)]);

describe("groupPullRequestLinesByRepository", () => {
  it("orders groups by their first line and keeps each group's lines in order", () => {
    const groups = groupPullRequestLinesByRepository([
      line("github.com", "acme/web", 7),
      line("github.com", "acme/api", 3),
      line("github.com", "acme/web", 8, 1),
      line("github.com", "acme/api", 1),
    ]);

    expect(numbersOf(groups)).toEqual([
      ["acme/web", [7, 8]],
      ["acme/api", [3, 1]],
    ]);
  });

  it("treats a repository spelled in another case as the same one", () => {
    const groups = groupPullRequestLinesByRepository([
      line("github.com", "Acme/API", 3),
      line("github.com", "acme/api", 4),
    ]);

    expect(numbersOf(groups)).toEqual([["Acme/API", [3, 4]]]);
  });

  it("keeps one owner/repo on two hosts apart", () => {
    const groups = groupPullRequestLinesByRepository([
      line("github.com", "acme/api", 3),
      line("git.example.com", "acme/api", 3),
    ]);

    expect(groups.map((group) => group.key)).toEqual([
      "github.com/acme/api",
      "git.example.com/acme/api",
    ]);
  });
});
