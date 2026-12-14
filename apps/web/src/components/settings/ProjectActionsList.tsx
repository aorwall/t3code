import type { ProjectScript, ResolvedKeybindingsConfig } from "@t3tools/contracts";
import { T, useGT } from "gt-react";
import { SettingsIcon } from "lucide-react";
import { shortcutLabelForCommand } from "../../keybindings";
import { commandForProjectScript } from "../../projectScripts";
import { textDirection } from "../../textDirection";
import { ScriptIcon } from "../projectScriptEditor";
import { Button } from "../ui/button";
import { SettingsRow } from "./settingsLayout";

export function ProjectActionsList({
  scripts,
  keybindings,
  disabled,
  editable = true,
  onEdit,
}: {
  scripts: readonly ProjectScript[];
  keybindings: ResolvedKeybindingsConfig;
  disabled: boolean;
  /**
   * Fork addition (Moatless). A git-synced workspace owns its actions in
   * .moatless/workspaces.json and reports them read-only, so the caller hides
   * the Edit button and leaves running them. Defaults to the upstream
   * behavior, which is always editable.
   */
  editable?: boolean;
  onEdit: (script: ProjectScript) => void;
}) {
  const gt = useGT();
  if (scripts.length === 0)
    return (
      <p className="px-3 py-2 text-base text-muted-foreground sm:px-4 sm:text-sm">
        <T>No actions configured.</T>
      </p>
    );
  return scripts.map((script) => {
    const shortcutLabel = shortcutLabelForCommand(keybindings, commandForProjectScript(script.id));
    return (
      <SettingsRow
        key={script.id}
        className="group py-2"
        title={
          <span className="flex min-w-0 items-center gap-2">
            <ScriptIcon icon={script.icon} className="size-4 shrink-0 text-muted-foreground" />
            <span dir={textDirection(script.name)} className="min-w-0 truncate">
              {script.name}
            </span>
            {script.runOnWorktreeCreate ? (
              <span className="shrink-0 rounded-sm border border-border/60 px-1.5 py-px text-2xs font-normal text-muted-foreground">
                {gt({ context: "badge, action runs when a worktree is created" })`setup`}
              </span>
            ) : null}
            {script.runOnSettle ? (
              <span className="shrink-0 rounded-sm border border-border/60 px-1.5 py-px text-2xs font-normal text-muted-foreground">
                <T>on settle</T>
              </span>
            ) : null}
            {/* Fork: the fork keys a preview off a port, not upstream's
                free-text previewUrl, so the badge names the port. */}
            {script.port != null ? (
              <span className="shrink-0 rounded-sm border border-border/60 px-1.5 py-px text-2xs font-normal text-muted-foreground max-sm:hidden">
                {`preview · :${script.port}`}
              </span>
            ) : null}
          </span>
        }
        description={<code className="block max-w-full truncate font-mono">{script.command}</code>}
        control={
          <>
            {shortcutLabel ? (
              <span className="text-xs text-muted-foreground">{shortcutLabel}</span>
            ) : null}
            {/* Fork: see the editable prop. */}
            {editable ? (
              <span className="flex shrink-0 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100">
                <Button
                  size="icon-xs"
                  variant="ghost-muted"
                  aria-label={gt`Edit ${{ name: script.name }}`}
                  disabled={disabled}
                  onClick={() => onEdit(script)}
                >
                  <SettingsIcon className="size-3.5" />
                </Button>
              </span>
            ) : null}
          </>
        }
      />
    );
  });
}
