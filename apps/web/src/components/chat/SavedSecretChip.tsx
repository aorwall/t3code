// Fork: `pastedTaskSecretNote` for a Moatless task secret.
import {
  pastedTaskSecretNote,
  secretRequestPrivacyNote,
} from "@t3tools/client-runtime/secret-request";
import { useMessages } from "gt-react";
import { LockIcon } from "lucide-react";
import { ContextChip, ContextChipLabel } from "../ContextChip";

export function SavedSecretChip({
  name,
  copyMarkdown,
  taskSecret = false,
}: {
  name: string;
  copyMarkdown?: string;
  // Fork: the key is a Moatless task secret, not a file.
  taskSecret?: boolean;
}) {
  const messages = useMessages();
  return (
    <ContextChip
      data-markdown-copy={copyMarkdown}
      className={copyMarkdown ? "select-all" : undefined}
      // Fork: a task secret says when it is deleted.
      title={
        taskSecret
          ? pastedTaskSecretNote(messages)
          : secretRequestPrivacyNote({ delivery: "file" }, messages)
      }
    >
      <LockIcon aria-hidden className="text-success" />
      <ContextChipLabel>{name}</ContextChipLabel>
    </ContextChip>
  );
}
