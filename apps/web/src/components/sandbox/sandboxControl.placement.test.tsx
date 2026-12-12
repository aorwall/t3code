/**
 * Fork-only: where the right panel puts the sandbox status indicator.
 * Its home is a placement, not a symbol: a merge that carries the fork's `sandboxControl` hunk back
 * into the tab bar row compiles and passes every other test. These also pin that the entry opening
 * the Sandbox surface exists and that the disabled state offers the way to it.
 */
import type { PreviewSessionSnapshot } from "@t3tools/contracts";
import { DEFAULT_RESOLVED_KEYBINDINGS } from "@t3tools/shared/keybindings";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";

import { GTProvider, initializeGT } from "gt-react";

import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from "~/i18n/locales";
import { OwnerWindowContext } from "~/lib/ownerWindow";
import type { RightPanelSurface } from "~/rightPanelStore";
import { RightPanelTabs } from "../RightPanelTabs";

// The tab bar reads GT's hooks, which need its singletons and a `GTProvider`.
// `initializeI18n` is the browser entry and throws under node, so this uses GT's server one.
initializeGT({ defaultLocale: DEFAULT_LOCALE, locales: [...SUPPORTED_LOCALES] });

const NO_SESSIONS: Readonly<Record<string, PreviewSessionSnapshot>> = {};
const CONTROL_MARKER = "data-sandbox-control-marker";

const BODY_BOUNDARY = "data-right-panel-surface-content";

// A surface that lives inside the workspace, so a stopped sandbox empties it.
const DIFF_SURFACE: RightPanelSurface = { id: "diff", kind: "diff" };

// This suite renders on the server, where `useOwnerWindow`'s `window` fallback does not exist.
const SERVER_WINDOW = { document: { querySelector: () => null } } as unknown as Window;

function render(options: {
  surfaceDisabled: boolean;
  surfaces?: readonly RightPanelSurface[];
  activeSurfaceId?: string | null;
  onAddSandbox?: (() => void) | undefined;
}) {
  return renderToStaticMarkup(
    <GTProvider locale={DEFAULT_LOCALE} translations={{}}>
      <OwnerWindowContext value={SERVER_WINDOW}>
        <RightPanelTabs
          mode="inline"
          keybindings={DEFAULT_RESOLVED_KEYBINDINGS}
          getShortcutContext={() => ({
            terminalFocus: false,
            terminalOpen: false,
            previewFocus: false,
            previewOpen: false,
            isWeb: true,
            isDesktop: false,
          })}
          environmentId={null}
          surfaces={options.surfaces ?? []}
          activeSurfaceId={options.activeSurfaceId ?? null}
          pendingSurfaceIds={new Set()}
          previewSessions={NO_SESSIONS}
          desktopByTabId={{}}
          terminalLabelsById={new Map()}
          onActivate={() => undefined}
          onCloseSurface={() => undefined}
          onCloseOtherSurfaces={() => undefined}
          onCloseSurfacesToRight={() => undefined}
          onCloseAllSurfaces={() => undefined}
          onCloseSelectedSurfaces={() => undefined}
          onCopyFilePath={() => undefined}
          onAddBrowser={() => undefined}
          onAddBrowserInProfile={() => undefined}
          onAddTerminal={() => undefined}
          onAddPullRequest={() => undefined}
          onAddPullRequests={() => undefined}
          onAddDiff={() => undefined}
          onAddFiles={() => undefined}
          onAddDevice={() => undefined}
          onAddSandbox={"onAddSandbox" in options ? options.onAddSandbox : () => undefined}
          browserAvailable
          terminalAvailable
          diffAvailable
          filesAvailable
          pullRequestAvailable
          pullRequestsAvailable
          deviceAvailable
          surfaceDisabled={options.surfaceDisabled}
          surfaceDisabledReason="Start the sandbox to use right-panel surfaces."
          sandboxControl={<span {...{ [CONTROL_MARKER]: "" }} />}
        >
          <div>content</div>
        </RightPanelTabs>
      </OwnerWindowContext>
    </GTProvider>,
  );
}

/** Where the marker sits relative to the div that opens the panel body. */
function region(markup: string): "tab-bar" | "body" | "absent" {
  const marker = markup.indexOf(CONTROL_MARKER);
  if (marker === -1) return "absent";
  return marker > markup.indexOf(BODY_BOUNDARY) ? "body" : "tab-bar";
}

describe("the sandbox status indicator", () => {
  it("rides the launcher row that opens the sandbox surface", () => {
    const markup = render({ surfaceDisabled: false });
    expect(markup).toContain("Open a surface");
    // The row renders its label, not its description: upstream's launcher went
    // from cards to compact rows and stopped rendering `description` at all.
    expect(markup).toContain("Sandbox");
    expect(region(markup)).toBe("body");
  });

  it("is absent where no sandbox owns the panel, which is upstream's case", () => {
    const markup = render({ surfaceDisabled: false, onAddSandbox: undefined });
    expect(markup).toContain("Open a surface");
    expect(region(markup)).toBe("absent");
  });

  it("leaves the disabled state a way into the sandbox surface", () => {
    // A stopped sandbox stands the disabled state up only in front of a surface
    // that needs the workspace; the diff tab is one, so this is where it shows.
    const markup = render({
      surfaceDisabled: true,
      surfaces: [DIFF_SURFACE],
      activeSurfaceId: DIFF_SURFACE.id,
    });
    expect(markup).toContain("Sandbox required");
    expect(markup).toContain("Open sandbox");
  });

  it("keeps the launcher open when the sandbox is down and nothing is active", () => {
    // The point of the change: a stopped sandbox no longer curtains the panel,
    // so the surfaces it does not own — Files, Sandbox — stay one keystroke away.
    const markup = render({ surfaceDisabled: true });
    expect(markup).toContain("Open a surface");
    expect(markup).not.toContain("Sandbox required");
    expect(region(markup)).toBe("body");
  });
});
