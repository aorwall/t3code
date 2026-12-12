/**
 * Fork-only. Opens a thread chip's thread the way a subagent's Open chat does: as a tab in the
 * side panel of the thread the chip is written in, or on the main screen, per the side-thread
 * setting and the click's modifier.
 */
import { sideThreadOpenIntentOf } from "@t3tools/client-runtime/side-thread";
import type { OrchestrationV2ThreadShell, ScopedThreadRef } from "@t3tools/contracts";
import type { useNavigate } from "@tanstack/react-router";
import type { MouseEvent } from "react";

import { openSideThread, resolveThreadOpenRoute } from "~/lib/sideChatPane";
import { isMacPlatform } from "~/lib/utils";
import { buildThreadRouteParams } from "~/threadRoutes";

/**
 * Handles a left click when `options.panelRef` is set and returns true; otherwise leaves the
 * click to the link. Shift and Alt clicks stay the browser's, so a new window still works.
 */
export function openThreadBesideOnClick(
  event: MouseEvent,
  threadRef: ScopedThreadRef,
  options: { readonly panelRef?: ScopedThreadRef | null | undefined },
  shell: Pick<OrchestrationV2ThreadShell, "lineage"> | null,
  navigate: ReturnType<typeof useNavigate>,
): boolean {
  const { panelRef } = options;
  if (panelRef === undefined || event.button !== 0 || event.shiftKey || event.altKey) return false;
  event.preventDefault();
  openSideThread({
    threadRef,
    panelRef,
    intent: sideThreadOpenIntentOf(event, isMacPlatform(navigator.platform)),
    navigate: (ref) =>
      void navigate({
        to: "/$environmentId/$threadId",
        params: buildThreadRouteParams(
          resolveThreadOpenRoute(ref, shell, event.nativeEvent.view !== window),
        ),
      }),
  });
  return true;
}
