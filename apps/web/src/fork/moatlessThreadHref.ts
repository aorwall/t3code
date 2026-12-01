/**
 * Fork-only. Reads a web link to a thread on the connected Moatless deployment, so chat renders it
 * as the in-app thread chip rather than an external link. Only the primary environment's origin
 * counts: the same path on another host is some other server's page.
 */
import { EnvironmentId, ThreadId } from "@t3tools/contracts";
import type { ThreadLink } from "@t3tools/shared/threadLinks";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";

import { primaryEnvironmentOrigin } from "./moatlessArtifactLink";

/** The URL Moatless prints for a task; its task id is the thread id (see `moatlessTaskLink.ts`). */
const TASK_PATH = /^\/tasks\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/iu;
const THREAD_PATH = /^\/([^/]+)\/([^/]+)\/?$/u;

const decodeThreadId = Schema.decodeUnknownOption(ThreadId);
const decodeEnvironmentId = Schema.decodeUnknownOption(EnvironmentId);

/**
 * `<origin>/tasks/<task id>`, or `<origin>/<environment id>/<thread id>` as the address bar shows
 * a thread. The second form counts only when it names `messageEnvironmentId`: two-segment app
 * routes such as `/settings/general` would otherwise read as a thread.
 */
export function parseMoatlessThreadHref(
  href: string,
  messageEnvironmentId: EnvironmentId | null,
  origin: string | null = primaryEnvironmentOrigin(),
): ThreadLink | null {
  if (origin === null) return null;
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  if (url.origin !== origin || url.search !== "" || url.hash !== "") return null;
  const task = TASK_PATH.exec(url.pathname);
  if (task?.[1]) {
    const threadId = Option.getOrNull(decodeThreadId(task[1].toLowerCase()));
    return threadId === null ? null : { environmentId: null, threadId };
  }
  const thread = THREAD_PATH.exec(url.pathname);
  if (!thread?.[1] || !thread[2] || messageEnvironmentId === null) return null;
  try {
    const environmentId = Option.getOrNull(decodeEnvironmentId(decodeURIComponent(thread[1])));
    if (environmentId !== messageEnvironmentId) return null;
    const threadId = Option.getOrNull(decodeThreadId(decodeURIComponent(thread[2])));
    return threadId === null ? null : { environmentId, threadId };
  } catch {
    return null;
  }
}
