/**
 * Fork-only. A multi-repository Moatless task's linked pull requests in thread details, under a
 * heading per repository, in place of upstream's single list. Collapsed, each repository shows
 * its most recent pull request; the shared "Show more" reveals the rest.
 */
import type { ScopedThreadRef, ThreadPullRequestLink } from "@t3tools/contracts";
import {
  pullRequestListLines,
  resolveThreadPullRequestChains,
  threadPullRequestKeyOf,
} from "@t3tools/client-runtime/thread-pull-requests";

import type { ComposerThreadTarget } from "~/composerDraftStore";
import { useQuietThreadShell } from "~/state/entities";
import { threadEnvironment } from "~/state/threads";
import { useAtomCommand } from "~/state/use-atom-command";
import { setThreadDetailsExpanded, useThreadDetailsExpanded } from "~/threadDetailsExpandedStore";

import { useOpenPrLink } from "../lib/openPullRequestLink";
import { ThreadDetailsMoreButton } from "../components/chat/ThreadDetailsControl";
import { ThreadDetailsPrLinkRow } from "../components/chat/ThreadDetailsPrRows";
import { groupPullRequestLinesByRepository } from "./threadPullRequestGroups";

export function ThreadRepositoryPullRequestRows({
  threadRef,
  composerTarget,
}: {
  threadRef: ScopedThreadRef;
  composerTarget?: ComposerThreadTarget | undefined;
}) {
  const thread = useQuietThreadShell(threadRef);
  const openPrLink = useOpenPrLink(threadRef);
  const expanded = useThreadDetailsExpanded(threadRef, "pullRequests");
  const watch = useAtomCommand(threadEnvironment.watchPullRequest, { reportFailure: true });
  const groups = groupPullRequestLinesByRepository(
    pullRequestListLines(resolveThreadPullRequestChains(thread?.pullRequests ?? [])),
  );
  if (groups.length === 0) return null;

  const stopWatching = (link: ThreadPullRequestLink) =>
    link.watch === undefined
      ? undefined
      : () =>
          void watch({
            environmentId: threadRef.environmentId,
            input: {
              threadId: threadRef.threadId,
              host: link.host,
              repository: link.repository,
              number: link.number,
              watching: false,
            },
          });
  const hidden = groups.reduce((count, group) => count + group.lines.length - 1, 0);

  return (
    <>
      {groups.map((group) => (
        <div key={group.key} role="group" aria-label={group.repository} className="flex flex-col">
          <div className="truncate px-2.5 pt-2 pb-1 font-mono text-xs text-muted-foreground">
            {group.repository}
          </div>
          {(expanded ? group.lines : group.lines.slice(0, 1)).map(({ link }) => (
            <ThreadDetailsPrLinkRow
              key={threadPullRequestKeyOf(link)}
              environmentId={threadRef.environmentId}
              projectId={thread?.projectId ?? null}
              link={link}
              onOpen={(event) => openPrLink(event, link.url)}
              onStopWatching={stopWatching(link)}
              composerTarget={composerTarget}
            />
          ))}
        </div>
      ))}
      {hidden > 0 ? (
        <ThreadDetailsMoreButton
          expanded={expanded}
          remaining={hidden}
          onToggle={() => setThreadDetailsExpanded(threadRef, "pullRequests", !expanded)}
        />
      ) : null}
    </>
  );
}
