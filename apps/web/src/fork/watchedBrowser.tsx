/**
 * Fork-only. Moatless streams the agent's own browser and takes no input for it, so a server tab
 * there is one to watch, where upstream's is one the person drives.
 */
import type { EnvironmentId, PreviewSessionSnapshot, ThreadId } from "@t3tools/contracts";
import { isLoopbackHost } from "@t3tools/shared/preview";
import { T } from "gt-react";

import {
  readEnvironmentSupportsServerBrowser,
  useEnvironmentSupportsServerBrowser,
  useThreadShell,
} from "../state/entities";

type TabRuntime = Pick<PreviewSessionSnapshot, "runtime"> | null | undefined;

/** An environment that lets a person open server tabs says so with `serverBrowser`. */
export function isWatchedBrowserTab(environmentId: EnvironmentId, tab: TabRuntime): boolean {
  return tab?.runtime === "server" && !readEnvironmentSupportsServerBrowser(environmentId);
}

export function useIsWatchedBrowserTab(environmentId: EnvironmentId, tab: TabRuntime): boolean {
  const serverBrowser = useEnvironmentSupportsServerBrowser(environmentId);
  return tab?.runtime === "server" && !serverBrowser;
}

/** Whether only the sandbox can reach the page: its localhost is not the viewer's. */
export function isSandboxLocalUrl(url: string): boolean {
  return URL.canParse(url) && isLoopbackHost(new URL(url).hostname);
}

/** Says who sees the streamed page. Renders nothing where a person drives the browser. */
export function WatchedBrowserNotice(props: {
  readonly environmentId: EnvironmentId;
  readonly threadId: ThreadId;
}) {
  const drivable = useEnvironmentSupportsServerBrowser(props.environmentId);
  const shell = useThreadShell(props);
  if (drivable) return null;
  return (
    <p
      className="shrink-0 border-b border-border bg-background px-2 py-1 text-xs text-muted-foreground"
      data-watched-browser-notice={shell?.source.visibility ?? "unknown"}
    >
      {shell?.source.visibility === "public" ? (
        <T>
          This thread is public. Anyone signed in to Moatless can watch the agent's browser,
          including pages the agent signs in to.
        </T>
      ) : (
        <T>
          Anyone who can open this thread can watch the agent's browser, including pages the agent
          signs in to.
        </T>
      )}
    </p>
  );
}
