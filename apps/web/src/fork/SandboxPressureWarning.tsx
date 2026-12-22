/**
 * Fork-only. The sidebar footer's warning against Moatless: each sandbox short of memory or disk
 * once, with the viewer's threads in it. `SidebarHostPressureWarning` renders it when no machine
 * is strained, which against Moatless is always.
 */
import { useAtomValue } from "@effect/atom-react";
import { scopeThreadRef } from "@t3tools/client-runtime/environment";
import {
  type HostPressureHide,
  HostPressureDismissals,
  hideHostPressure,
} from "@t3tools/client-runtime/host-pressure-dismissals";
import type { EnvironmentId, ThreadId } from "@t3tools/contracts";
import { useNavigate } from "@tanstack/react-router";
import { T, useGT, useMessages } from "gt-react";
import { CalendarClockIcon, CircleCheckIcon, ClockIcon, TriangleAlertIcon } from "lucide-react";
import { useId } from "react";

import { Button, InlineButton } from "../components/ui/button";
import { Popover, PopoverPopup, PopoverTitle, PopoverTrigger } from "../components/ui/popover";
import { SharedTooltipTrigger } from "../components/ui/shared-tooltip";
import { SidebarMenuButton, SidebarMenuItem } from "../components/ui/sidebar";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useNowMinute } from "../hooks/useNowMinute";
import { useQuietThreadShell } from "../state/entities";
import { environmentHostPressureAtom, environmentPresentations } from "../state/presentation";
import { buildThreadRouteParams } from "../threadRoutes";
import { sandboxPressureNote, sandboxPressureTitle, shownSandboxes } from "./sandboxPressure.logic";

const DISMISSALS_KEY = "t3code:sandbox-pressure-dismissals";

export function SandboxPressureWarning() {
  const gt = useGT();
  const m = useMessages();
  const dismissLabelId = useId();
  const pressures = useAtomValue(environmentHostPressureAtom);
  const presentations = useAtomValue(environmentPresentations.presentationsAtom);
  const [dismissals, setDismissals] = useLocalStorage(DISMISSALS_KEY, [], HostPressureDismissals);
  // A timed hide ends on the minute it is due.
  const now = Date.parse(`${useNowMinute()}:00Z`);
  const shown = shownSandboxes(
    pressures,
    (environmentId) => presentations.get(environmentId)?.connection.phase === "connected",
    dismissals,
    now,
  );
  if (shown.length === 0) return null;
  const title =
    shown.length === 1
      ? m(sandboxPressureTitle(shown[0]!.kinds[0]!))
      : gt`${{ count: shown.length }} sandboxes need attention`;
  const hide = (choice: HostPressureHide) =>
    setDismissals((current) =>
      hideHostPressure(
        current,
        shown.map((entry) => entry.target),
        choice,
        Date.now(),
      ),
    );
  return (
    <SidebarMenuItem className="ms-auto shrink-0 [[data-sidebar-update]+&]:ms-0 @max-[14.5rem]:[[data-sidebar-update]+&]:-ms-0.5">
      <Popover>
        <SharedTooltipTrigger
          render={
            <PopoverTrigger
              render={
                <SidebarMenuButton
                  size="icon"
                  type="button"
                  aria-label={title}
                  data-sandbox-pressure={shown.map((entry) => entry.sandbox.sandboxId).join(" ")}
                />
              }
            />
          }
          label={title}
        >
          <span className="inline-flex text-warning-foreground">
            <TriangleAlertIcon className="size-4" />
          </span>
        </SharedTooltipTrigger>
        <PopoverPopup side="top" align="end" padding="compact" width="md">
          {shown.map((entry, index) => (
            <section
              key={entry.target.environmentId}
              className={index === 0 ? undefined : "mt-3 border-t border-border/60 pt-2"}
            >
              {entry.kinds.map((kind) => (
                <div key={kind} className="not-first:mt-3">
                  <PopoverTitle>{m(sandboxPressureTitle(kind))}</PopoverTitle>
                  <p className="mt-1 max-w-64 text-2xs text-muted-foreground">
                    {m(sandboxPressureNote(entry.sandbox, kind))}
                  </p>
                </div>
              ))}
              <ul className="mt-2 flex flex-col gap-1">
                {entry.sandbox.threadIds.map((threadId) => (
                  <SandboxThread
                    key={threadId}
                    environmentId={entry.environmentId}
                    threadId={threadId}
                  />
                ))}
              </ul>
            </section>
          ))}
          <div
            role="group"
            aria-labelledby={dismissLabelId}
            className="mt-3 border-t border-border/60 pt-2"
          >
            <p id={dismissLabelId} className="text-xs text-muted-foreground">
              <T>Dismiss notice</T>
            </p>
            <div className="-mx-2 mt-1 flex flex-col">
              <Button variant="ghost" size="compact" onClick={() => hide("untilClear")}>
                <CircleCheckIcon />
                <span className="me-auto">
                  <T>Until it clears</T>
                </span>
              </Button>
              <Button variant="ghost" size="compact" onClick={() => hide("hour")}>
                <ClockIcon />
                <span className="me-auto">
                  <T>For 1 hour</T>
                </span>
              </Button>
              <Button variant="ghost" size="compact" onClick={() => hide("tomorrow")}>
                <CalendarClockIcon />
                <span className="me-auto">
                  <T>Until tomorrow</T>
                </span>
              </Button>
            </div>
          </div>
        </PopoverPopup>
      </Popover>
    </SidebarMenuItem>
  );
}

function SandboxThread(props: {
  readonly environmentId: EnvironmentId;
  readonly threadId: ThreadId;
}) {
  const gt = useGT();
  const navigate = useNavigate();
  const threadRef = scopeThreadRef(props.environmentId, props.threadId);
  const thread = useQuietThreadShell(threadRef);
  return (
    <li className="min-w-0 truncate text-xs *:max-w-full">
      <InlineButton
        onClick={() =>
          void navigate({
            to: "/$environmentId/$threadId",
            params: buildThreadRouteParams(threadRef),
          })
        }
      >
        <span className="truncate">{thread?.title ?? gt`Open thread`}</span>
      </InlineButton>
    </li>
  );
}
