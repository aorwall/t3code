/** Fork-only. Opens a provider-native subagent's history from its card in the timeline. */
import type { NodeId, ScopedThreadRef } from "@t3tools/contracts";
import { T } from "gt-react";
import { type ReactNode, useState } from "react";

import { NativeChildWorkContent } from "../components/chat/NativeChildWorkDialog";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "../components/ui/dialog";
import { nativeChildThreadId } from "./nativeChildWork.logic";

/** What opens the subagent's history, and the dialog it opens; null when it has none here. */
export function useNativeChildWork(props: {
  readonly parentRef: ScopedThreadRef;
  readonly subagentId: NodeId;
  readonly title: string;
}): { readonly open: () => void; readonly dialog: ReactNode } | null {
  const [open, setOpen] = useState(false);
  const threadId = nativeChildThreadId(props.parentRef, props.subagentId);
  if (threadId === null) return null;
  return {
    open: () => setOpen(true),
    dialog: (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogPopup className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{props.title}</DialogTitle>
            <DialogDescription>
              <T>Read only. These subagents cannot take messages.</T>
            </DialogDescription>
          </DialogHeader>
          {open ? (
            <NativeChildWorkContent
              environmentId={props.parentRef.environmentId}
              threadId={threadId}
            />
          ) : null}
        </DialogPopup>
      </Dialog>
    ),
  };
}
