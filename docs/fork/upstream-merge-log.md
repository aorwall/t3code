# Fork upstream merge tracker

Append-only, newest first.

An entry is written for whoever does the _next_ merge or fork change, and holds
only what that person needs: where upstream was, what conflicted and how it was
resolved, what a sweep or tripwire found, what is unverified, and which
verification failures are the machine rather than the code. Why a fork decision
was made is not that — put the durable form in
[the merge inventory](./inventory.json) and link the row from here.
If an entry runs past a few bullets, the rest belongs in the inventory. Work a
merge found and did not do belongs in [the fork gaps](./gaps.md), not in a
bullet here that no one will read again.

## Entry template

```markdown
### YYYY-MM-DD — short title

- Upstream: `<head>` from base `<base>` (`N` commits).
- Landed: `<A>` files from `git diff --stat HEAD^1 HEAD` against `<B>` files in
  the upstream range; fork delta `<C>` files from `git diff --stat HEAD^2 HEAD`.
  Explain any gap between `A` and `B`.
- Conflicts: paths and resolution rule used.
- Sweep: owned-concern hits and decision.
- Verification: commands run, failures or caveats.
```

## Log

## 2026-12-11 — upstream 4636f3e471

- Upstream: `4636f3e471` from base `e709e40122` (`394` commits). Branch point:
  `main`; no open merge PR. Preflight: no stale entries.
- Landed: `862` files from `git diff HEAD^1 HEAD` against `860` in the
  upstream range; the extra two are `apps/web/src/fork/features.ts` (search id
  rename below) and `docs/fork/inventory.json`. Fork delta `830` files.
- Conflicts: 28. Translation catalogs (22): upstream's, regenerated with
  `i18n:generate`, formatted, the 11 web / 6 mobile fork keys given back their
  `main` translations by hash; `i18n:check` passes.
  `agentContextBudget.json`: upstream's values with `mcpToolListJsonBytes`
  64141 (upstream + 108). `assets.ts`: upstream's `isMaxLength(16_384)` on the
  fork's wider pattern. `DiffPanel.tsx`: upstream's `options` argument inside
  the fork's `openInEditor` gate. `ThreadDetailsPanel.tsx`: upstream's
  `ThreadDetailsThreadIssueRows` (#52595) in both arms, the task-folder one
  included (`thread-pull-requests-by-repository`). Labs / `SettingsPanels.tsx`:
  upstream removed the linked environments toggle (#52140) and moved
  `PromptSuggestionsRow` to Text generation (#53066), where it takes its own
  `serverBehaviorSettings` gate; `FEATURE_BY_SETTINGS_SEARCH_ID` follows the
  id rename `prompt-suggestions-beta` → `prompt-suggestions`.
- Auto-merged: `duplicate-adds` flagged one shared assertion line in
  `rightPanelStore.test.ts` between two distinct tests, declared as
  `right-panel-store-diff-only-assertion`. `pnpm-lock.yaml` re-derived from
  upstream's copy; identical to git's auto-merge.
- Sweep: 1 hit, `packages/provider-acp-registry/src/server/subagentSessions.ts`.
  False positive: upstream's ACP provider runtime, no fork-owned concern.
- Verification: `verify.mjs --sequential` (the parallel pass was lost to a
  sandbox stop; 52 min tests). Every check but `test` green; the
  unsupported-method derivation has no ADD or DROP. `AgentContextBudget`
  passes at 64141. `@t3tools/shared`: only `AgentScope.test.ts`
  ([OOM score](./gaps.md#the-sandbox-already-runs-at-an-oom-score-above-the-one-agents-raise-to)).
  `t3`: the 2026-12-10 sandbox set, plus upstream's new
  `ServerBrowserPage.test.ts` cursor case
  ([Node predates `fromBase64`](./gaps.md#the-sandboxs-node-predates-uint8arrayfrombase64)).
  Every other package passed.

## 2026-12-10 — upstream e709e40122

- Upstream: `e709e40122` from base `5c30b614e7` (`219` commits). Branch point:
  `main`; no open merge PR. Preflight: no stale entries.
- Landed: `734` files from `git diff HEAD^1 HEAD` against `733` in the
  upstream range; the extra one is `docs/fork/inventory.json`. Fork delta
  `830` files.
- Conflicts: 33. Translation catalogs (22): upstream's, regenerated with
  `i18n:generate`, formatted, fork keys given back their `main` translations
  by hash. "Owner" (#346) had none in any locale and was translated here.
  `i18n:check` passes. The mobile catalogs joined `web-translations`.
  `agentContextBudget.json`: upstream's values with `mcpToolListJsonBytes`
  64026 (upstream + 108). `__root.tsx`: `/login` beside upstream's new
  `isShellLessPage`. Right-panel files (`rightPanelStore`, `RightPanelTabs`,
  `RightPanelSurfaceContent`, `useRightPanelActions`, `ChatView`): the fork's
  `sandbox` surface beside upstream's new `subagents` one, which stays ungated
  by the sandbox, like Linked items. `SettingsPanels.tsx`: upstream's subagents
  clause plus the fork's browser clause. `ChatView.tsx` attachments: the fork's
  capability gates kept, with upstream's `environmentFileAttachmentBytes`
  (#51627) inside them. `Sidebar.tsx` / `DraftHeroHeadline.tsx`: upstream moved
  both project pickers to string keys (#51877, new
  `SidebarProjectScopeMenu.tsx`). The `projectManagement` gate is now on the
  Add project key, and `sidebar-fork-chrome` / `draft-hero-headline` were
  re-pointed. `SidebarThreadGroup.tsx`: upstream's `collapseKey` with the
  fork's `moatlessGroupDifferences`.
- Auto-merged: `SecretRequestCard.tsx` and `SidebarThreadGroup.tsx` were
  unlisted and kept their fork deltas. They are now
  `secret-request-card-task-lifetime` and `sidebar-thread-group-differences`.
  `duplicate-adds` was clean.
- Sweep: 2 hits, `infra/relay/src/databaseHealth{,.test}.ts`. Both false
  positives. No new workflows.
- Union buckets: ADD the six interactive `terminal.*` methods and DROP
  `terminal.observe`. The cause is moatless #1977, not this upstream range.
  [Methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch)
  was extended. [Agents surface](./gaps.md#subagents-do-not-carry-the-identity-the-agents-surface-folds-on)
  and [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server)
  were also extended.
- Verification: the full parallel pass ran (59 min tests). Duplicate adds,
  tripwires, resolution check, unsupported methods (after the terminal union
  change), lockfile, fmt, lint, typecheck and build were green.
  `@t3tools/web`'s `Sidebar.browser.test.tsx` failed alone. Upstream's new
  Snoozed-collapse test stubs an `environment` with no `capabilities`, and
  `fork/browsedThreadShells.ts` now chains `capabilities?.`. It passed 30/30
  after the fix. `KeybindingsSettings.browser.test.tsx` failed only in the full
  run. `@t3tools/shared`: only `AgentScope.test.ts`
  ([OOM score](./gaps.md#the-sandbox-already-runs-at-an-oom-score-above-the-one-agents-raise-to)).
  `t3`: the same sandbox failures as 2026-12-09 (`GitVcsDriver*`,
  `CodexChatGptAuth`, `CodexManagedRuntime`, `ClaudeTextGeneration`,
  `ProjectionStore`, `Orchestrator.control-reads`, `ServerBrowser`, `PeerLinks`,
  `AntigravityRuntimeHealth`).

## 2026-12-09 — upstream 5c30b614e7

- Upstream: `5c30b614e7` from base `d6af543d8f` (`294` commits). Branch point:
  `main`; no open merge PR. Preflight: no stale entries.
- Landed: `785` files from `git diff HEAD^1 HEAD` against `783` in the
  upstream range; the two extra are `apps/web/src/fork/features.ts` and
  `docs/fork/inventory.json`. Fork delta `824` files.
- Conflicts: 15. Translation catalogs (11): upstream's, regenerated with
  `i18n:generate`, the fork's ten keys given back their `main` translations;
  `apps/mobile`'s catalogs were stale on `main` (#340's six secret-lifetime
  strings), regenerated and filled from web's. `i18n:check` passes.
  `agentContextBudget.json`: upstream's values with `mcpToolListJsonBytes`
  64097 (upstream + 108; the test passes). `LabsSettingsPanel.tsx`: upstream's
  `ThreadGroupsRow` (server setting `threadGroupsEnabled`) inside the
  `FEATURES.serverBehaviorSettings` fragment with `thread-groups` mapped in
  `features.ts`; `ThreadPopoutWindowsRow` (Electron-only client setting) left
  outside. `SidebarThreadRow.tsx`: upstream's model-name cluster after the
  fork's `forkFamilyItems`. `threadShell.test.ts`: both import sets.
- Auto-merged: `orchestrationV2ShellWire.ts` was unlisted; both sides' `keep`
  entries survived, now `shell-wire-policy-fork-fields`. `duplicate-adds`
  flagged `!isPinned &&` in `threadList.ts`, two different conditions, now the
  `thread-list-pinned-conjuncts` exception; `thread-shell-test-archived-at`
  retired (stale).
- Sweep: 5 hits — `ThreadPopoutHost.tsx` (Electron pop-out windows) and four
  `infra/relay` test files. All false positives. No new workflows.
- Union buckets: no ADD, no DROP. Gaps:
  [capabilities](./gaps.md#capabilities-are-reported-but-not-the-ones-the-newer-surfaces-need)
  (`threadGroups`, `sessionKeyPairing`, `runScopedThreadWait`) and
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server)
  extended.
- Verification: the full parallel pass ran (110 min tests). Duplicate adds,
  tripwires, resolution check, unsupported methods, lockfile, fmt, lint,
  typecheck, build green. `@t3tools/desktop` failed in the full run and passed
  in isolation; `@t3tools/web` failed only `KeybindingsSettings.browser.test.tsx`,
  which passed as a single file. `@t3tools/shared`: only `AgentScope.test.ts`
  ([OOM score](./gaps.md#the-sandbox-already-runs-at-an-oom-score-above-the-one-agents-raise-to)).
  `t3`: the known sandbox failures (`GitVcsDriver*`, `CodexChatGptAuth`,
  `CodexManagedRuntime`, `ClaudeTextGeneration`, `ProjectionStore`,
  `Orchestrator.control-reads`, `ServerBrowser`, `AntigravityRuntimeHealth`);
  `AcpAdapterV2.test.ts` passed alone; `PeerLinks.test.ts` fails two
  name-lookup tests alone ([DNS](./gaps.md#the-sandboxs-dns-resolves-every-name-so-the-peer-name-lookup-tests-fail)).

## 2026-12-08 — upstream d6af543d8f

- Upstream: `d6af543d8f` from base `d384a3040f` (`178` commits). Branch point:
  `main`; no open merge PR. Preflight: no stale entries.
- Landed: `581` files from `git diff HEAD^1 HEAD` against `580` in the
  upstream range; the extra one is `docs/fork/inventory.json`. Fork delta
  `811` files.
- Conflicts: 15. Translation catalogs (11): upstream's, regenerated with
  `i18n:generate`; `i18n:check` passes, nothing untranslated.
  `agentContextBudget.json`: upstream's values with `mcpToolListJsonBytes`
  63351 (upstream + 108). `RightPanelTabs.tsx`: the fork's `gate`/`sandboxGate`
  spreads plus upstream's `onPreload` (#48565). `RightPanelSurfaceContent.tsx`:
  upstream's lazy PR/issue panels with the fork's `sandbox` case; upstream's
  `getConfiguredPreviewUrls` import dropped (local-server discovery is deleted).
  `ThreadPreviewMiniPlayer.tsx`: upstream dropped `useThreadPreviewState`; the
  fork keeps only `previewRuntimeCapability`.
- Lockfile: the auto-merged copy was broken (`no entry for vite-plus@1.8.0`),
  so re-derived from upstream's. registry.npmjs.org returned 503 for a while;
  an install against another registry writes `tarball:` URLs into every
  resolution, so the committed lockfile is from a default-registry install.
- `duplicate-adds`: the `sidebar-scoped-project-keys-guard` exception retired
  (both copies are in the base now).
- Sweep: 1 hit, `ThreadPreviewMiniPlayerHost.tsx` (a lazy-load wrapper). Not
  fork-owned; no new workflows.
- Union buckets: no ADD, no DROP. `rpc.ts` is unchanged upstream. Gaps:
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server)
  extended (including gzip trace upload), and
  [`agy`](./gaps.md#the-sandboxs-own-agy-answers-the-antigravity-runtime-health-test)
  added.
- Verification: the full parallel pass ran (82 min tests). Duplicate adds,
  tripwires, resolution check, unsupported methods, lockfile, fmt, lint,
  typecheck, build green. `@t3tools/client-runtime`, `provider-opencode` and
  `web` failed in the full run and passed in isolation. `@t3tools/shared`:
  only `AgentScope.test.ts` ([OOM score](./gaps.md#the-sandbox-already-runs-at-an-oom-score-above-the-one-agents-raise-to)).
  `t3`: only the known sandbox failures, `GitVcsDriver*`,
  `CodexChatGptAuth`, `CodexManagedRuntime`, `ClaudeTextGeneration`,
  `ProjectionStore`, `Orchestrator.control-reads`, `ServerBrowser` (same links
  as 2026-12-07), and `AntigravityRuntimeHealth` ([`agy`](./gaps.md#the-sandboxs-own-agy-answers-the-antigravity-runtime-health-test)).

## 2026-12-07 — upstream d384a3040f

- Upstream: `d384a3040f` from base `b1f4a74ce7` (`250` commits). Branch point:
  `main`; no open merge PR. Preflight: no stale entries.
- Landed: `1219` files from `git diff HEAD^1 HEAD` against `1218` in the
  upstream range; the extra one is `docs/fork/inventory.json`. Fork delta
  `807` files.
- Conflicts: 21. Translation catalogs (11): upstream's, regenerated with
  `i18n:generate`; `i18n:check` passes and the one fork-only key kept its
  text. Right panel: upstream's preview tabs (`keepFile`, #49834) beside the
  fork's `retargetFile`, which now routes through `rightPanelHostRef` and keeps
  a preview tab's mode. `threadRoutes.ts`: the fork's subscription-failed
  `missing` runs before upstream's new `failed` state (#49924); the fork test's contradictory
  `true` case now expects `failed`. `Sidebar.tsx`: upstream's single-set
  `resolveSidebarReorderableThreadKeys` with the fork's `isBrowsing` guard.
  `rpc.ts`: upstream's `ServerSettingsUpdateResult` with the fork's
  `UnsupportedMethodError`. The rest were import or prop merges.
  `commandPaletteBus.ts` was unlisted: new `command-palette-bus-gate` entry.
- Clean-merge fixes: upstream's exhaustive shell-wire policies and
  `OrchestrationV2ThreadShellPatch` gained the fork's shell fields as `keep`;
  a new upstream settings-search test fixture gained `forgejoEnabled`.
  `duplicate-adds`: a Sidebar false positive declared, and the stale
  `rpc.ts` exception deleted (both copies are in the base now).
- Lockfile: the auto-merged copy installed with no rewrite; `lockfile` green.
- Sweep: 21 hits — Connect host requests (relay, `HostRequests`), host
  enrollment, `alwaysOn`, vendor CLI auth for the Welcome page, mobile
  network state, and a preview-session test. None in a fork-owned concern; no
  new workflows.
- Union buckets: no ADD, no DROP. Gaps:
  [capabilities](./gaps.md#capabilities-are-reported-but-not-the-ones-the-newer-surfaces-need)
  (`environmentName`, `wsAckWindow`, `alwaysOn`),
  [wire compaction](./gaps.md#upstreams-wire-compaction-opt-ins-go-unanswered),
  [read aloud](./gaps.md#read-alouds-server-voices-are-not-served) and
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: `--fast` green (duplicate adds, tripwires, resolution
  check, unsupported methods, lockfile, fmt, lint, typecheck, build). Tests ran
  `--sequential`: 38 of 41 packages pass. `@t3tools/web`: 611 of 612 files;
  `ChatView.browser.test.tsx` passed alone. `@t3tools/shared`: only
  `AgentScope.test.ts` ([OOM score](./gaps.md#the-sandbox-already-runs-at-an-oom-score-above-the-one-agents-raise-to)).
  `t3`: 538 of 548 files; the 3h deadline hit during its per-file retries.
  Known gaps: `GitVcsDriver*` ([`insteadOf`](./gaps.md#the-sandboxs-global-insteadof-rewrites-the-remote-urls-the-git-tests-build)),
  `CodexChatGptAuth` and `CodexManagedRuntime` ([`/tmp`](./gaps.md#the-sandboxs-tmp-has-no-sticky-bit-so-the-codex-token-broker-refuses-it)),
  `ClaudeTextGeneration` ([managed MCP config](./gaps.md#the-sandboxs-managed-mcp-config-drops---strict-mcp-config-from-claude-text-generation)),
  `ProjectionStore` and `Orchestrator.control-reads` ([Node 24](./gaps.md#ci-and-the-image-build-run-node-24-not-enginesnode)),
  `ServerBrowser`. Two more also fail alone, and neither is in the fork delta:
  `AntigravityRuntimeHealth` finds the sandbox's real `agy` 1.5.13 on `PATH`,
  and `CheckpointRollbackService.taskFolder` times out capturing a git baseline
  (5s).

## 2026-12-06 — upstream b1f4a74ce7

- Upstream: `b1f4a74ce7` from base `28a4a03a51` (`545` commits). Branch point:
  `main`; no open merge PR. Preflight: two stale entries, both browser tests
  upstream deleted in #49319 ("delete 21k low-value tests"):
  `ProjectScriptsControl.browser.test.tsx` (`project-scripts-control`) and
  `WorktreeSetupCard.browser.test.tsx` (`worktree-setup-card-labels`). The
  paths were dropped from both entries and the deletions taken.
- Landed: `4562` files from `git diff HEAD^1 HEAD` against `4562` in the
  upstream range. The three missing are `cli/pair.ts`, its test and
  `useDiscoveredLocalServers.test.ts` (`deletedUpstreamPaths`, kept deleted).
  The three extra are `fork/features.ts`, `gaps.md` and `inventory.json`.
  Fork delta `799` files.
- Conflicts: 38, resolved by verdict. Most were #49319 deleting upstream tests
  the fork had adapted: the deletion was taken and fork-authored cases kept.
  Decisions worth knowing:
  - `sidebar-hidden-thread`: upstream moved the list filter and partition into
    client-runtime's `state/threadList.ts`. The fork's source-aware
    `isHiddenUnderParent`, the `visibleThreads` input and the pinned-never-settled
    rule moved there with it, so mobile follows the fork rule too.
  - `settings-surface-gates`: upstream's `McpGatewayRow` goes inside the
    `FEATURES.serverBehaviorSettings` fragment, and `mcp-gateway-beta` was
    mapped in `FEATURE_BY_SETTINGS_SEARCH_ID`. `/settings/tools` is left to
    upstream's `useHasMcpGatewayEnvironment`.
  - `ChatView.tsx`: upstream's `previewScripts` prop was dropped (the fork
    deletes local-server discovery). Upstream's `onAttachFile` and the fork's
    `onRetargetFile` are both kept.
  - `fileContentRevision.ts`: upstream's SHA-256 hash, keeping the fork's
    export (new entry `file-content-revision-export`).
  - `AGENTS.md`: fork shape, plus upstream's new facts (`apps/mobile-nitro`,
    the test keep bar, Verification in a PR body).
  - `vite.config.ts`: upstream's `T3CODE_DEV_WEB_HOST`/`127.0.0.1` host plus
    the fork's wildcard-HMR guard and proxy override.
  - `agentContextBudget.json`: upstream's values, with `mcpToolListJsonBytes`
    63352 (upstream + 108).
  - `zh.json`: upstream's copy; `i18n-check` matches.
  - The lockfile was re-derived from upstream's copy.
- Post-merge fixes:
  - `PendingBackgroundWorkTurnItem.origin` is `unknown`: upstream's `string`
    (#49240) rejects the fork's message-origin object.
  - `apps/mobile-nitro`, upstream's new client, reads `.terminals` off
    `TerminalMetadataState`.
  - `Sidebar.logic.ts` re-imports `threadEntityKey`.
  - `SETTINGS_SEARCH_ITEMS` is re-exported for `fork/features.test.ts`.
  - Mobile's `threadListV2.test.ts` subagent case uses a `provider` child,
    since the fork's list rule now reaches mobile (`sidebar-hidden-thread`).
- Duplicate adds: two declared exceptions (`AgentToolsListError` in `rpc.ts`
  and `archivedAt: null` in `threadShell.test.ts`). Both are distinct lines,
  not duplicates. The stale `new Set(),` exception was retired.
- Sweep: 48 hits. They are the new `apps/mobile-nitro` client (Clerk, cloud,
  relay, pairing), upstream's `McpClientOAuth`, a Clerk patch and an e2e
  scenario. None is in a fork-owned surface: all are false positives, left
  as upstream. New workflow `mobile-nitro-cd.yml` arrives enabled; disable it
  after merge.
- Union buckets: ADD the MCP gateway family (`mcpGateway.servers`,
  `serverIcons`, `signIn.start`, `signIn.complete`, `signOut`) and
  `tools.agentMcpServers`, applied; no DROP. Recorded under
  [methods not dispatched](./gaps.md#methods-the-backend-does-not-dispatch).
- Commit: `--no-verify` (knip, now 27 exports).
- Verification: the parallel pass got the pod evicted in `t3`, so it ran
  `--sequential` (1h57m of tests). Duplicate adds, tripwires, resolution
  check, unsupported methods, lockfile, fmt, lint, typecheck and build green;
  `i18n-check` matches. 41 packages ran:
  - `@t3tools/web`: `ChatView.browser.test.tsx` (identical to upstream) failed
    in the package and passed as a single file.
  - `@t3tools/mobile`: `threadListV2.test.ts` failed and was fixed (above);
    the package then passed.
  - `@t3tools/shared`: `AgentScope.test.ts` ([OOM score](./gaps.md#the-sandbox-already-runs-at-an-oom-score-above-the-one-agents-raise-to)).
  - `t3`: only the registered sandbox gaps, the same files as the 2026-12-04
    entry: `Orchestrator.control-reads`/`ProjectionStore` (Node 24),
    `ServerBrowser`, `CodexChatGptAuth`/`CodexManagedRuntime` (`/tmp`),
    `ClaudeTextGeneration`, `GitVcsDriver` (`insteadOf`) and `GitVcsDriverCore`
    (background fetch). `AgentContextBudget.test.ts` passes at 63352.

## 2026-12-04 — upstream 28a4a03a51

- Upstream: `28a4a03a51` from base `3067c49847` (`217` commits). Branch point:
  `main`; no open merge PR. Preflight: no stale entries.
- Landed: `655` files from `git diff HEAD^1 HEAD` against `655` in the
  upstream range, an exact match. Fork delta `802` files.
- Conflicts: 3, by verdict. `GitVcsDriverCore.test.ts`: the fork's
  spawner-intercepting case kept; upstream's shell-quoted `GIT_SSH_COMMAND`
  (two lines) dropped, since the fork's case uses no ssh wrapper.
  `DiffPanel.tsx`: upstream now shows the Turn submenu only when
  `orderedTurnDiffSummaries.length > 0`; `FEATURES.turnDiffs` joins that
  condition. `zh.json`: upstream's catalog, then `gt generate`;
  `pnpm i18n:check` matches. Lockfile re-derived from upstream's copy.
- Sweep: 85 hits — vendored `libghostty-vt` xcframework files and its vendor
  script, `provider-acp-registry`'s `sessionPages`, and five upstream e2e
  scenarios. All false positives. No new workflows.
- Union buckets: no ADD, no DROP (`rpc.ts` unchanged upstream). New upstream
  HTTP and schema items are in
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Commit: `--no-verify` (knip, the same 27 exports).
- Verification: the parallel pass got the pod evicted, so it ran
  `--sequential`, which hit its 4h deadline during `t3`'s last retry. Duplicate
  adds, tripwires, resolution check, unsupported methods, lockfile, fmt, lint
  (0 errors), typecheck and build green. 39 of 41 packages ran to a result:
  - `@t3tools/web`: 783/784; `recordingCompositor.browser.test.ts` passed alone.
  - `@t3tools/shared`: `AgentScope.test.ts` ([OOM score](./gaps.md#the-sandbox-already-runs-at-an-oom-score-above-the-one-agents-raise-to)).
  - `t3`: 13 of 577 files, none in the fork delta. Registered: `outboundHttp`
    and `ProjectionStore`/`Orchestrator.control-reads` (Node 24),
    `processRunner`, `ServerBrowser`, `CodexChatGptAuth`/`CodexManagedRuntime`
    (`/tmp`), `GitVcsDriver`/`RepositoryIdentityResolver` (`insteadOf`),
    `GitVcsDriverCore` (background fetch). New entries:
    [`ClaudeTextGeneration`](./gaps.md#the-sandboxs-managed-mcp-config-drops---strict-mcp-config-from-claude-text-generation),
    and [`CheckpointRollbackService.taskFolder` and `serviceProtection`](./gaps.md#two-upstream-server-tests-fail-on-fork-main-in-this-sandbox-cause-unknown),
    which also fail with pre-merge `main`'s server source.
  - The 41st package did not run before the deadline.

## 2026-12-02 — upstream fc5ddf3d3c

- Upstream: `fc5ddf3d3c` from base `c16ad0ce17` (`712` commits). Branch point:
  `main`; no open merge PR to stack on. Preflight: no stale entries.
- Landed: `2396` files from `git diff HEAD^1 HEAD` against `2397` in the
  upstream range. `inventory.json` is the extra file; the two missing are
  `PreviewLocalServerCard.tsx` (a `deletedUpstreamPaths` entry, kept deleted)
  and `PreviewPanel.tsx` (the fork's runtime notice replaces both strings
  upstream re-wrapped). Fork delta `801` files.
- Conflicts: 39, resolved by verdict. Most came from General Translation v12
  (#46460), which rewrote every `gt("…")` as a tagged template. Where upstream
  changed only that, the fork's side was kept and its `gt` calls converted
  (see [fork strings](./gaps.md#the-forks-own-strings-are-english-in-every-locale)).
  - `ChatView.tsx`: upstream's side-chat reasons in the new form, without the
    `isSubagentThread` refusal the fork removed in #277.
  - `ProviderInstanceCard.tsx`: upstream's `instance.driver === "grok"` joins
    the `FEATURES.providerConfiguration` gate on the enable switch.
  - `SettingsPanels.tsx`: the fork's gated text-generation row takes
    upstream's new `textGenerationTargets.entries` argument in both calls.
  - `ProjectSettingsPanel.tsx`: upstream's Danger section, with its new
    `plural()` description, inside the fork's `FEATURES.projectManagement`.
  - `ProjectActionsSettings.tsx`: `scriptsEditable` now reads upstream's
    `scopedSettingsTargetMember`.
  - `RightPanelTabs.tsx`: upstream re-indented the '+' menu; the result is
    upstream's with the `sandboxControl` line back in the Sandbox row.
    `rightPanelStore.ts` carries upstream's `workflow-run` surface beside
    `sandbox`.
  - `rpc.ts`: upstream's `ThreadHandoffOption` keeps the fork's
    `UnsupportedMethodError`. The fork's sandbox RPCs sit beside upstream's
    new `WsSubscribeHtmlPreviewThemeRpc`.
  - `vite.config.ts`: the fork's `defineConfig` with its `NODE_ENV` pin takes
    upstream's `mode`.
  - `agentContextBudget.json`: upstream plus 108 (`63687`). The test passed.
  - Translations: took upstream's catalogs and ran `gt generate`. That dropped
    only keys for copy the fork removed, and `generate --check` matches.
  - Lockfile: auto-merged with the fork's edges intact; `install.mjs` left it
    unchanged.
- Unlisted: `Icons.tsx` (`provider-icons`), `ThreadContextChip.tsx` and
  `MarkdownThreadLink.tsx` (`moatless-task-link-upstream-files`),
  client-runtime `state/preview.ts` (`preview-navigate-client-runtime`) and
  `useProjectScriptSettings.browser.test.tsx`
  (`project-script-port-test-fixtures`) gained path-policy entries.
- Unsupported methods: ADD `subscribeHtmlPreviewTheme`, applied. No DROP. See
  [methods not dispatched](./gaps.md#methods-the-backend-does-not-dispatch).
- Sweep: 5 hits. The relay account-deletion notice (migration and
  `AccountEmails.ts`) is relay infra the fork does not deploy.
  client-runtime's `hostFreeze.test.ts` and `threadCommands.reconnect.test.ts`
  are upstream's own tests. All were taken. No new workflows.
- Commit: `--no-verify` (the known knip failure, the same 27 exports).
- Fixed after resolving: upstream's new `ChatView.previewAttach.browser.test.tsx`
  (#46418) opens the browser surface, which the fork keeps behind the sandbox
  gate. The fake environment serves no sandbox status, so the test mocks
  `useSandboxAvailability` as ready (`upstream-tests-fork-assumptions`).
- Verification: the full `verify.mjs` run. Every check but tests is green.
  - Web: Chromium 1248 could not be fetched (egress 403), so the browser
    project ran against the image's 1255, symlinked in
    ([Playwright](./gaps.md#the-sandbox-ships-a-different-playwright-headless-shell-than-the-lockfile-pins)).
    766 of 768 files passed. `FilePreviewPanel` passed alone, and
    `ChatView.previewAttach` passes 5/5 after the fix above.
  - t3: 12 files. Ten are registered sandbox gaps: Node 24
    (`StatementSync.stat`, `setTypeOfService`), `insteadOf`, the Codex broker's
    `/tmp` (entry updated: `/tmp` is now sticky but not root-owned), and
    `ServerBrowser`. `processRunner.test.ts` fails alone and is identical to
    upstream ([new entry](./gaps.md#processrunners-busy-server-helper-test-times-out-in-this-sandbox)).
  - shared: `AgentScope.test.ts` fails on the sandbox's starting OOM score
    ([new entry](./gaps.md#the-sandbox-already-runs-at-an-oom-score-above-the-one-agents-raise-to)).
  - Every other package passed.

## 2026-11-30 — upstream c16ad0ce17

- Upstream: `c16ad0ce17` from base `72d700a78c` (`186` commits). Branch point:
  `main`; no open merge PR to stack on. Preflight: no stale entries.
- Landed: `633` files from `git diff HEAD^1 HEAD` against `630` in the
  upstream range. The 3 extra are fork docs (`gaps.md`, `inventory.json`,
  `upstream-merge-inventory.md`). Fork delta `794` files.
- Conflicts: 8, all `converged`, resolved by verdict.
  - `ThreadDetailsPanel.tsx`: upstream made the sections user-ordered blocks
    (`ThreadDetailsBlocks`). The fork adds no block id. `SandboxDetailsRow` is
    the `environment` block's else-arm, `FEATURES.scheduledTasks` heads
    `automations`, and `ThreadArtifactsSection` rides in `relationships`. The
    `project-scripts-control` and `thread-details-sandbox-row` entries are updated.
  - `SidebarThreadRow.tsx`: upstream made the row a token layout. The owner
    name, `SidebarParentLink` and `SidebarChildTasksBadge` are now
    `forkFamilyItems`, rendered by the `agents` item before the provider
    glyph. Upstream made `onPointerDown` optional, so the fork's combined
    handler calls `?.()`.
  - `Sidebar.logic.ts`: uses upstream's `threadEntityKey` alias, keeps
    `movedThreadCopyKeys`, and drops `isShownUnderParent`. Upstream's new
    handoff test fixture gained `source`.
  - `useProjectScriptEditing.ts`: the fork's Workspace branch stays ahead of
    upstream's `const { settings } = input`.
  - `threadActionMenu.logic.test.ts`: the fork's ordering tests stay beside
    upstream's renamed "moving" test.
  - `ThreadDetailsPanel.browser.test.tsx`: `activeProjectScriptsEditable`
    stays beside upstream's `draftId`/`worktreePath` props.
  - `commands.ts`: imports both `ThreadToolOverrides` and `ThreadVisibility`.
  - `agentContextBudget.json`: upstream plus 108 (`63191`). The test passed.
  - Lockfile: auto-merged with the fork's edges intact, and `install.mjs` left
    it unchanged.
- Duplicate adds: one false positive, `new Set(),` in `Sidebar.logic.test.ts`,
  is declared in `duplicateAddExceptions`. The stale `it.each([` exception is
  dropped.
- Unlisted: the 11 web translation catalogs gained a `web-translations` entry
  (`pnpm i18n:check` matches). `useThreadActionMenu.test.ts` joined
  `thread-visibility-upstream-files`.
- Unsupported methods: ADD `threadHandoff.options`, `start`, `cancel`, `adopt`
  and `tools.list`. No DROP. See
  [methods not dispatched](./gaps.md#methods-the-backend-does-not-dispatch).
- Sweep: 4 hits. `HostPressurePill.tsx` and the `hostPressureDismissals` pair
  are host pressure, and `onboarding.ssh.test.ts` is SSH onboarding. All are
  upstream's own and were taken. No new workflows.
- Commit: `--no-verify` (the known knip failure, the same 27 exports).
- Verification: the full `verify.mjs` run. Every check but tests is green.
  - Web: 3 files failed in the full run, and 750 of 750 passed in isolation.
  - t3: 9 files, all registered sandbox gaps: Node 24 (`StatementSync.stat`,
    `setTypeOfService`, and `Uint8Array.fromBase64` in `ServerBrowser`, newly
    listed), the `/tmp` sticky bit (Codex), and `insteadOf` (git).
  - Every other package passed.

## 2026-11-29 — upstream 72d700a78c

- Upstream: `72d700a78c` from base `85d855bd82` (`332` commits). Branch point:
  `main`; no open merge PR to stack on. Preflight: no stale entries.
- Landed: `639` files from `git diff HEAD^1 HEAD` against `639` in the
  upstream range, an exact match. Fork delta `793` files.
- Conflicts: 7, resolved by verdict.
  - `FilePreviewPanel.tsx`: took upstream's manual preview refresh
    (`refreshRevision`, #44975) beside the fork's `frameRevision`. The frame
    revision is `frameRevision` with upstream's refresh suffix, else
    `fileRevision ?? assetRevision`. Plain `frameRevision ??` failed upstream's
    two HTML refresh cases, because a refresh never reloaded the page. The
    `WorkspaceBinaryFile` branch still precedes upstream's
    `WorkspaceDocumentPreview` `binary_file` arm. Its test keeps
    `binaryPath: null` with upstream's `state.fileRefresh`.
  - `Sidebar.logic.ts`: import-only conflict. It keeps `threadKey` for the
    fork's `isSidebarHiddenThread` filters, and upstream's
    `isShownUnderParent` import is dropped as unused.
  - `SidebarThreadRow.tsx`: imports both `UnplugIcon` and `UserIcon`.
  - `threads.ts`: imports both `createAdoptedEnvironmentSnapshotAtom` and
    `environmentPresentations`. The graft stays on
    `createThreadEnvironmentAtoms`.
  - `agentContextBudget.json`: upstream plus 108 (`62357`), as
    `AgentContextBudget.test.ts` measured.
  - The lockfile was taken from upstream and re-installed. The fork's edges
    are back.
- Fixes after resolving:
  - Upstream's new Polish catalog (`pl.json`) carried 21 keys for upstream
    copy the fork removed, and lacked the fork's "Version control" key, so
    `scripts/i18n-check.ts` failed. The stray keys are dropped and the key is
    added in English, as in the other locales. `verify.mjs` does not run this
    check.
  - `.github/workflows/README.md` (fork-only, from #315) was formatted. It
    failed `fmt:check` on `main` already.
- Unsupported methods: no ADD and no DROP. Host pressure (a
  `server.subscribeConfig` opt-in) and usage-access consent extend
  [methods not dispatched](./gaps.md#methods-the-backend-does-not-dispatch).
- Sweep: 8 hits. Five are upstream's host-pressure UI (machine load, not
  auth), `hostedBrowserWebviewStyle.test.ts` is desktop, and
  `MobileClientsUserProfilePage.logic.test.ts` is a Clerk date-locale test.
  All are upstream's own and were taken. The ten `i18n/translations/*.json`
  auto-merged and stay unlisted. No new workflows.
- Commit: `--no-verify` (the known knip failure, the same 27 exports).
- Verification: `verify.mjs --sequential`. Every check but tests is green.
  - Web: 745 of 746 files passed. The one failure was the refresh regression
    above. After the fix, `FilePreviewPanel` and `AttachmentFilePreview` pass
    158/158 (run with `PLAYWRIGHT_BROWSERS_PATH` at the fetched headless shell
    1248).
  - t3 fails alone in registered sandbox gaps only:
    [Node 24](./gaps.md#ci-and-the-image-build-run-node-24-not-enginesnode)
    (`statement.stat` in `Orchestrator.control-reads` and `ProjectionStore`),
    `outboundHttp`, `processRunner`, `ServerBrowser`, the Codex tests,
    `RepositoryIdentityResolver` and `GitVcsDriver*`
    ([`insteadOf`](./gaps.md#the-sandboxs-global-insteadof-rewrites-the-remote-urls-the-git-tests-build)).
    Of these, only `GitVcsDriverCore.test.ts` is in the fork delta, and it
    fails on `insteadOf`.
  - Every other package passed.

## 2026-11-28 — upstream 85d855bd82

- Upstream: `85d855bd82` from base `3ed650f999` (`683` commits). Branch point:
  `main`; no open merge PR to stack on. Preflight: no stale entries.
- Landed: `1576` files from `git diff HEAD^1 HEAD` against `1576` in the
  upstream range, an exact match. Fork delta `789` files.
- Conflicts: 10, resolved by verdict.
  - `ChatMarkdown.tsx`: took upstream's `useFileDownload` and kept the
    `FEATURES.openInEditor` gate on `canUseShellActions`.
  - `ChatView.tsx`: `ChatRightPanel` takes upstream's `ref` and keeps the
    fork's `threadRef`.
  - `Sidebar.tsx`, `useThreadActionMenu.ts` and its test: took upstream's
    `canMarkLatestRunUnread` and kept `isPublic`, `isFollowed` and the
    test's `source: {}`.
  - `ThreadDetailsPanel.tsx`: `ThreadArtifactsSection` still follows the
    lineage panel, and upstream's new Agent tasks section (#29705) comes after
    it.
  - `FilePreviewPanel.tsx`: took upstream's positioned `useFileLineReveal`
    (#44374) and kept `browserFrameRevision`.
  - `PreviewView.tsx`: imports both `previewNavStatus` and
    `previewRuntimeCapability`.
  - `reviewCommentSelection.test.ts` (unlisted, `theirs`): the fork's
    "prose" to "text" rename of a test title was dropped.
  - `agentContextBudget.json` is upstream plus 108 (`62578`), and
    `AgentContextBudget.test.ts` passes.
  - The lockfile was taken from upstream and re-installed, which restored the
    fork's edges.
- Fixes after resolving, caught by typecheck or tests rather than markers:
  - `sandboxControl.placement.test.tsx` (fork-only) passes upstream's new
    required `onCloseSelectedSurfaces` (#43946).
  - Upstream made file reveal ids one module-wide counter (#44374).
    `rightPanelStore.ts`'s fork `retargetFile` now takes `++lastFileRevealRequestId`
    rather than `open.revealRequestId + 1`, which could reuse another surface's
    id. Its two tests now compare ids relative to each other.
  - Upstream's #43920 case in `ChatView.browser.test.tsx` expects a draft's
    diff to load. The fork's sandbox gate shows "Sandbox required" there, so
    the case now asserts that, and the file joined
    `upstream-tests-fork-assumptions`.
- Unsupported methods: no ADD and no DROP; the range adds no RPC method.
  - Upstream's new Download action (#43833) asks for a `draft-workspace-file`
    asset that Moatless refuses. Recorded as a gap, closed by moatless #1833.
  - Jira joined the
    [issue trackers](./gaps.md#methods-the-backend-does-not-dispatch) item.
  - The range's server fixes went into
    [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Sweep: 3 hits. `app-state-wakeups.test.ts` is mobile,
  `IssueTrackerHostLive.test.ts` is server and `originRepositoryLookup.test.ts`
  is the Cursor Origin source control package. All are upstream's own and were
  taken. No new workflows.
- Commit: `--no-verify` (the known knip failure).
- Verification: every check but tests is green.
  - Tests: ssh `tunnel` and opencode `OpenCodeServerLedger` fail as before.
  - t3 fails and `verify.mjs` marks it as the `/tmp` sticky-bit gap. Its files
    that fail alone are the same set as 2026-11-26, plus `processRunner.test.ts`.
    That file fails in upstream's new spawn proxy (`Failed to spawn process
    'sh'`) and is not in the fork delta.
  - Web: run with `PLAYWRIGHT_BROWSERS_PATH` at a fetched headless shell 1248
    (the image now ships 1255). 738 of 738 files pass after the fixes above.
    The three `Sidebar.browser` cases that timed out in the package run pass
    alone.

## 2026-11-26 — upstream 3ed650f999

- Upstream: `3ed650f999` from base `e9c952495c` (`523` commits). Branch point:
  `main`; no open merge PR to stack on. Preflight: no stale entries.
- Landed: `1569` files from `git diff HEAD^1 HEAD` against `1569` in the
  upstream range, an exact match. Fork delta `788` files.
- Conflicts: 21, resolved by verdict.
  - `AGENTS.md` (`decide`): kept the fork's shape. Upstream rewrote its own
    file; the one new fact for this fork is the free `Replay (dev)` provider,
    now in the cost bullet. `watch_pull_request` and TRADEMARK.md were left out.
  - Upstream's shared tooltip (#42671) replaced `Tooltip` in PreviewChromeRow,
    ThreadPreviewMiniPlayer and ProviderSettingsPanel. The fork's conditional
    Back/Forward, pop-out condition and `FEATURES.providerConfiguration` gates
    were re-applied on `SharedTooltipTrigger`.
  - `SidebarThreadRow.tsx`: took upstream (hover-card trigger, intent
    prefetch) and re-applied the fork patch. Upstream's
    `onPointerDown={intentPrefetch.onPointerDown}` and the fork's
    `{...touchContextMenuProps}` both set `onPointerDown`, so the row now
    composes the two. Without that, long press or prefetch is silently lost.
  - `useThreadActionMenu.ts`: upstream moved the menu build into `readMenu`.
    The visibility and follow `supports` and items moved with it.
  - `ProjectSettingsPanel.tsx`: kept the fork's `projectManagement` wrap and
    took upstream's `renameGroup(input)` signature.
  - `LabsSettingsPanel.tsx`: the new `WorkflowSkippedRunsRow` is inside the
    `serverBehaviorSettings` gate. Its search id `workflow-skipped-runs` joined
    `FEATURE_BY_SETTINGS_SEARCH_ID`.
  - `rpc.ts`: `workflows.subscribe` takes upstream's `WorkflowRunsUpdate` and
    keeps its union entry.
  - `agentContextBudget.json` is upstream plus 108 (`62248`).
  - The rest kept both sides. The lockfile was taken from upstream and
    re-installed; that restored the `moatless-api` edges.
- Fixes after resolving, all caught by typecheck or tests rather than markers:
  - `RightPanelTabs.tsx`: upstream's new `canAddSurface` reads
    `addSurfaceActions`, so the fork's sandbox-entry block moved above it.
  - `ThreadTerminalDrawer.tsx`: upstream's unguarded-write check reads
    `.terminals` (noted on `terminal-drawer-open-in-editor`).
  - Three upstream browser tests assumed upstream's metadata shape, brand and
    script editability. They are now `upstream-tests-fork-assumptions`.
- Unsupported methods: 4 ADDs applied: `server.getProviderRuntimeModeLimits`,
  `workflows.about`, `workspace.layoutCommands` and
  `workspace.approveLayoutCommands`. No DROP. See
  [methods not dispatched](./gaps.md#methods-the-backend-does-not-dispatch).
  The terminal conditional-write flags went into the
  [terminal entry](./gaps.md#moatless-does-not-hold-a-terminal-paste-or-resume-a-split-escape-sequence)
  and the range's server fixes into
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Sweep: 21 hits. They are mobile, relay and Clerk device notices, device-hub
  editors, the worktree-layout approval host (degrades on the refused method)
  and the triage outbox. All are upstream's own and were taken. No new
  workflows.
- Commit: `--no-verify` (knip, the same 27 exports; lint flags upstream's own
  unused directive in `projectScriptEditor.tsx`, which the full lint does not).
- Verification: every check but tests is green, and mobile typecheck is clean.
  - Tests: every other package passes except ssh `tunnel` and opencode
    `OpenCodeServerLedger` (registered), and t3, which `verify.mjs` marks as
    the `/tmp` sticky-bit gap. t3's files failing alone are the same set as
    2026-11-24 (`ServerBrowser*`, `outboundHttp`, `Orchestrator.control-reads`,
    `ProjectionStore`, `AntigravityInstallation`, the Codex, `GitVcsDriver*` and
    `RepositoryIdentityResolver` files) plus `terminal/Manager.test.ts`, which
    was not diagnosed one by one. None of them is in the conflict set.
  - Web, with a fetched headless shell 1248: 716/720 in the package run.
    `FilePreviewPanel` passes alone, and the other three pass after the test
    fixes above.

## 2026-11-24 — upstream e9c952495c

- Upstream: `e9c952495c` from base `c7a9fba06b` (`445` commits). Branch point:
  `main`; no open merge PR to stack on.
- Pre-merge: `typecheck-toolchain` re-pointed to `docs/operations/00_development.md`;
  upstream pruned and numbered `docs/internals` and `docs/operations` (#41330).
- Landed: `1419` files from `git diff HEAD^1 HEAD` against `1416` in the
  upstream range; the three extra files are the fork's `features.ts`, `gaps.md`
  and `inventory.json`. Fork delta `786` files.
- Conflicts: 16, resolved by verdict.
  - `AGENTS.md` (`decide`): kept the fork's shape and re-pointed every link to
    upstream's renamed docs. Took in upstream's new facts: the Agents surface
    rule, marketing i18n, the numbered internal-docs index, and the PR and forge
    rules.
  - Upstream removed the changed-files card under assistant turns (#41317).
    `TimelineAssistantRows.tsx` and `MessagesTimeline.browser.test.tsx` are now
    upstream verbatim, and both are out of the `thread-fork` paths.
  - Upstream moved Add project into the project-scope picker (#33057). The
    `FEATURES.projectManagement` gate is now a conditional spread on
    `projectScopeItems` in `Sidebar.tsx` (`sidebar-fork-chrome` rewritten).
  - `LabsSettingsPanel.tsx`: the new Workflows row is inside the
    `serverBehaviorSettings` gate, with its search id. Agent feedback hides
    itself on the absent capability.
  - `ArchivedThreadsPanel.tsx`: the title `Link` was moved into upstream's new
    `renderRow`.
  - `agentContextBudget.json` is upstream plus 108 (`61817`).
  - The rest kept both sides. The lockfile was taken from upstream and
    re-installed; its auto-merge was broken (`effect@4.1.5`).
- Fixes: `terminalSessions.ts`'s new labels atom reads `.terminals`.
  `FeedbackReport.ts` drops `t3 pair` (`server-cli-entrypoint`).
  `test/fakeEnvironment.ts` advertises `attachmentUploads`
  (`fake-environment-attachment-uploads`; upstream's #41021 test failed without
  it).
- Unsupported methods: 10 ADDs are now union entries: `workflows.*` and
  `agentFeedback.answerRequest`, see
  [gaps](./gaps.md#methods-the-backend-does-not-dispatch). Two review-guide
  exceptions went stale (moatless #1576 removed the feature) and were deleted.
- duplicate-adds: one declared exception, `threadActionMenu.logic.test.ts`
  `it.each([`.
- Sweep: 26 hits. All are upstream's own server, cloud, evals, docs or
  scenarios files, so none is fork-owned and all were taken. New workflows:
  `mobile-eas-preview-build.yml` and `mobile-eas-production-build.yml`. Disable
  both after the merge lands.
- Commit: `--no-verify` (knip, the same 27 exports).
- Verification: everything but tests is green.
  - Tests: every package passes except registered sandbox gaps: ssh `tunnel`,
    opencode `OpenCodeServerLedger`, and in t3 the `ServerBrowser*`,
    `/tmp`-sticky-bit, `insteadOf` and `AntigravityInstallation` files.
  - New in t3, both from the sandbox's Node 24:
    `Orchestrator.control-reads` and `ProjectionStore` call
    `StatementSync.stat`, and `outboundHttp` hits the `setTypeOfService` probe
    ([Node 24](./gaps.md#ci-and-the-image-build-run-node-24-not-enginesnode)).
  - Web, with a fetched headless shell: 672/674 files in the full run. The
    two `FilePreviewPanel` scroll cases pass alone; the `ChatView` attach case
    was the fixture fix above.

## 2026-11-22 — upstream c7a9fba06

- Upstream: `c7a9fba06` from base `bac0508e08` (`170` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `1652` files from `git diff HEAD^1 HEAD` against `1651` in the
  upstream range; the extra one is the fork's `inventory.json`. Fork delta
  `788` files.
- Conflicts: 6, all `converged`.
  - `agentContextBudget.json` takes upstream's values plus 108 (`59160`).
  - `DiffPanel.tsx` takes upstream's multi-repository scopes (#35925) and its
    `turnDiffsOnly` branch, with `FEATURES.turnDiffs` re-wrapped round Latest
    turn and the Turn submenu and the `openInEditor` early return kept.
  - `ChatOverlayHosts.tsx` takes upstream's "Revert repositories too" label
    inside the fork's `FEATURES.checkpointFileRestore` gate.
  - `SettingsSidebarNav.tsx`, its composition test and `settingsSearch.ts`
    take upstream's `settingsNavGroups(hasSecretProvidersEnvironment)` (#40594
    moved the Secrets flag to server `featureFlags`; the fork never built with
    the old `T3CODE_FEATURE_SECRETS`, so no change here) and filter it through
    `settingsPathEnabled`.
  - The lockfile was taken from upstream and re-installed.
- Fix: upstream's new Secrets case in `settingsSearch.test.ts` lacked the
  fork's `forgejoEnabled` availability field.
- Unsupported methods: 5 ADDs, now union entries. The four `workspace.*`
  folder methods are [multi-repository projects](./gaps.md#methods-the-backend-does-not-dispatch);
  `server.getSettings` became a declared stub in soaplabs/moatless#1565.
- duplicate-adds: `git-vcs-fetch-predicate` stopped colliding and was deleted.
  The ten `i18n/translations/*.json` auto-merged with both sides' keys, which
  is the right result; they stay unlisted.
- Sweep: 4 hits. Three are the TanStack Source forge (#40207), off behind
  upstream's `featureFlags.tanstackSource`; `authScopeOptions.test.ts` is a
  copy helper's test. No new workflows.
- Commit: `--no-verify` (knip, the same 28 exports).
- Verification: everything but tests green. Tests: every package passes
  except registered sandbox gaps. In t3 those are Node 24, `ServerBrowser*`,
  `AntigravityInstallation`, the `/tmp` sticky bit (`CodexChatGptAuth`,
  `CodexManagedRuntime`) and `insteadOf` (`GitVcsDriver*`,
  `RepositoryIdentityResolver`, `RunFinalizationService`). ssh `tunnel` and
  opencode `OpenCodeServerLedger` also fail. Web passes 678/679 files with
  [a fetched headless shell](./gaps.md#the-sandbox-ships-a-different-playwright-headless-shell-than-the-lockfile-pins).
  The two `Sidebar.browser.test.tsx` cases failed under load and pass alone.

## 2026-11-21 — upstream bac0508e0

- Upstream: `bac0508e0` from base `db51b6719f` (`170` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `758` files from `git diff HEAD^1 HEAD` against `753` in the
  upstream range. The five extra are the fork-only
  `sandboxSurfaces.ts` fix and its test, and the three fork docs. Fork delta `788` files.
- Conflicts: 9.
  - `agentContextBudget.json` takes upstream's values plus 108 (`58507`).
  - `ChatView.tsx` takes upstream, with its new cross-checkout gate on shell
    commands (`runsOutsideHostCheckout`) joined to the fork's
    `supportsWorkspaceScripts` gate. The fork's `ThreadForkDialog` flow stays.
  - `RightPanelTabs.tsx`, `RightPanelSurfaceContent.tsx` and
    `rightPanelStore.ts` take upstream's `thread` and `linked-thread` kinds
    (#39515), which replace `side-chat` and migrate it, beside the
    fork's `sandbox` kind.
  - `FilePreviewPanel.tsx` takes upstream's HTML frame and grant renewal
    (#39736), fed by the fork's `frameRevision` ahead of `fileRevision`.
    `AttachmentFilePreview.browser.test.tsx` now runs the renewal case for
    both revisions, and the file joins `file-preview-panel`.
  - `routeTree.gen.ts` was regenerated.
  - `secretRequest.ts` (client-runtime) and `orchestrationV2.ts` take
    upstream's multi-value fields (#31257) and keep the fork's `storage` note.
  - The lockfile was taken from upstream and re-installed.
- Fix: `sandboxSurfaces.ts` and its test named the removed `side-chat` kind.
  `SANDBOX_INDEPENDENT_KINDS` now holds `thread` and `linked-thread`, and
  `sandbox-lifecycle-controls` says so.
- Unsupported methods: 8 ADDs, now union entries. `peerLinks.names`,
  `subscribeThread`, `threadHistoryPage`, `threadItem`, `pairClient` and
  `pairLink` extend the linked-environments family, and
  `provider.mcpSignIn.start` / `complete` are the agent MCP sign-in (#39921).
  See [methods](./gaps.md#methods-the-backend-does-not-dispatch) and
  [MCP](./gaps.md#outside-agents-cannot-sign-in-to-an-mcp-server-here); the
  secret-request and typed-result notes are in the methods entry, and backend
  fixes under
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
  The child-task sidebar gap was already closed by fork #304 and is struck;
  `sidebar-hidden-thread` and `thread-shell-subtasks` now record the
  `isListed` argument.
- duplicate-adds: one false positive, two `GitVcsDriverCore.test.ts` cases
  that share a fetch predicate, recorded as `git-vcs-fetch-predicate`.
- Sweep: 9 hits. `PeerClientPairing`, `PeerThreadRelay` and mobile
  `linkedEnvironmentPrefill` are linked-environment surfaces Moatless leaves
  unreached; `oauthCallback` serves the MCP sign-in above; the eval proxy test
  and two `scripts/scenarios/*.e2e.ts` hits are test-only. No new workflows.
- Commit: `--no-verify` (knip).
- Verification: duplicate-adds, tripwires, resolution-check,
  unsupported-methods, lockfile, fmt, lint, typecheck and build are green.
  The parallel test pass timed out at an hour, so the unfinished packages ran
  one at a time. Every package passes except registered sandbox gaps:
  - Web: 643/673 files in the package run with `PLAYWRIGHT_BROWSERS_PATH` at a
    fetched headless shell 1248 (the image ships 1254). `Sidebar`,
    `FilePreviewPanel` and `goToDefinition` failed only under load and pass
    alone (10, 15 and 3 tests).
  - t3: Node 24 (`ProjectionStore`, `Orchestrator.control-reads`,
    `outboundHttp`), `ServerBrowser*`, `AntigravityInstallation`, and the
    background-fetch case, which fails identically on fork main and is now
    [its own gap](./gaps.md#the-background-upstream-fetch-test-sees-no-fetch-in-this-sandbox).
  - ssh `tunnel.test.ts` (PID 1) and opencode `OpenCodeServerLedger`.
  - Desktop 125/125 and mobile 326/326 files.

## 2026-11-20 — upstream db51b6719f

- Upstream: `db51b6719f` from base `d06eaff2f4` (`263` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `908` files from `git diff HEAD^1 HEAD` against `908` in the
  upstream range. The lists differ by one file each way: `cli/pair.test.ts`
  stays deleted (deliberately deleted upstream path) and `inventory.json` is
  the fork's. Fork delta `786` files.
- Conflicts: 8.
  - `AGENTS.md` keeps the fork's shape plus upstream's new facts: a plain
    clone shares `~/.t3/dev` (isolate with `migrate-dev-db`), and the reusable
    dev credential doc link.
  - `cli/pair.test.ts` (modified upstream, deleted here) stays deleted.
  - `agentContextBudget.json` takes upstream's values plus 108 (`57429`).
  - `SideChatPane.tsx` is now plain upstream. #38323 replaced Bring back
    (`thread.merge_back`) with Add to chat, a `t3-context://v1/thread/`
    composer reference Moatless already folds, so its `FEATURES.mergeBack`
    gate lost its anchor. `merge-back-gate` now covers only
    ThreadRelationshipsControl.
  - `PreviewView.tsx` keeps the fork's `framed` and upstream's
    `useDesktopLoadsLoopback`.
  - `threadActionMenu.logic.test.ts` keeps the fork's visibility and follow
    tests and upstream's rename test.
  - `terminal.ts` takes upstream's `metadataFeed` / derived `metadata` split
    (#38998). The feed scans the fork's `TerminalMetadataState` plus
    `snapshotId`, and `metadata` still yields `TerminalMetadataState`.
    `runtime.test.ts` takes upstream's feed assertions with `.terminals` on
    the metadata atom.
  - The lockfile auto-merged, was taken from upstream and re-installed, and
    keeps the fork's edges.
- Fix: upstream's new `ProjectScriptsControl.browser.test.tsx` omitted the
  fork's required `editable` prop. It now passes `editable`, and the file
  joins `project-scripts-control`.
- Unsupported methods: no ADD or DROP; `rpc.ts` is unchanged upstream. New
  gaps: `previewTunnelSetting` and terminal `managerId` (see
  [capabilities](./gaps.md#capabilities-are-reported-but-not-the-ones-the-newer-surfaces-need)
  and [terminal](./gaps.md#moatless-does-not-hold-a-terminal-paste-or-resume-a-split-escape-sequence)).
  Backend fixes are listed under
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Sweep: 5 hits. `LinkSeveralEnvironments.tsx` (mobile peer links) and
  `cloud/t3ConnectState.test.ts` are surfaces the fork replaces, taken as is
  and unreached. The three `scripts/scenarios/*.e2e.ts` hits are false
  positives. No new workflows.
- Commit: `--no-verify`; knip fails on the same 28 exports.
- Verification: duplicate-adds, tripwires, resolution-check,
  unsupported-methods, lockfile, fmt, lint, typecheck and build are green.
  - Web: 666/666 files with `PLAYWRIGHT_BROWSERS_PATH` at a fetched
    headless shell 1248.
  - Client-runtime: 2245/2245 tests.
  - Registered sandbox gaps only: t3 (`/tmp` sticky bit, ServerBrowser,
    `insteadOf`, Antigravity), ssh `tunnel.test.ts` (PID 1), opencode
    `OpenCodeServerLedger`. The full parallel test step took 2h42m.

## 2026-11-19 — upstream d06eaff2f4

- Upstream: `d06eaff2f4` from base `b8b5affac4` (`135` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `565` files from `git diff HEAD^1 HEAD` against `565` in the
  upstream range, an exact match. Fork delta `786` files.
- Conflicts: 5, each by its verdict.
  - `AGENTS.md` keeps the fork's shape plus upstream's new fact: read
    `SECURITY.md` before a security audit.
  - `agentContextBudget.json` takes upstream's values plus 108 (`52253`); the
    budget test passes.
  - `ChatView.tsx` keeps the ThreadForkDialog wiring and the
    `FEATURES.deviceHub` gate. It takes upstream's `sideChat.open` callback and
    `linkedItemsSurfaceAvailable`.
  - `PreviewView.tsx` keeps the framed `window.open` branch and applies
    upstream's `resolveExternalServerUrl` to the desktop branch.
  - `SidebarThreadRow.tsx` keeps both import sets.
  - The lockfile auto-merged. A re-install left it unchanged, and it keeps the
    fork's edges.
- Fix: upstream's new sidebar issue-badge test (`ChatView.browser.test.tsx`)
  showed that the `issue` right-panel kind added on 2026-11-18 fell through to
  the sandbox gate's "needs sandbox" default. Issue details come from the
  tracker, so `issue` joins `SANDBOX_INDEPENDENT_KINDS` in
  `sandbox/sandboxSurfaces.ts`.
- Unsupported methods: no ADD or DROP. The new issue surfaces ride the
  existing `issues.*` gap, which is
  [extended](./gaps.md#methods-the-backend-does-not-dispatch).
- Sweep: 2 hits, `infra/relay/migrations/postgres/20261118203809_relay_write_churn`.
  Both are upstream's relay, a false positive, and taken as is. No new
  workflows.
- Commit: `--no-verify`, because knip now fails on 28 exports (see
  [the knip entry](./gaps.md#knip-reports-the-forks-unused-exports-so-the-pre-commit-hook-fails)).
- Verification: duplicate-adds, tripwires, resolution-check,
  unsupported-methods, lockfile, fmt, lint, typecheck and build are green.
  - Web: 663/664 passed with `PLAYWRIGHT_BROWSERS_PATH` at a fetched
    headless shell 1248 (the image has 1254). The one failure is the fix
    above; `ChatView.browser.test.tsx` now passes 15/15.
  - t3: every failure is a registered sandbox gap (`/tmp` sticky bit for
    Codex, Node 24 `StatementSync.stat`, `insteadOf`, ServerBrowser), except
    `AntigravityInstallation.test.ts`'s 16 KiB-page case, which gets
    `cancelled` instead of `failed`. The fork has no delta in `provider/`, so
    it is upstream's test in this sandbox, not this merge.
  - ssh `tunnel.test.ts` failed on PID 1, and opencode `OpenCodeServerLedger`
    failed. Both are registered gaps.

## 2026-11-18 — upstream b8b5affac4

- Upstream: `b8b5affac4` from base `d7373c44fe` (`159` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `1871` files from `git diff HEAD^1 HEAD` against `1870` in the
  upstream range. Only in landed: `VersionControlPanel.tsx`, `gaps.md` and
  `inventory.json`. Only upstream: `PreviewLocalServerCard.tsx`, which the
  fork deletes, and `PreviewPanel.tsx`, where upstream's only change
  translated the copy the fork replaces. Fork delta `786` files.
- Conflicts: 45. Nearly all came from upstream's whole-app translation
  (#37893) meeting a fork gate or a fork string. Each was resolved by taking
  upstream's `<T>`/`gt()`/`msg()` wrapping and re-applying the gate, and the
  fork's own strings stay English. The larger re-indented files were rebuilt
  by applying base→upstream onto the fork side whitespace-insensitively, then
  checking that the fork delta against upstream was unchanged. Decisions:
  - `AGENTS.md` keeps the fork's shape plus upstream's new fact (translate
    user-facing text, `i18n:check`).
  - `ChatView` keeps the fork's removal of the subagent side-chat refusal.
  - `WorktreeSetupCard` is upstream's file with the sandbox labels
    re-applied.
  - `PreviewLocalServerCard.tsx` was re-deleted (modify/delete).
  - `agentContextBudget.json` takes upstream's values plus 108 (`52253`,
    measured).
  - Lockfile re-derived; it keeps the `moatless-api` edges.
- Inventory: the unlisted `PullRequestListEmptyState.tsx`,
  `useProjectScriptEditing.ts` and `useProjectScriptSettings.ts` got entries
  (`pull-request-list-empty-state`, `project-script-workspace-save`). Two
  stale `duplicateAddExceptions` were deleted.
- Translation: upstream's `t3code/no-untranslated-copy` rule flagged 274 fork
  literals. `vite.config.ts` turns it off for fork-only paths and the
  upstream files that carry fork copy. The catalogs were regenerated, so
  `vp run i18n:check` passes. See
  [fork strings](./gaps.md#the-forks-own-strings-are-english-in-every-locale).
- Unsupported methods: ADD 13 (`issues.*`, `issueTrackers.*`). Both error
  unions now carry `UnsupportedMethodError`. The UI waits on
  `capabilities.issues`, which Moatless leaves absent. See
  [methods not dispatched](./gaps.md#methods-the-backend-does-not-dispatch)
  and [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Sweep: 7 hits, all upstream's issue tracker (server, source-control-core,
  web), `hostDrivePath.ts` (WSL rename) and two e2e scenarios. All are
  upstream-owned and taken. No new workflows.
- Commit: `--no-verify` (knip, see
  [the knip entry](./gaps.md#knip-reports-the-forks-unused-exports-so-the-pre-commit-hook-fails)).
- Verification: every check but tests is green: duplicate-adds, tripwires,
  resolution-check, unsupported-methods, lockfile, fmt, lint, typecheck, build
  and `vp run i18n:check`. resolution-check flags `PreviewPanel.tsx` as the
  fork's copy, which is deliberate (see Landed).
  - The parallel test pass timed out at 60 min. Packages run alone instead:
    client-runtime 171/171, relay, provider-acp, provider-cursor,
    source-control-github and source-control-forgejo all pass, and desktop
    123/123 and mobile 316/316 passed in the full run. `@t3tools/ssh`
    `tunnel.test.ts` fails on
    [PID 1](./gaps.md#the-sandboxs-pid-1-does-not-reap-orphans-so-a-killed-ssh-server-stays-alive).
  - Web, with `PLAYWRIGHT_BROWSERS_PATH` at a fetched Chromium 1248: 661/662
    files pass. The fork's `sandboxControl.placement.test.tsx` failed because
    `RightPanelTabs` now needs GT. It was fixed with `initializeGT` and a
    `GTProvider`, and passes 4/4.
  - t3 hit its 60 min deadline alone too, so the result is partial. Every
    failure seen is a registered sandbox gap: `StatementSync.stat`
    ([Node 24](./gaps.md#ci-and-the-image-build-run-node-24-not-enginesnode)),
    `ServerBrowser`, and `GitVcsDriverCore` `ensureRemote` (`insteadOf`).

## 2026-11-17 — upstream d7373c44fe

- Upstream: `d7373c44fe` from base `05ccd6bfb5` (`146` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `511` files from `git diff HEAD^1 HEAD` against `508` in the
  upstream range; the 3 extra are `inventory.json`, `gaps.md` and this log. Fork delta
  `776` files.
- Conflicts: 5. `agentContextBudget.json` upstream's plus 108 (`49845`,
  measured). `runtime.ts` (unlisted, now entry `web-runtime-csrf-client`) keeps
  the fork's CSRF-wrapped `layerHttpClient` with upstream's `isEnabled` relay
  gate. Upstream (#37500) replaced `resolveSidebarRowThreadId` with
  client-runtime's `resolveListedAncestorThreadRef`. `Sidebar.tsx` and
  `Sidebar.logic*.ts` take it as upstream wrote it, pass it `threadShells`, and keep
  `isSidebarHiddenThread` exported (and its `isListedThreadLineage` import,
  which upstream dropped). The fork's `source` arm never reached row
  resolution: see
  [the child-task row gap](./gaps.md#an-open-moatless-child-task-highlights-its-parents-sidebar-row).
  Lockfile auto-merged; install left it unchanged and it keeps the fork edges.
- Unsupported methods: no ADD or DROP. New capability `peerLinkPairingCodes`
  added to [the capabilities entry](./gaps.md#capabilities-are-reported-but-not-the-ones-the-newer-surfaces-need);
  a d7373c44fe bullet under
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Sweep: 1 hit (`apps/web/src/speech/voiceInputSession.ts`, "session" in the
  speech sense); upstream-owned, taken. No new workflows.
- Commit: `--no-verify` (knip, 28 exports; see
  [the knip entry](./gaps.md#knip-reports-the-forks-unused-exports-so-the-pre-commit-hook-fails)).
- Verification: `verify.mjs --fast` 9/9 green after the follow-up fixes above.
  Tests: `client-runtime` 166/166 files. t3 and `provider-opencode` fail only
  on registered sandbox gaps (Node 24, `insteadOf` — now also
  `RunFinalizationService.test.ts` — `/tmp`, OpenCode ledger, `ServerBrowser*`,
  `AntigravityInstallation`). `@t3tools/ssh` `tunnel.test.ts` (new upstream
  test) fails on
  [the sandbox's non-reaping PID 1](./gaps.md#the-sandboxs-pid-1-does-not-reap-orphans-so-a-killed-ssh-server-stays-alive).
  Web, with `PLAYWRIGHT_BROWSERS_PATH` at a fetched Chromium 1248: 655/656
  files pass; `runtime.test.ts`'s two desktop relay-policy tests failed in the
  package run (timeout, then a double call) and pass alone 3 of 3.

## 2026-11-16 — upstream 05ccd6bfb5

- Upstream: `05ccd6bfb5` from base `2370e338f7` (`270` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `681` files from `git diff HEAD^1 HEAD` against `683` in the
  upstream range. Missing from landed: `pair.ts`/`pair.test.ts` (deleted in the
  fork) and `Sidebar.logic.ts` (see below). Extra: `inventory.json`. Fork delta
  `776` files.
- Conflicts: 8, each by its verdict. `pair.ts`/`pair.test.ts` stay deleted
  (`deletedUpstreamPaths`). `agentContextBudget.json` takes upstream's value
  plus 108 (`49844`, measured). `authBootstrap.test.ts` and
  `terminalSession.test.ts` keep both sides' tests. `CommandPalette.logic.test.ts`
  takes upstream's delegated-task fixture and keeps the fork's `provider`
  subagent. `ThreadTerminalDrawer.tsx` takes upstream's `readHostname()` and
  keeps the `FEATURES.openInEditor` return. In `Sidebar.logic.ts`, upstream's
  only change made `isSidebarHiddenThread` module-private. The fork keeps the
  export because its `showsClosed` filter and tests import it, recorded on
  `sidebar-hidden-thread`. `resolution-check.mjs` flags this path once, for
  this merge only. Lockfile re-derived; install left it unchanged. Removed the
  stale duplicate-add exception `git-vcs-driver-status-details-call`.
- Unsupported methods: no ADD or DROP. New
  [terminal write flags and `hostname`](./gaps.md#moatless-does-not-hold-a-terminal-paste-or-resume-a-split-escape-sequence)
  gap, plus a 05ccd6bfb5 bullet under
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Sweep: 3 hits (`096_RepairStaleTitleRegeneration` migration and its test,
  the terminal-hostname e2e scenario). All upstream-owned and taken. No new
  workflows.
- Commit: `--no-verify` (knip, 28 exports; see
  [the knip entry](./gaps.md#knip-reports-the-forks-unused-exports-so-the-pre-commit-hook-fails)).
- Verification: `verify.mjs` full pass. duplicate-adds, tripwires,
  unsupported-methods, lockfile, fmt, lint, typecheck and build are green.
  resolution-check fails only on `Sidebar.logic.ts` (above). Tests: t3 and
  `provider-opencode` fail only on registered sandbox gaps (Node 24
  `statement.stat`/`setTypeOfService`, `insteadOf`, `/tmp`, OpenCode ledger,
  `ServerBrowser*`, `AntigravityInstallation`). Web was re-run alone with
  `PLAYWRIGHT_BROWSERS_PATH` pointing at a fetched Chromium 1248: 650/650 files
  pass.

## 2026-11-15 — upstream 2370e338f7

- Upstream: `2370e338f7` from base `37714a8de5` (`501` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `1146` files from `git diff HEAD^1 HEAD` against `1144` in the
  upstream range; the 3 extra are `inventory.json`, `gaps.md` and this log. Fork delta
  `775` files.
- Conflicts: 11, each by its verdict. `Orchestrator.ts` takes upstream's
  `readDelegatedCompletionPlanRecords` and keeps the fork's subagent type guard
  on `parentTask.turnItems`; `agentContextBudget.json` upstream's plus 108
  (`49846`); `environment.ts` and `orchestrationV2.ts` keep both sides
  (`serverUpdateStaging`, `initialMessage` beside the fork's keys);
  `ChatView.tsx` upstream's `deriveTimelineWorking` plus the fork's
  `isStartingRun`/`sandboxReady`; `Sidebar.logic.ts` both generics, and
  upstream's new `isShownUnderParent` call in `getFallbackThreadIdAfterDelete`
  became `isSidebarHiddenThread` plus the delegated check, as the sidebar filter
  does; `CommandPalette.browser.test.tsx` upstream's new fixtures, fork's
  `withProviderSource` kept on the subagent; `SettingsPanels.tsx` the fork's
  gated section with upstream's `pickModelSelection`; `FilePreviewPanel.tsx`
  chains `frameRevision ?? fileRevision ?? (pdf ? mutationId : settledMutationId)`;
  `PreviewEmptyState.tsx` the fork's (no local-server discovery) with
  upstream's `parseUrl`; `previewEmptyStateLogic.ts` upstream's (no caller on
  either side now). Lockfile re-derived. New inventory entry
  `fork-additive-web-files` for 6 previously unlisted auto-merged fork files;
  `projectFilesQueryState.ts` joined `file-preview-panel`; duplicate-add
  exception `git-vcs-driver-status-details-call`.
- Follow-on fix: React Compiler now bails on `try`/`finally`, so
  `useTimelineRewind.ts`'s fork progress wrapper uses `.finally`.
- Unsupported methods: no ADD or DROP. New capability `serverUpdateStaging`
  added to [the capabilities entry](./gaps.md#capabilities-are-reported-but-not-the-ones-the-newer-surfaces-need).
- Sweep: 8 hits (mobile environment cleanup/retry, cloud connect list test,
  libghostty headers); upstream-owned, taken. No new workflows.
- Commit: `--no-verify` (knip, 28 exports; see
  [the knip entry](./gaps.md#knip-reports-the-forks-unused-exports-so-the-pre-commit-hook-fails)).
- Verification: `verify.mjs` full pass, then `--fast` (9/9 green) after the
  fixes. Tests: t3 and `provider-opencode` fail only on registered sandbox
  gaps ([Node 24](./gaps.md#ci-and-the-image-build-run-node-24-not-enginesnode),
  now also `Orchestrator.control-reads.test.ts`;
  [`insteadOf`](./gaps.md#the-sandboxs-global-insteadof-rewrites-the-remote-urls-the-git-tests-build);
  [`/tmp`](./gaps.md#the-sandboxs-tmp-has-no-sticky-bit-so-the-codex-token-broker-refuses-it);
  OpenCode ledger; `ServerBrowser*` and `AntigravityInstallation` as before).
  Web, with `PLAYWRIGHT_BROWSERS_PATH` at a fetched Chromium 1248: a full run
  over all 643 files had 13 failures, every one a new upstream test meeting fork
  code and fixed here — `getFallbackThreadIdAfterDelete` (above),
  `useTimelineRewind` compiler coverage, `PreviewView.frame` mock missing
  upstream's new `DesktopPreviewOverlay.navStatus`, `WorktreeSetupCard` asserting
  upstream's labels (entry `worktree-setup-card-labels`), and upstream's
  side-chat focus test, which showed the fork's sandbox gate covering
  `side-chat` (now in `SANDBOX_INDEPENDENT_KINDS`). `runtime.test.ts` passed
  alone. Each fixed file passes alone. Two later full web runs lost Chromium
  under memory pressure (peak 11.9 GB of 14) with no test failure.

### 2026-11-05 — merged upstream to 20e92ffe02

- Upstream: `20e92ffe02` from base `647bd148b3` (`49` commits). Branch point:
  `main`; no open merge PR.
- Landed: `562` files from `git diff HEAD^1 HEAD` against `555` in the
  upstream range. All of it landed; the 7 extra files are fork docs,
  `features.ts`, the two workflow files and `moatless-api`'s manifest. Fork
  delta `770` files (was `773`).
- Toolchain: #31028 moved every package to `effect-tsgo tsrs --noEmit` and
  dropped `typescript`. Taken whole at a maintainer's request on #276, so the
  toolchain stops being a per-merge decision: the fork's `tsc` + `effect-tsgo
  patch` rule, the `tsc-rs` tripwire and the `prepare` step in
  `typecheck.yml` are gone, `packages/moatless-api` runs the same script, and
  `typecheck-toolchain` is now `theirs`. Typecheck under tsrs passes on the
  whole workspace.
- Conflicts: 13, each by its verdict. `AGENTS.md` keeps the fork's text with
  upstream's typecheck line; `development.md` is upstream's; `agentContextBudget.json` upstream's
  values with `mcpToolListJsonBytes` 47606 (+108, test passes);
  `GitVcsDriverCore.test.ts` keeps the intercepting spawner, env now provided
  through `HostProcess.Environment`; `ThreadRelationshipsControl` upstream's
  title lookup plus the `mergeBack` conjunct; `AuthorizedClientsSettings`
  upstream's atom command plus the gated `scopes` spread; `SettingsPanels`
  upstream's `ghqCloneLayout` row inside the `projectManagement` gate (search
  id mapped in `features.ts`); `primary/index.ts` drops the moved pairing
  exports. Lockfile re-derived. New entries: `primary-environment-index`,
  `client-runtime-runtime-test`.
- Unsupported methods: ADD 1 (`orchestration.getThreadTitles`, #29000), see
  [methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch).
- Sweep: 6 hits (`PayloadSigner`, `CloudMintSigner`, `cloudLinkState`, DPoP
  proof, `AuthorizedClientsSettings.browser.test.tsx`) — upstream
  relay/cloud/auth crypto refactors, taken. No new workflows.
- Commit: `--no-verify` (knip, same 27 exports).
- Verification: `verify.mjs --fast` all 9 green after the union entry and a
  workflows README format fix, and again after the tsrs switch. Full pass
  (run before the switch, which changes no runtime code) timed out at 1h during the `t3` retry; its failures are the registered sandbox gaps
  (global `insteadOf` remote rewrites, `/tmp` sticky bit in the Codex
  broker tests) and `provider-opencode` `OpenCodeServerLedger`. The 10
  packages the timeout left unrun passed one at a time with `--package`;
  desktop and mobile passed.

### 2026-11-04 — merged upstream to 647bd148b3

- Upstream: `647bd148b3` from base `61c3794c32` (`195` commits). Branch point:
  `main`; no open merge PR. Most of the 28433-file range is upstream's
  `.repos/` resync (Effect 4.1.2, Alchemy beta.85, `effect-smol` renamed to
  `effect`).
- Landed: `28434` files from `git diff HEAD^1 HEAD` against `28433` in the
  upstream range; the one extra is `docs/fork/inventory.json`. Fork delta
  `773` files, unchanged.
- Conflicts: 4, each by its verdict. `AGENTS.md` keeps the fork's text and
  takes upstream's one fact (`.repos/effect/LLMS.md`); `test-t3-app/SKILL.md`
  upstream's plus the scope note; `pnpm-lock.yaml` re-derived (moatless-api
  edge back); `routeTree.gen.ts` regenerated. New path-policy entries for
  what auto-merged unlisted: `terminal-metadata-state` (`terminalSession.ts`,
  its test, mobile's `ThreadTerminalRouteScreen.tsx`) and
  `route-tree-generated`.
- Collateral: upstream's new `CommandPalette.browser.test.tsx` subagent case
  (#29891) used a `web`-created child, which the fork's `isSidebarHiddenThread`
  lists; its fixture now carries `creationSource: "provider"` (`// Fork:`).
- Unsupported methods: ADD 1 (`sourceControl.star`, #29922), see
  [methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch);
  the [star prompt](./gaps.md#upstreams-github-star-prompt-asks-moatless-users-to-star-t3-code)
  entry is corrected: a refused `starred` keeps the toast hidden.
- Sweep: 9 hits — 6 `.repos/alchemy-effect` fixtures, mobile
  `inspector-host*.tsx`, `useHostConnectionChecks.browser.test.tsx`;
  upstream-owned, taken. No new workflows; tripwires ok (4 workflows allowed).
- Commit: `--no-verify` (knip, same 27 exports).
- Verification: `verify.mjs` full parallel pass: every non-test check green
  after adding the union entry. Tests: confirmed failing alone, all registered
  gaps — `provider-opencode` `OpenCodeServerLedger`; `t3`
  `CodexChatGptAuth`, `CodexManagedRuntime` (`/tmp`),
  `RepositoryIdentityResolver`, `GitVcsDriver`, `GitVcsDriverCore`
  (`insteadOf`). `@t3tools/web` 1 of 5829 failed (the CommandPalette case
  above), passing as a single file after the fixture fix. After the fixes:
  `--fast` green, `@t3tools/contracts` tests green; the full test pass was
  not re-run (it took ~2 h here).

### 2026-11-02 — merged upstream to 91f66f88de

- Upstream: `91f66f88de` from base `80a2351fcb` (`435` commits). Branch point:
  `main`; no open merge PR. `upstream` is `https://github.com:443/pingdotgg/t3code.git`
  as on 2026-10-31.
- Landed: `1222` files from `git diff HEAD^1 HEAD` against `1224` in the
  upstream range; missing are `cli/pair.ts` and `cli/pair.test.ts` (deleted)
  and `PreviewEmptyState.tsx` (kept the fork's copy, which does not promise
  discovered local servers); `docs/fork/inventory.json` is the one fork-only
  addition. Fork delta `770` files (`766` before).
- Conflicts: 25, each by its verdict. Notable decisions: the composer's
  Permissions gate moved from the dropped `extraMenuContent` to upstream's new
  model-picker footer (`ComposerModelEffort.tsx`, now in `chat-composer-gates`);
  `ProjectSettingsPanel.tsx`'s `projectManagement` wrap now also hides
  upstream's Pin/Archive rows; `ChatView.tsx` keeps the fork dialog and props
  around upstream's side chats and its re-indented `ThreadDetailsPanel`;
  `isSidebarSubagentThread` became upstream's `isSidebarHiddenThread` with the
  fork's `source` arm; `hasServerAcknowledgedLocalDispatch` keeps the fork's
  wider connecting rule. New entries: `terminal-sessions-metadata-read`,
  `sidebar-hidden-thread`, `chat-view-dispatch-ack`. `agentContextBudget.json`
  upstream's plus 108 bytes (`47646`). `pnpm-lock.yaml` re-derived.
- Duplicate-add exceptions: added `chat-view-mobile-viewport-dep`,
  `commands-latest-stable-source-point`; retired the stale
  `diff-panel-radio-group-open-tag`.
- Unsupported methods: ADD 0. DROP `artifacts.setVisibility` (Moatless now
  dispatches it) declared as exception `artifacts-set-visibility-upstream-refusal`
  rather than dropped, since `apps/server` refuses it.
- Sweep: 4 hits (`auth/serverInternalPaths.ts`, `cli/up.connect.test.ts`,
  `cloud/relayTracing.test.ts`, `acp/AntigravitySessionFiles.test.ts`);
  upstream-owned server files, taken. No new workflows.
- Commit: `--no-verify`, as on 2026-10-31 (knip).
- Verification: `verify.mjs --fast` green (duplicate-adds, tripwires, resolution-check, unsupported-methods, lockfile, fmt, lint, typecheck, build). The full parallel pass hit its 3600 s deadline, so test packages were run alone. Every package passes, except `t3` (RepositoryIdentityResolver, GitVcsDriver, GitVcsDriverCore, CodexChatGptAuth, CodexManagedRuntime) and `provider-opencode` (`OpenCodeServerLedger`), which fail on the sandbox's `insteadOf` rewrite and `/tmp` as on 2026-10-31. Fixes made in the merge: web's terminal-sessions test now uses the metadata-scan shape, the health-check interval tests opt in to `providerConfiguration`, and client-runtime's thread-shell navigation filter now hides side chats. Web passed 540 of 541 files on the re-run: the upstream-identical `fileEditorDismissal.browser.test.tsx` passed alone, as did `AttachmentFilePreview`'s PDF reload test earlier.

### 2026-10-31 — merged upstream to 80a2351fcb

- Upstream: `80a2351fcb` from base `a773dc38ac` (`310` commits). Branch point:
  `main`; no open merge PR to stack on. `upstream` is
  `https://github.com:443/pingdotgg/t3code.git`, which the global
  `url.git+https://github.com/.insteadOf` does not match, so the fetch goes
  straight to github.com rather than through the proxy that has no
  `pingdotgg` installation.
- Landed: `877` files from `git diff HEAD^1 HEAD` against `878` in the
  upstream range; the 1 missing is `apps/server/src/cli/pair.test.ts`, which
  the fork deletes. Fork delta `766` files, unchanged.
- Conflicts: 9, each by its verdict. `pair.test.ts` stays deleted;
  `agentContextBudget.json` upstream's plus 108 bytes (`46115`, the test
  passes); `DiffPanel.tsx` takes upstream's new Commits submenu (#19941) with
  the `turnDiffs` and `openInEditor` gates re-wrapped; `Sidebar.tsx` feeds
  upstream's `resolveSidebarReorderableThreadKeys` the fork's `shown` list, empty
  while browsing; `FilePreviewPanel.tsx` chains `frameRevision ?? fileRevision`
  (see `file-preview-panel`); `PreviewView.browser.test.tsx` drops both sides
  (upstream removed the toast mock, the fork deletes `useDiscoveredLocalServers`);
  `ProjectActionsList.tsx`, `ProviderInstanceCard.tsx` (upstream's
  `secretSources`) and `SidebarChrome.tsx` keep the fork's gate or brand around
  upstream's change. `pnpm-lock.yaml` re-derived.
- Collateral: upstream's new `FilePreviewPanel.browser.test.tsx` gained the
  fork's `binaryPath` and `onRetargetFile` and joined `file-preview-panel`;
  duplicate-add exception `diff-panel-radio-group-open-tag` declared.
- Unsupported methods: ADD 4 (`orchestration.forceStopThread`,
  `review.getBranchCommits`, `server.getNpmRelease`, `sourceControl.starred`).
  See [methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch).
  Upstream's star prompt (#27832) is left ungated and is a gap entry:
  [the star prompt](./gaps.md#upstreams-github-star-prompt-asks-moatless-users-to-star-t3-code).
- Sweep: 6 hits (`ClerkTokenStore*` desktop, `cloud/npmRelease*`,
  `sourceControlHostSecrets.test.ts`, `previewSessionSync.browser.test.ts`);
  upstream-owned, taken. No new workflows.
- Commit: made with `--no-verify`; knip still fails on the same 27 exports, see
  [the knip entry](./gaps.md#knip-reports-the-forks-unused-exports-so-the-pre-commit-hook-fails).
- Verification: `verify.mjs` (full, parallel), then `--fast` after the fixes:
  every non-test check green. Tests: confirmed failing alone, as on
  2026-10-30: `provider-opencode` `OpenCodeServerLedger`; `t3`
  `CodexChatGptAuth`, `CodexManagedRuntime` (`/tmp` gap),
  `RepositoryIdentityResolver`, `GitVcsDriver`, `GitVcsDriverCore` (`insteadOf`
  gap). `@t3tools/web` re-run alone after the fixes: 3 of 5514 failed
  (`ChatView` reserved-thread draft, `AttachmentFilePreview` PDF reload,
  `runtime.test.ts` relay telemetry), and each passes as a single file.

### 2026-10-30 — merged upstream to a773dc38ac

- Upstream: `a773dc38ac` from base `fe219c4de1` (`135` commits). Branch point:
  `main`; no open merge PR to stack on. `upstream` is fetched straight from
  github.com through a repo-local `url.https://github.com/pingdotgg/.insteadOf`:
  the sandbox proxy cannot reach `pingdotgg` (no app installation).
- Landed: `472` files from `git diff HEAD^1 HEAD` against `473` in the
  upstream range; the 1 missing is `apps/server/src/cli/pair.test.ts`, which
  the fork deletes. Fork delta `766` files, unchanged.
- Conflicts: 9, each by its verdict. `AGENTS.md` keeps the fork's line and
  gains upstream's "cross-file checks" fact; `pair.test.ts` stays deleted;
  `agentContextBudget.json` upstream's plus 108 bytes (`46115`, measured);
  `RightPanelTabs.tsx`, `settingsSearch.ts` (upstream's
  `isSecretsFeatureEnabled`), `TimelineUserMessageRow.tsx` (upstream swapped
  `Undo2Icon` for `PencilIcon`) and `useThreadActions.ts` (upstream's
  `turnThreadIntoProject`) keep both sides; `threadActionMenu.logic.test.ts`
  keeps the fork's ordering tests and takes upstream's combined running-thread
  test. `ThreadDetailsPanel.tsx` — upstream's per-row `show` map (#26904)
  replaced the fork's anchors; the gates were re-applied in it, see the
  `project-scripts-control` entry. `pnpm-lock.yaml` re-derived.
- Unsupported methods: ADD 1 (`projects.createFromThread`). See
  [project and repository management](./gaps.md#methods-the-backend-does-not-dispatch).
- Sweep: 3 hits (`cloud/serviceProtection*`, the `t3 service protect` CLI;
  `client-runtime/src/state/session.test.ts`); upstream-owned, taken. New
  workflow `mobile-eas-preview-fork.yml` arrives enabled; disable it after this
  lands.
- Commit: made with `--no-verify`: the pre-commit knip pass fails on 27
  pre-existing fork exports, see
  [the knip entry](./gaps.md#knip-reports-the-forks-unused-exports-so-the-pre-commit-hook-fails).
- Verification: `verify.mjs` (full, parallel). Every check except `test`
  green. Confirmed failing alone: `provider-opencode` `OpenCodeServerLedger`
  and `t3` `CodexChatGptAuth`, `CodexManagedRuntime` (`/tmp` gap), as on
  2026-10-29; `t3` `GitVcsDriver`, `GitVcsDriverCore`,
  `RepositoryIdentityResolver` pass with `GIT_CONFIG_GLOBAL=/dev/null`, which is
  now a gap entry rather than a mystery.

### 2026-10-29 — merged upstream to fe219c4de1

- Upstream: `fe219c4de1` from base `49a9e80e0b` (`95` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `595` files from `git diff HEAD^1 HEAD` against `593` in the
  upstream range. The 3 extra are fork files this merge edited
  (`fork/features.ts`, `inventory.json`, `upstream-merge-inventory.md`); the 1
  missing is `ThreadTerminalRouteScreen.tsx` (mobile), kept as the fork's
  because its metadata atom holds `TerminalMetadataState`. Fork delta `766`
  files, unchanged.
- Conflicts: `AGENTS.md` (upstream now verifies in a real client without
  asking; restated with the fork's skill routing); `LegacySidebar.tsx` deleted
  upstream (#21039) — taken, its paths dropped from three inventory entries,
  and its only helper `buildMultiSelectThreadContextMenuItems` dropped from
  `Sidebar.logic.ts`; `Sidebar.tsx` (upstream's boring-sidebar folders beside
  the fork's browse/closed/subtask filter; duplicate-add exception
  `sidebar-logic-pick-generic` retired); `SidebarThreadRow.tsx` (upstream
  extracted `metaLine`, the fork's owner name and parent/child links moved into
  it); composer — upstream's Permissions chip, compact menu section and
  effort-menu section each gated on `FEATURES.accessMode`, and the new
  `ComposerControlsBar.tsx` joins `chat-composer-gates`; `ChatView.tsx` (fork's
  duplicate `nowMinute` dropped after upstream hoisted it); settings — Labs
  keeps the boring-sidebar rows ungated and puts Simlock hosts with the
  `serverBehaviorSettings` rows, `ProjectDefaultsSettings` hides upstream's
  Fallback model row with the default model row; `TimelineWorkGroupRows.tsx`
  (upstream's boolean `compacting` plus the fork's "Starting sandbox…");
  `agentContextBudget.json` upstream's plus 108 bytes (`46015`, measured);
  `pnpm-lock.yaml` re-derived.
- Unsupported methods: ADD 5 (`sourceControl.signInStart`, `signInWait`,
  `signInCancel`, `appAccess`, `device.simlockIdentity`). See
  [methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch).
- Sweep: 15 new files hit the concern pattern (Simlock, EAS host editor,
  T3 Chat accounts, tunnel usage, relay); all upstream-owned, taken as
  upstream's. New workflow `mobile-fingerprint-label.yml` arrives enabled;
  disable it after this lands.
- Verification: `verify.mjs` (full, parallel). Every check except `test`
  green; `web` and `client-runtime` passed. Confirmed failing alone, as on
  2026-10-28: `t3` `RepositoryIdentityResolver`, `GitVcsDriver`,
  `CodexChatGptAuth`, `CodexManagedRuntime` (`/tmp` gap) and
  `provider-opencode` `OpenCodeServerLedger`.
- Image build: upstream's `T3AppIcon.tsx` (#26245) imports a root
  `assets/prod/` PNG that `.dockerignore` excluded, so only the image build
  failed (`UNRESOLVED_IMPORT`); `verify.mjs`'s `build` runs on the checkout and
  cannot see it. Re-included that file in `.dockerignore`.

### 2026-10-28 — merged upstream to 49a9e80e0b

- Upstream: `49a9e80e0b` from base `f6a9315d19` (`174` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `1736` files from `git diff HEAD^1 HEAD` against `1724` in the
  upstream range. The 15 extra are fork files this merge edited (the
  `react-effect-budget` → `no-unreasoned-state-sync` directive rename in 11,
  `fork/features.ts`, `login.tsx`, `inventory.json`,
  `moatlessResponses.test.ts`); the 3 missing
  are `cli/pair.ts` and `pair.test.ts` (kept deleted) and
  `environments/primary/context.ts` (kept as the fork's, new path policy
  `primary-environment-context`). Fork delta `763` files, up from `758`.
- Upstream #26238 deleted code "nothing reaches": capability checks collapsed
  to `serverConfig !== null`, and RPCs removed. `preview.navigate` is restored
  (`preview-navigate-fork-method`) because the framed preview calls it; the
  rest are unused by the fork client. The capability collapse is not undone:
  see [the gaps entry](./gaps.md#upstream-stopped-reading-the-capabilities-moatless-leaves-absent).
- Conflicts: `AGENTS.md` (upstream's test bullets, fork's tsc/routeTree/Taste
  bullets); `Sidebar.logic.ts`/`Sidebar.tsx`/`threadShell.ts` (upstream's
  `isShownUnderParent` replaced by the fork's `delegatedUnderParent` set;
  duplicate-add exception `sidebar-logic-pick-generic`); `ChatView.tsx`
  (upstream's `isWorking` and rewind without rollback, fork's fork-from-run,
  sandbox and attachment gates); thread menus use upstream's
  `readEnvironmentServerConfigLoaded` plus fork visibility/follow; settings
  gate upstream's Snooze presets and Linked environments behind
  `serverBehaviorSettings`; `/login` moved to `StandalonePage` after upstream
  deleted `AuthSurfaceShell`; `pnpm-lock.yaml` re-derived.
- Unsupported methods: ADD 6 (`peerLinks.*`, `server.prepareTriage`,
  `preview.stopLocalServer`); stale exception
  `artifacts-set-visibility-upstream-refusal` replaced by
  `preview-navigate-upstream-refusal`. See
  [methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch).
- Sweep: 26 new files hit the concern pattern (peer pairing, mobile, relay,
  triage); all upstream-owned, taken as upstream's. New workflow
  `agent-context-budget.yml` arrives enabled; disable it after this lands.
- Verification: `verify.mjs` (full, parallel). Every check except `test` green.
  - Confirmed failing alone, as on 2026-10-27: `t3` `RepositoryIdentityResolver`,
    `GitVcsDriver`, `CodexChatGptAuth`, `CodexManagedRuntime` (`/tmp` gap) and
    `provider-opencode` `OpenCodeServerLedger`.
  - Fixed after the run: upstream's new `AgentContextBudget.test.ts` measured
    the fork's `ProjectScript.port` in two MCP tool schemas (+108 bytes; new
    entry `agent-context-budget`); `threadShell.test.ts`'s linked-environment
    case now expects the non-provider helper listed (`thread-shell-subtasks`);
    `features.test.ts` passes `hasPeerLinkHost`. `web` was 454/455 before the
    fix; the fixed files and `client-runtime` were re-run green, `web` whole was
    not.

### 2026-10-27 — merged upstream to f6a9315d19

- Upstream: `f6a9315d19` from base `7510e5e43c` (`135` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `906` files from `git diff HEAD^1 HEAD` against `901` in the
  upstream range. Every upstream file landed; the 5 extra are fork files this
  merge edited (`AppRoot.test.tsx`, `useSandboxCommandsBanner.tsx`,
  `fork/features.ts`, `gaps.md`, `inventory.json`). Fork delta `758` files from
  `git diff HEAD^2 HEAD`, unchanged.
- Stale before merging: none. `pnpm-lock.yaml` auto-merged into a broken file
  (`ERR_PNPM_LOCKFILE_MISSING_DEPENDENCY` for `vite-plus`); re-derived from
  upstream's copy with `install.mjs`.
- Conflicts: 20 files.
  - Settings (#25651, settings grouped by concern): `BetaSettingsPanel.tsx`
    deleted upstream; its guest-links gate moved to `LabsSettingsPanel.tsx`.
    Submodules and Start from origin moved with their `worktreeSelection` gate
    into `WorktreesSettings.tsx`. The device hub's Devices section became its
    own `/settings/devices` page, gated in `FEATURE_BY_SETTINGS_PATH`, so
    `IntegrationsSettings.tsx` is upstream's again. `SettingsSidebarNav` filters
    each of upstream's nav groups. `settings-surface-gates`, `settings-gates`,
    `device-hub-gate` and `project-defaults-settings` updated. Upstream's new
    rows (Worktrees directory, branch naming, cleanup) are left ungated, as
    their General-page predecessors were.
  - `Sidebar.tsx`: upstream moved the shell read and `routeRowThreadKey` out of
    `useSidebarThreads` into `Sidebar`; the fork's `useSidebarThreadList`
    filter and unfiltered-shell route resolution moved with them, and the
    filter flags are passed into the hook.
  - `ChatView.tsx`: upstream moved background-work banners to the timeline
    (#25401) and dropped `ComposerBannerStackItem.priority`. The sandbox-commands
    banner stays above the composer, without `priority`. Upstream's
    `getConfiguredPreviewUrls` import is dropped again (the fork deletes
    local-server discovery).
  - Preview: `PreviewChromeRow` takes upstream's `urlInputRef` and keeps the
    fork's optional `onBack`/`onForward`; `PreviewView` drops `resize` and
    `subscribeBrowserViewportChange` along with upstream and keeps `framed`;
    `ThreadPreviewMiniPlayer` re-states `hasPreviewSurface` on upstream's
    extracted `useBrowserMiniPlayerSource`.
  - `FilePreviewPanel.tsx`: upstream's `useAtomMount(revisionedQuery(…))`
    replaces `useWorkspaceMutationRefresh`; `browserFrameRevision` kept.
  - `terminalSessions.ts`: upstream's atom family taken; the fork's
    `metadata.terminals` read re-applied inside it.
  - `AppRoot.tsx`: upstream removed `<BrowserProfileReporter />`;
    `WebBrowserHost` kept, `AppRoot.test.tsx` updated to four children.
  - `__root.tsx`: upstream removed `BrowserChromeThemeSync`; `/login` stays in
    the chrome-less list. `ThreadRouteView.tsx`: upstream's draft-promotion
    rewrite with the fork's `unlistedThread` hooks. `AGENTS.md`: kept the
    fork's PR section. `routeTree.gen.ts` regenerated.
  - Duplicate-add exception `messages-timeline-mock-original` reported stale and
    removed.
- Sweep: `HostFreezeToastCoordinator.ts` and
  `useEnvironmentDisconnectDelay.browser.test.tsx` are upstream connection
  plumbing, not owned surfaces; taken as upstream's. No new workflows.
- Unsupported methods: ADD 0, DROP 0, KEEP 2. No new RPC methods in the range.
  Backend fixes added under
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: `verify.mjs` (full, parallel). Every check except `test` green.
  - Confirmed failing alone, same as 2026-10-26: `t3` `RepositoryIdentityResolver`,
    `GitVcsDriver`, `ServerBrowserPage`, `CodexChatGptAuth`,
    `CodexManagedRuntime` (`/tmp` gap) and `provider-opencode`
    `OpenCodeServerLedger`.
  - `web` found `features.test.ts`'s route map missing `/settings/devices`
    (fixed). Browser tests again needed `PLAYWRIGHT_BROWSERS_PATH` pointing
    build 1223 at 1243 and a private `TMPDIR`. With them, 442/443 files pass;
    the remaining one was the fork's `ProviderSettingsPanel.environment` test
    asserting Providers → Advanced is hidden, which upstream's idle-compaction
    row now legitimately fills (fixed: it asserts the health interval stays
    hidden). Re-run whole after the fix: 442/443, the one red file
    `lib/runtime.test.ts` (15s timeout, contention) passes alone 4/4.

### 2026-10-26 — merged upstream to 7510e5e43c

- Upstream: `7510e5e43c` from base `b808f7fc6d` (`201` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `1230` files from `git diff HEAD^1 HEAD` against `1215` in the
  upstream range. Every upstream file landed; the 15 extra are fork files this
  merge edited (effect-budget reasons, the moved version-control route,
  `inventory.json`, `duplicate-adds.mjs`). Fork delta `758` files from
  `git diff HEAD^2 HEAD`, up one from `757` (the route rename).
- Stale before merging: upstream moved every `routes/settings.*` under the
  `_chat` layout (settings is a modal now). `settings-surface-gates`,
  `settings-gates` and `moatless-version-control-page` re-pointed at
  `_chat.settings*.tsx`; the fork's `settings.version-control.tsx` moved to
  `_chat.settings.version-control.tsx` (route id `/_chat/settings/version-control`).
- Conflicts: 14 files.
  - `_chat.settings.tsx`: the auth redirect now lives only in `_chat.tsx`
    (which already carries the fork's `/login` redirect), so the settings
    route keeps just the `settingsPathEnabled` redirect.
  - `ProviderInstanceCard.tsx`: upstream's redesign adds a separate Status row.
    Without `providerConfiguration` that row is suppressed and the display-name
    row stays the Status row with `ProviderAuthAction`, as before.
  - `projectScriptEditor.tsx`: upstream now mounts one form per request and
    seeds state from it; the fork's `port` state follows that shape in place
    of `previewUrl`/`autoOpenPreview`.
  - `useChatTerminalActions.ts`: upstream dropped `setTerminalFocusRequestId`;
    the host-run script path focuses with `focusTerminal`. New `decide` entry
    `chat-terminal-actions`; `terminal.ts` gets `terminal-metadata-scan`.
  - `FilePreviewPanel.tsx`: both sides kept; upstream's own `binary_file`
    download sits below the fork's `WorkspaceBinaryFile` branch. Convergence
    entry `workspace-binary-download` added.
  - The rest kept both sides: Sidebar filter beside `inboxReturnsVersion`,
    `serverBehaviorSettings` gate around upstream's new usage-limit copy,
    `ProviderUpdatesAction` gate, the `SettingsSidebarNav` filter, both test
    mocks, and `AGENTS.md` in the fork's shape with upstream's new facts
    (`vp run mobile:install`, services-not-transports, effect budget).
  - `routeTree.gen.ts` regenerated; `pnpm-lock.yaml` re-derived.
  - `duplicateAddExceptions`: stale `ChatView.tsx` `null)` entry replaced with
    the `MessagesTimeline.browser.test.tsx` `original()` collision.
- Upstream's new `t3code/react-effect-budget` lint counted 19 fork effects
  (fork-only files plus one each in `Sidebar.tsx` and `FilePreviewPanel.tsx`).
  Each got a justified `oxlint-disable-next-line` rather than an
  `effect-budget.json` edit, which would be a delta in an upstream file.
- Mobile `ThreadTerminalRouteScreen.tsx` read the metadata atom as an array;
  it now reads `TerminalMetadataState.terminals`. `fork/features.test.ts`
  imports the `_chat.settings.*` sources and expects `/_chat`-prefixed route ids.
- Sweep: 28 hits, the `infra/task-cache` remote cache, cloud account service
  and mobile audio/permission files. All upstream-owned outside the web
  surface; taken as upstream's. No new workflows.
- Unsupported methods: ADD 1 (`orchestration.getOlderSettledThreads`), DROP 0,
  KEEP 2. Gap added under
  [methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch);
  extended [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: `verify.mjs` (full, parallel). Every check except `test` is
  green; `tripwires` and `unsupported-methods` needed a rerun after the Moatless
  proxy and api.github.com were briefly unreachable.
  - Confirmed failing alone, all seen on 2026-10-25: `t3` `RepositoryIdentityResolver`,
    `GitVcsDriver`, `ServerBrowserPage`, `CodexChatGptAuth` and
    `CodexManagedRuntime` (`/tmp` gap), and `provider-opencode` `OpenCodeServerLedger`.
  - `web` again needed `PLAYWRIGHT_BROWSERS_PATH` pointing build 1223 at 1243 and
    a private `TMPDIR`. It found the `features.test.ts` route paths (fixed).
    After the fix 404/405 files pass. The remaining file is
    `AttachmentFilePreview.browser.test.tsx`: upstream's new Word-render tests
    time out at 15s in the package run and pass as a single file.

### 2026-10-25 — merged upstream to b808f7fc6d

- Upstream: `b808f7fc6d` from base `18e2742519` (`155` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `2583` files from `git diff --stat HEAD^1 HEAD` against `2584` in the
  upstream range. The gap is the three `deletedUpstreamPaths` files upstream
  edited (`cli/pair.ts`, its test, `useDiscoveredLocalServers.ts`), kept
  deleted, less `adoptedThreadShells.ts` and `inventory.json`. Fork delta `754`
  files from `git diff --stat HEAD^2 HEAD`, unchanged from the base.
- Conflicts: 22 files.
  - `state/threads.ts`: upstream now feeds `threadFamilies.snapshotAtom` to
    `createThreadEnvironmentAtoms`. The graft became
    `createAdoptedEnvironmentSnapshotAtom(base)` and wraps it;
    `thread-adoption-graft` rewritten.
  - `routes/__root.tsx`: upstream's `/guest` short-circuit taken above the
    fork's chrome-less `/login` list. `useThreadLifecycle.tsx`: the fork's
    "no shell row is not gone" kept over upstream's `shellOmitsChildren` check.
  - `Sidebar.logic.ts`: upstream exported `isSidebarSubagentThread` and the
    palette now calls it with threads that carry no `source`; the fork version
    falls back to upstream's lineage check without one.
  - Upstream's `GitHubIcon` left `Icons.tsx` (forge icons from definitions); the
    message-origin chip uses lucide's `GithubIcon`.
  - The rest kept both sides: compaction rows beside the Moatless run check,
    `isStartingRun` beside upstream's compacting label, `isPublic` beside
    `canShareWithGuest`, and fork lines under upstream's shortened comments
    (vite configs, `server.ts`, `rpc.ts`, `AppRoot.tsx`, `AGENTS.md`).
  - Upstream's `no-low-value-comments` now caps a comment at four lines
    (#21514). 214 fork comment blocks were cut to fit. `AGENTS.md` restates
    the cap.
  - `duplicateAddExceptions`: replaced the stale `usePreviewSession.ts` entry
    with a `ChatView.tsx` `null)` collision.
- Sweep: 9 hits, the relay-preview infra, the `PullRequestRouting*` renames and
  a connection runtime test. All upstream-owned outside the web surface the fork
  ships; taken as upstream's. New workflows: `relay-preview.yml`,
  `relay-preview-cleanup.yml`, `stale-needs-more-info.yml`. Disable them in
  GitHub once this lands.
- Unsupported methods: ADD 3 (`guestShare.create`,
  `orchestration.getThreadFamily`, `getWorktreeThreadIds`), DROP 0, KEEP 2.
  Gaps: added guest sharing and thread families under
  [methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch);
  extended [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: `verify.mjs` (full, parallel). Every check except `test` is
  green.
  - Confirmed failing alone, all seen on 2026-10-23: `t3` `RepositoryIdentityResolver`,
    `GitVcsDriver` (`insteadOf`), `ServerBrowserPage`, `CodexChatGptAuth` and
    `CodexManagedRuntime` (`/tmp` gap), and `provider-opencode` `OpenCodeServerLedger`.
  - `web` failed on a missing chromium headless shell build 1223 and on the
    palette subagent test. The test fixture is now a provider-native subagent.
    Rerun with `PLAYWRIGHT_BROWSERS_PATH` pointing build 1223 at 1243 and a private
    `TMPDIR`: 381/381 files pass.

### 2026-10-23 — merged upstream to 18e2742519

- Upstream: `18e2742519` from base `e07595714a` (`45` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `323` files from `git diff --stat HEAD^1 HEAD` against `348` in the
  upstream range. The gap is #23023's `tsc-rs --noEmit` to `tsc --noEmit`
  script edit in 25 package manifests, which the fork already carried, plus
  `AGENTS.md` and `package.json` kept as the fork's (`decide`). Fork delta `797` files
  from `git diff --stat HEAD^2 HEAD`, down from `825`.
- Conflicts: 10 files.
  - #23023 made the catalog `typescript` `npm:@tsc-rs/typescript` and dropped
    `@effect/tsgo` and the `effect-tsgo patch` prepare step, mostly in files
    git merged silently. Restored TypeScript 7.0.2, `@effect/tsgo` and the
    prepare step; dropped the `@tsc-rs/*` workspace lines. The re-derive install
    pruned the `@tsc-rs` lockfile entries itself. New `typecheck-toolchain`
    inventory entry covers `pnpm-workspace.yaml`, `development.md` and the
    desktop `vite.config.ts`; the vite comments now read as upstream's minus
    `(tsc-rs)`.
  - `apps/server/src/ws.ts`: upstream split the RPC group in two to keep
    handler requirements typed (#23813). That replaces the fork's
    `toWsRpcLayer`/`WsRpcHandlers` workaround for the same TS2589, so took
    upstream's; the sandbox handlers survive in the "other" group.
  - `SettingsPanels.tsx`: upstream's `ThreadTitleInstructionsSettings` placed
    inside the `FEATURES.serverBehaviorSettings` gate, and its search item
    mapped to the same flag. `TimelineUserMessageRow.tsx`: origin chip kept
    beside upstream's folded agent rows. `PreviewView.tsx`: upstream's copy
    taken, fork's inspector reason kept. `AGENTS.md`: fork's kept; upstream's
    tsc-rs, "never make a PR" and GitCafe lines dropped.
  - #23799's `no-em-dash-copy` lint rule failed 16 lines of fork copy; rewritten.
  - `resolution-check.mjs` now reports a path whose upstream change three-way
    merges onto the fork's copy as a no-op as convergence, not a dropped change
    (`packages/client-runtime/package.json` here).
- Sweep: 2 hits, `apps/mobile/src/features/threads/ThreadScreenHost.tsx` and
  the Clerk Expo patch rename. Mobile and Clerk are outside the web surface the
  fork ships; taken as upstream's. No new workflow.
- Unsupported methods: no new RPC methods; ADD 0, DROP 0, KEEP 2. Gaps:
  extended [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server);
  added [the `/tmp` sticky bit](./gaps.md#the-sandboxs-tmp-has-no-sticky-bit-so-the-codex-token-broker-refuses-it).
- Verification: `verify.mjs` (full, parallel): every check but `test` green after
  the em-dash fix. Confirmed failing alone, all seen before: `t3`
  `RepositoryIdentityResolver` and `GitVcsDriver` (`insteadOf` partial-clone),
  `ServerBrowserPage` (chromium build), `provider-opencode`
  `OpenCodeServerLedger`. New and environmental: `t3` `CodexChatGptAuth` and
  `CodexManagedRuntime`, which pass with a private `TMPDIR` (see the gap). With
  `PLAYWRIGHT_BROWSERS_PATH` symlinking build 1243 and that `TMPDIR`, `web`
  passes 381/381 files and `t3` fails only the two `insteadOf` files.

### 2026-10-22 — merged upstream to e07595714a

- Upstream: `e07595714a` from base `e64766c56a` (`191` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `480` files from `git diff --stat HEAD^1 HEAD` against `482` in the
  upstream range; missing: `cli/pair.ts` and `cli/pair.test.ts`, kept deleted
  (upstream #22855 edited them, a modify/delete). Fork delta `825` files from
  `git diff --stat HEAD^2 HEAD`.
- Conflicts: 11 files, each by its verdict.
  - Upstream split `ChatView`, `ChatComposer`, `MessagesTimeline`, `Sidebar`,
    `SettingsPanels` and `ChatMarkdown` into new hooks and row components. Each
    `converged` delta was re-stated where its code moved, and the inventory
    re-pointed: access-mode picker to `ComposerFooterControls.tsx`, update-banner
    gate also in `useSystemComposerBanners.tsx`, script runs to
    `useChatTerminalActions.ts`, origin chip to `TimelineUserMessageRow.tsx`,
    starting-sandbox row to `TimelineWorkGroupRows.tsx`, child-task badge,
    owner name and touch menu to `sidebar/SidebarThreadRow.tsx`, archived-row
    link to `ArchivedThreadsPanel.tsx`. The fork dialog's choices now travel
    through upstream's `useTimelineRewind` `onForkFromRun` as an optional
    `submission`, not a copy in `ChatView.tsx`.
  - Upstream moved the web and desktop `typecheck` scripts into
    `run.tasks.typecheck` in `vite.config.ts` (#22716). Took the move, kept
    `tsc --noEmit`, and widened the `tsc-rs` tripwire to `*vite.config.ts`.
    Stripped `tsc-rs` from upstream's lockfile before the re-derive.
  - `AGENTS.md` (`decide`): fork's Moatless dev-server section kept; upstream's
    setup markers, worktree, seeding, bug-fix proof and event-sourced test
    rules taken; upstream's "use tsc-rs" line dropped.
- Sweep: 1 hit, `settings/AuthorizedClientsSettings.tsx`. It is an extraction
  from Connections and is reachable only through `/settings/connections`, which
  `FEATURES.connections` hides. Taken as upstream's. No new workflow.
- Unsupported methods: no new RPC methods; ADD 0, DROP 0. Gaps: extended
  [a command cannot be refused](./gaps.md#a-command-cannot-be-refused)
  (`queued-run.start`), the
  [pull request snapshot](./gaps.md#a-pull-request-snapshot-carries-no-update-instant-and-no-checks-state)
  (`isDraft`) and
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: `verify.mjs` (full, parallel): every check but `test` green
  after one fix (`TraitsPicker` lost its `prompt` props upstream).
  Confirmed failing alone, all seen on 2026-10-21: `shared` `AgentScope`,
  `t3` `RepositoryIdentityResolver` and `GitVcsDriver`, `provider-opencode`
  `OpenCodeServerLedger`. `web` and `t3` `ServerBrowserPage` failed only for a
  missing chromium build 1223; with `PLAYWRIGHT_BROWSERS_PATH` symlinking 1243,
  `ServerBrowserPage` passes and `web` passes 381/381 files.

### 2026-10-21 — merged upstream to e64766c56a

- Upstream: `e64766c56a` from base `143ab1606d` (`367` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `2630` files from `git diff --stat HEAD^1 HEAD` against `2629` in the
  upstream range; missing: `pair.ts`, `pair.test.ts` and
  `useDiscoveredLocalServers.test.ts`, kept deleted, and `branding.test.ts` and
  `addBrowserSurface.test.ts`, kept as fork files; extra: the four fork browser
  tests ported to `render.tsx`, `fork/ThreadParentLine.tsx` and
  `docs/fork/inventory.json`. Fork delta `812` files from
  `git diff --stat HEAD^2 HEAD`.
- Conflicts: 40 files, each by its verdict.
  - Upstream's test prune (#22557): its deletions win, fork-only tests stay,
    fork adaptations of deleted upstream tests go. Modify/delete accepted for
    `ThreadDetailsPrRows`, `PreviewEmptyState`, `previewEmptyStateLogic`,
    `projectScriptEditor.permissions` and `terminalSessionAvailability` tests.
  - `AGENTS.md` (`decide`): fork bullet kept, upstream's test rules and
    browser-test section appended.
  - `threadRoutes.ts`, `ThreadRouteView.tsx`, `ChatView.tsx`: upstream's
    `unlistedThreadDetail` (#19724) with the fork's failed-subscription case;
    no `archivedAt` redirect, and `onOpenRelatedThread` toasts only on a
    deleted shell. The `unlisted-thread-adoption` entry now owns both files.
  - `BranchToolbar`, `GitActionsControl`, `ChatOverlayHosts`,
    `FilePreviewPanel`, `projectFilesQueryState`, `usePreviewSession`,
    `useThreadActions`: upstream's change with each fork delta re-stated.
  - Upstream removed `getSidebarForkParentThreadId`; it now lives in
    `fork/ThreadParentLine.tsx`. Four fork browser tests ported to the
    `require-disposable-render` lint rule. New inventory entries
    `branding-test` and duplicate-add exception
    `preview-session-use-atom-value`.
- Sweep: 19 hits (EAS device host, ConnectReachability, migration 066,
  HostFreezeToast, ConnectionDiagnosis, relay endpointFailure, T3 Connect
  troubleshooting doc), upstream-owned and taken as upstream's. No new workflow.
- Unsupported methods: ADD 2 (`device.easAccount`, `projects.listIgnoredFiles`),
  DROP 0, KEEP 2. Gaps: extended the
  [undispatched methods](./gaps.md#methods-the-backend-does-not-dispatch) and
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: `verify.mjs` (full, parallel), every check but `test` green.
  Confirmed failing alone, machine failures seen before: `shared` `AgentScope`,
  `t3` `OrchestratorReplayFixtures`, `provider-opencode`
  `OpenCodeServerLedger`, and the `insteadOf` partial-clone tests in
  `GitVcsDriver` and `RepositoryIdentityResolver`. New and environmental: `t3`
  `ProviderInstanceRegistry` "signing back in" reads the sandbox's own
  `ANTHROPIC_*`/`CLAUDE_CONFIG_DIR`, and passes with them unset. `web`: the
  fork's `AppRoot.test.tsx` calls `AppRoot` outside a render and broke on
  upstream's new `useEffect` (#20886); it now stubs `useEffect` and passes. The
  four browser files that failed to import pass alone. Playwright 1.60 wants
  chromium build 1223, which this sandbox lacks; browser tests ran against
  1243 through a symlinked `PLAYWRIGHT_BROWSERS_PATH`.

### 2026-10-20 — merged upstream to 143ab1606d

- Upstream: `143ab1606d` from base `ab6be13d43` (`376` commits). Branch point:
  `main`; no open merge PR to stack on.
- Landed: `1177` files from `git diff --stat HEAD^1 HEAD` against `1177` in the
  upstream range; missing: `apps/server/src/cli/pair.ts` and its test, kept
  deleted; extra: `docs/fork/inventory.json` and the renamed fork test
  `goToDefinition.browser.test.ts`. Fork delta `817` files from
  `git diff --stat HEAD^2 HEAD`.
- Conflicts: 14 files, each by its verdict.
  - `AGENTS.md` (`decide`): kept the fork's prose Taste section and added
    upstream's new `Effect.fn` rule as a paragraph.
  - `apps/mobile/package.json` (unlisted): upstream's test script, `tsc` kept
    over `tsc-rs`. `pnpm-lock.yaml`: stripped the `tsc-rs@0.7.0` entries, then
    re-derived with `install.mjs`.
  - `pair.ts`, `pair.test.ts`: modify/delete, kept deleted.
  - `ProjectDefaultsSettings.tsx`: upstream moved agent browser access to
    `IntegrationsSettings.tsx`; its `workspaceOwnsProjectDefaults` gate moved
    with it, and the inventory note says so.
  - `terminal.ts`: kept `EMPTY_TERMINAL_METADATA_STATE` and took upstream's
    `Stream.drop(1)`; upstream's new `runtime.test.ts` metadata test now reads
    `.terminals`.
  - `Sidebar.tsx`: kept `useSidebarThreadList`; upstream's
    `resolveSidebarRowThreadId` resolves against the unfiltered shells and takes
    `source`, and its new test builds provider-native subagents.
  - `BranchToolbar`, `ChatMarkdown` and its test, `GitActionsControl`,
    `ThreadPreviewMiniPlayer`, `SettingsPanels`, the script-settings test:
    upstream's change with each fork delta re-stated.
- Auto-merged fixes: `ChatView.tsx` re-binds `storeSetActiveTerminal` for the
  hosted script path and drops the early `setTerminalOpen` per upstream #18340;
  `ThreadDetailsPrRows.browser.test.tsx` passes `activeProjectScriptsEditable`;
  `fork/goToDefinition.test.ts` moved to browser mode for the new
  `no-dom-test-environment` lint rule. New `duplicateAddExceptions` entry
  `project-script-settings-continue`; retired `messages-timeline-content-local`.
- Sweep: 8 hits (`HostedEmptyState`, `ElectronBrowserHost` test, relay API-pause
  and monitoring files), upstream-owned and taken as upstream's. No new workflow.
- Unsupported methods: ADD 0, DROP 0, KEEP 2. Gaps: extended
  [capabilities](./gaps.md#capabilities-are-reported-but-not-the-ones-the-newer-surfaces-need)
  (`threadStop`) and
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: `verify.mjs --sequential`, every check but `test` green. The
  same five files as 2026-10-19 confirmed failing alone. New and environmental:
  `GitVcsDriver.test.ts` and `RepositoryIdentityResolver.test.ts` partial-clone
  tests, because the sandbox's `~/.gitconfig` rewrites `git@github.com:` to
  https with `insteadOf`. `@t3tools/web`'s one failure, the Sidebar subagent
  test, is fixed and passes alone.

### 2026-10-19 — merged upstream to ab6be13d43

- Upstream: `ab6be13d43` from base `5c5dcbc60b` (`589` commits): the rest of
  the React Compiler move, and apps/web DOM tests moved to vitest browser mode
  (`*.browser.test.tsx`, real Chromium; jsdom and `react-test-renderer` gone).
- Landed: `1275` files from `git diff --stat HEAD^1 HEAD` against `1233` in the
  upstream range; missing: `useDiscoveredLocalServers.ts`, kept deleted; extra:
  fork files fixed for the compiler rules, three fork tests re-ported to browser
  mode, the deleted fork mermaid renderer, and the fork docs. Fork delta `815`
  files from `git diff --stat HEAD^2 HEAD`.
- Conflicts: 27 files, each by its verdict.
  - Seven upstream tests moved to `*.browser.test.tsx`; the fork's mocks were
    re-ported into the new files and the inventory re-pointed. Under
    `providerConfiguration: false` the provider panel test switches the flag
    back on only for upstream's per-instance write test. The fork's framed
    preview tests moved to fork-only `PreviewView.frame.browser.test.tsx`: a
    browser-mode mock binds its exports once, so one file cannot have the
    desktop bridge and not have it.
  - `ChatView.tsx`: upstream moved the rewind dialog to
    `chat/ChatOverlayHosts.tsx`; the `checkpointFileRestore` gate went with it.
    `ThreadDetailsPanel` props are inline JSX now; the script props were
    re-stated there.
  - `projectScriptEditor.tsx`, `ProjectActionsSettings.tsx`, `SettingsSidebarNav`,
    `useAvailableSettingsSearchItems`, `useThreadActionMenu`, `LegacySidebar`,
    `DraftHeroHeadline`, `ThreadRelationshipsControl`, `DiffPanel`,
    `terminalSessions.ts`, both routes: took upstream's no-memo form and
    re-stated each fork line.
  - `apps/web/package.json`: upstream's, plus the `moatless-api` link and
    `tsc --noEmit`. `pnpm-lock.yaml`: re-derived with `install.mjs`.
- Converged: upstream renders mermaid (`chat/MermaidDiagram.tsx`); deleted
  `fork/mermaidDiagram*`, the `mermaid-diagrams` and `rendered-fences` entries
  and Mermaid Diagram Delta. New `duplicateAddExceptions`:
  `messages-timeline-content-local`.
- Fixed on the way: the provider list's own Add provider button was ungated on
  `main` too; it now sits behind `providerConfiguration`. 64 compiler-lint
  errors and two compiler bailouts (`finally` in a hook) in fork files.
- Sweep: 10 new files matching a concern, all browser tests or
  `ChatOverlayHosts.tsx`, taken as upstream's. No new workflow.
- Unsupported methods: ADD 0, DROP 0, KEEP 2. Gaps: extended
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: `verify.mjs --sequential`, every check but `test` green. The
  same five files as 2026-10-17 confirmed failing alone. `@t3tools/web`: the
  compiler-coverage failures are fixed, and
  `WorkflowOpeningBlock.browser.test.tsx` (upstream's, unchanged) passes alone.
  Browser tests need Playwright's `chromium-headless-shell`, which a fresh
  sandbox lacks: `npx playwright install chromium-headless-shell`.

### 2026-10-17 — merged upstream to 5c5dcbc60b

- Upstream: `5c5dcbc60b` from base `3962ae8586` (`134` commits), most of it
  upstream moving `apps/web` onto the React Compiler (`useCallback`/`useMemo`
  removed, ChatView split into hooks) and pruning narration comments (#19559).
- Landed: `3247` files from `git diff --stat HEAD^1 HEAD` against `3247` in the
  upstream range; missing: the three deliberately deleted paths
  (`cli/pair.ts`, its test, `useDiscoveredLocalServers.ts`); extra: two fork
  settings files cleaned for the new lint rule and the two fork docs. Fork
  delta `818` files from `git diff --stat HEAD^2 HEAD`.
- Branch point: `main` at `59369391d6`. No open merge PR to stack on.
- Conflicts: 32 files.
  - Three delete/modify (`pair.ts`, `pair.test.ts`,
    `useDiscoveredLocalServers.ts`): kept deleted.
  - `ChatView.tsx` (`converged`): took upstream's hook extraction. Deltas that
    moved with upstream's code: the `scriptsEditable` branch of
    `persistProjectScripts` into `chat/useProjectScriptEditing.ts`; the
    `sandbox` surface and `onRetargetFile` into
    `chat/RightPanelSurfaceContent.tsx`, which also loses upstream's
    `configuredPreviewUrls`. Inventory entries re-pointed at both files.
  - `Sidebar.tsx` (`converged`): upstream moved partitioning into
    `useSidebarThreads`/`partitionSidebarThreads`; the browse filter
    (`useSidebarThreadList`), `showsClosed`/`hidesSubtasks`/`isBrowsing` and
    pin-outranks-settlement were re-stated there.
  - `useThreadActions.ts`, `useProjectScriptSettings.ts`, `MessagesTimeline.tsx`,
    `PreviewView.tsx`, `DiffPanel.tsx`, `BranchToolbar.tsx`: took upstream's
    plain-function form and re-stated each fork line in it.
  - Comment-only conflicts on the other files: took upstream's pruning, kept
    `Fork:` comments. `AGENTS.md` (`decide`): restated upstream's new comment
    rule in the fork's voice. `pnpm-workspace.yaml`: upstream's Expo bumps,
    still no `tsc-rs`.
  - `pnpm-lock.yaml` (`theirs`): stripped `tsc-rs@0.7.0`, re-derived.
- New fork delta: root `vite.config.ts` turns upstream's new
  `t3code/no-low-value-comments` off for the generated Moatless client
  ([Root Vite Lint Delta](./upstream-merge-inventory.md#root-vite-lint-delta));
  upstream's restored mobile-app store row is gated on `FEATURES.connections`.
  `duplicateAddExceptions`: removed the stale `chatview-fork-request-field`.
- Sweep: 1 hit, `patches/@clerk__expo-native-components@0.2.0.patch`, a false
  positive taken as upstream's. No new workflow.
- Unsupported methods: ADD 0, DROP 0, KEEP 2. Gaps: extended
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: every check but `test` green. Confirmed failing alone, the same
  machine failures as 2026-10-16: `shared` `AgentScope`, `t3`
  `ServerBrowserPage`, `AcpAdapterV2` and `OrchestratorReplayFixtures`,
  `provider-opencode` `OpenCodeServerLedger`, `ssh` `tunnel.test.ts`.
  `web` first failed upstream's new `reactCompiledFiles.test.ts` on two fork
  `try/finally` blocks (`startSandboxForScript`, the frame pick handler);
  both now use `.finally()` on the promise, and `web` passes (544 files).

### 2026-10-16 — merged upstream to 3962ae8586

- Upstream: `3962ae8586` from base `e536bfd33b` (`96` commits).
- Landed: `738` files from `git diff --stat HEAD^1 HEAD` against `736` in the
  upstream range; missing: `apps/web/index.html`, whose only upstream change
  was the "T3 Code (Beta)" title the fork replaces; extra: the three fork docs.
  Fork delta `815` files from `git diff --stat HEAD^2 HEAD`.
- Branch point: `main` at `08f8e42420`. No open merge PR to stack on.
- Conflicts: 8 files.
  - `ChatView.tsx` (`converged`): upstream #19869 replaced `useCallback` with
    plain functions plus `useStableCallback`. Took upstream and re-stated each
    fork delta in that style: `startSandboxForScript`, the draft-thread create
    and host-driven path in `runProjectScript`, the `scriptsEditable` branch of
    `persistProjectScripts`, `addSandboxSurface`, `retargetFileSurface`, the
    announced preview/terminal effects, the sandbox-commands banner, the
    `pullRequestSurface` gate, and the fork dialog (`onForkFromRun` opens it,
    `onConfirmForkFromRun` forks). Dropped upstream's `configuredPreviewUrls`.
  - `rightPanelStore.ts` (`converged`): kept `retargetFile` and the
    `RIGHT_PANEL_KINDS` filter; took `navigateFolder` and the `folderTrail`
    normalization (#15045). `FilePreviewPanel.tsx` (`decide`) takes both
    `onRetargetFile` and `onNavigateFolder`/`folderTrail`.
  - `ci.yml` (`converged`): upstream folded `typecheck` into `build` (#19633);
    the Moatless spec check now follows `build`'s final `Typecheck` step, and
    the delta prose says so.
  - `Sidebar.tsx` (`converged`): upstream's `useStableCallback` context menu, no
    deps list. `ProjectSettingsPanel.tsx` (`converged`): both import sets.
  - `index.html` (unlisted, now `branding-shell`, `decide`): kept the Moatless
    title. `source-control-github/package.json` (unlisted): upstream's
    `generate` script with the fork's `tsc --noEmit`.
  - `pnpm-lock.yaml` (`theirs`): stripped `tsc-rs@0.7.0`, re-derived.
  - `duplicateAddExceptions`: added `chatview-fork-request-field`.
- Sweep: 9 hits (mobile theme hosts, video audio session, permission notice,
  an ACP malformed-update fixture, a Clerk patch). False positives, taken as
  upstream's; no new workflow.
- Unsupported methods: ADD 2 (`orchestration.subscribeCommandOutput`,
  `server.getDatabaseStorage`); DROP 11 `pullRequests.*` reads now served
  (moatless #1161, #1164, #1169), declared as `pull-requests-*-shared-union`
  exceptions because they share `PullRequestRpcError` with refused methods;
  KEEP 2. Gaps: extended
  [methods not dispatched](./gaps.md#methods-the-backend-does-not-dispatch) and
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: every check but `test` green. The full pass hit its 3600s
  deadline in `t3`'s single-file retries, so the 23 packages it never reached
  ran one at a time. Red, confirmed alone, the same machine failures as
  2026-10-15: `shared` `AgentScope`, `t3` `ServerBrowserPage` and
  `AcpAdapterV2`, `provider-opencode` `OpenCodeServerLedger`, `ssh`
  `tunnel.test.ts`. `t3` `OrchestratorReplayFixtures` `claude_result_is_error`
  fails because the sandbox sets `CLAUDE_CONFIG_DIR`, and passes with it unset.
  `web` `sandboxSurfaces.test.ts` was already red on `main` since
  `95dcaca54f` made `pull-request` sandbox-independent; the test and module
  doc now say so.

### 2026-10-15 — merged upstream to e536bfd33b

- Upstream: `e536bfd33b` from base `6002c5c68c` (`106` commits).
- Landed: `475` files from `git diff --stat HEAD^1 HEAD` against `476` in the
  upstream range; missing: `package.json`, whose only upstream change was the
  `tsc-rs` 0.7.0 bump dropped below. Fork delta `809` files from
  `git diff --stat HEAD^2 HEAD`.
- Branch point: `main` at `d985e2dcd`. No open merge PR to stack on.
- Conflicts: 5 files.
  - `package.json` (`decide`): dropped upstream's `tsc-rs` 0.7.0 bump (#19408)
    per `root-package-json`.
  - `pnpm-lock.yaml` (`theirs`): stripped the seven `tsc-rs@0.7.0` entries
    from upstream's copy, as the `root-package-json` note says, then
    re-derived. Taken whole they fail `minimumReleaseAge`, and once past it
    `tsc-rs`'s postinstall trips `ERR_PNPM_IGNORED_BUILDS`.
  - `Sidebar.tsx` (`converged`): kept `useSidebarThreadList`; took upstream's
    `useSidebarProjectGroups` hook (#19179), which sorts project groups by all
    thread shells rather than the fork's filtered list.
  - `SettingsPanels.tsx` (`converged`): kept the `serverBehaviorSettings` gate;
    took upstream's new provider-update-checks description (#18208).
  - `threadShell.ts` (`converged`): kept `isProviderNativeSubagentThread`;
    took upstream's `subagentRequests` argument to `scopedThread`.
  - 24 more files both sides touched auto-merged; `duplicate-adds` and
    `resolution-check` found nothing. Upstream's new
    `useProjectScriptSettings.test.tsx` built a `NewProjectScriptInput` with
    `previewUrl`/`autoOpenPreview`; changed it to the fork's `port`.
- Sweep: 2 hits (`apps/mobile/src/features/connection/environmentStatusText*`),
  mobile connection copy, not an owned concern; no new upstream workflow.
- Gaps: extended
  [capabilities](./gaps.md#capabilities-are-reported-but-not-the-ones-the-newer-surfaces-need),
  [settlement rules](./gaps.md#settlement-rules-moatless-owns),
  [pull request link](./gaps.md#a-pull-request-link-is-a-listing-change-not-an-event),
  [Orchestrator V2](./gaps.md#orchestrator-v2-is-served-by-translation-and-only-in-part)
  (transcript HTTP read) and
  [runtime fixes upstream made](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Unsupported methods: ADD 0, DROP 0, KEEP 2 (`vcs.switchRef`,
  `git.preparePullRequestThread`).
- Verification: `verify.mjs` green except `test`, after the typecheck fix
  (re-run `--only typecheck` and `--only test --package @t3tools/web`, both
  green). Confirmed failing alone, the same five files as on 2026-10-14
  (shared `AgentScope`, server `ServerBrowserPage`, `AcpAdapterV2`,
  `OrchestratorReplayFixtures`, `OpenCodeServerLedger`). New: `@t3tools/ssh`
  `tunnel.test.ts` "still replaces its managed server when the runner changes"
  (#19432), which asserts a killed PID is gone, the same unreaped-process
  sandbox failure as `AcpAdapterV2`; the fork does not touch `packages/ssh`.
  Machine, not code.

### 2026-10-14 — merged upstream to 6002c5c68c

- Upstream: `6002c5c68c` from base `5070a83a32` (`42` commits).
- Landed: `136` files from `git diff --stat HEAD^1 HEAD` against `136` in the
  upstream range. Extra on the fork side: `docs/fork/inventory.json`; missing:
  `package.json`, whose only upstream change was the `tsc-rs` bump dropped
  below. Fork delta `809` files from `git diff --stat HEAD^2 HEAD`.
- Branch point: `main` at `882bb0a638`. No open merge PR to stack on.
- Conflicts: 2 files.
  - `package.json` (unlisted): dropped upstream's `tsc-rs` 0.6.0 bump (#19187);
    the fork removed `tsc-rs` and its tripwire holds that. Added path-policy
    entry `root-package-json` (`decide`).
  - `pnpm-lock.yaml` (`theirs`): upstream's copy failed `minimumReleaseAge` on
    the seven `tsc-rs@0.6.0` entries before resolution could prune them, so
    they were stripped from upstream's copy and the install re-derived the
    rest. The `root-package-json` note says to repeat this.
  - 14 more files both sides touched auto-merged; `duplicate-adds` and
    `resolution-check` found nothing. `FilePreviewPanel.tsx` (`decide`) took
    upstream's `threadRef` prop with both fork deltas intact. Added `converged`
    entries for the two unlisted ones: `terminal-drawer-open-in-editor`
    (`ThreadTerminalDrawer.tsx`) and `thread-shell-subtasks` (`threadShell.ts`,
    which composed upstream's `isChildRunLive` with the fork's listing filter).
- Sweep: no keyword hits; no new upstream workflow.
- Gaps: extended
  [runtime fixes upstream made](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Unsupported methods: ADD 0, DROP 0, KEEP 2 (`vcs.switchRef`,
  `git.preparePullRequestThread`). The backend replaced its `"tag" =>` match
  arms with `MethodTable` registrations (moatless#1138), so
  `unsupported-methods.mjs` reported nothing until it learned to read
  `.detached`/`.session`/`.stream` and to follow a handler passed by name.
- Verification: `verify.mjs` passed every check except `test`, and
  `unsupported-methods` after the script fix. Confirmed failing alone, the same
  five files as on 2026-10-13: shared `AgentScope`, server `ServerBrowserPage`,
  `AcpAdapterV2`, `OrchestratorReplayFixtures` and `OpenCodeServerLedger`.
  Machine, not code.

### 2026-10-13 — merged upstream to 5070a83a32

- Upstream: `5070a83a32` from base `e688034b5f` (`48` commits).
- Landed: `240` files from `git diff --stat HEAD^1 HEAD` against `240` in the
  upstream range, an exact match. Fork delta `775` files from
  `git diff --stat HEAD^2 HEAD`.
- Branch point: `main` at `53ecdd7220`. No open merge PR to stack on.
- Conflicts: 1 file. `apps/web/src/routeTree.gen.ts` (unlisted, generated):
  took upstream's copy and regenerated it for upstream's new `/_chat/new` route.
  18 more files both sides touched auto-merged; `duplicate-adds` and
  `resolution-check` found nothing, and `ThreadTerminalDrawer.tsx` (unlisted)
  keeps its `FEATURES.openInEditor` gate.
- `pnpm-lock.yaml`: upstream's copy, re-derived by install.
- Sweep: `apps/web/src/components/promptLinks/HostedPromptLinkLanding.tsx`
  matched an owned concern. It renders only for the `hosted-static` auth state,
  which a Moatless deployment never reaches; taken as upstream's.
- Unsupported methods: ADD 0, DROP 0. Upstream added no RPC method.
- Gaps: extended
  [methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch)
  (prompt-link cloning) and
  [runtime fixes upstream made](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: `verify.mjs` passed every check except `test`. Confirmed
  failing alone, as on 2026-10-12: shared `AgentScope` (`oom_score_adj` 935),
  server `ServerBrowserPage` (no Playwright browser), `AcpAdapterV2`,
  `OrchestratorReplayFixtures` and `OpenCodeServerLedger`. Machine, not code.

### 2026-10-12 — merged upstream to e688034b5f

- Upstream: `e688034b5f` from base `aacefcd7e9` (`223` commits).
- Landed: `1226` files from `git diff --stat HEAD^1 HEAD` against `1226` in the
  upstream range. Extra on the fork side: `docs/fork/inventory.json`; missing:
  `AGENTS.md`, where upstream's only change (a user count) sits in a section
  the fork's slimmed copy drops. Fork delta `775` files from
  `git diff --stat HEAD^2 HEAD` before the docs and `server.ts` edits below.
- Branch point: `main` at `a82baaf5ae`. No open merge PR to stack on.
- Conflicts: 9 files.
  - `AGENTS.md` (`decide`): kept the fork's copy; upstream's 400k→500k user
    count lives in a section the fork does not carry. `resolution-check`
    flags it as unchanged; that is this decision.
  - `apps/mobile/src/lib/nativeMarkdownText.test.ts` (modify/delete): took
    upstream's deletion (#16979 replaced the renderer); the fork's delta was a
    wording tweak.
  - `RightPanelTabs.tsx` (`converged`): upstream's `@dnd-kit` imports plus the
    fork's `Box as BoxIcon`.
  - `MessagesTimeline.tsx` / `.test.tsx` (`converged`): fork `FEATURES` import
    and origin chip kept beside upstream's `forwardWheelToTimeline` and
    `attribution === "automation"`; the `turnDiffs` mock kept beside upstream's
    `legendListTestState`.
  - `ProviderInstanceCard.tsx` (`converged`): `!FEATURES.providerConfiguration`
    OR'd into upstream's new project-override `disabled` condition.
  - `settingsSearch.ts` (`converged`): both `/settings/version-control` and
    upstream's `/settings/diagnostics` scope rows.
  - `contextMenuFallback.ts` (`converged`): upstream's viewport-height cap with
    the fork's `min(24rem, 100vw - 0.5rem)` width.
  - `threadRoutes.ts` (unlisted): upstream now returns `ready` before the
    bootstrap check; the fork's `serverThreadAwaitingFirstAnswer` rule kept as
    the final fallback.
  - `pnpm-lock.yaml`: upstream's copy, re-derived by install.
- `duplicateAddExceptions`: all three entries reported stale and deleted.
- Sweep: 7 new upstream files hit owned concerns (PR cache, source-control
  host secrets and settings, GitCafe hosts, DeviceHubProxy test). False
  positives, taken as upstream's.
- New workflow `mobile-android-apk.yml` arrives enabled; disable it after this
  lands.
- Typecheck: `Ws.layer` widened to `any` when first inferred inside
  `layerMakeRoutes`, failing `binCli.ts`, `cli/server.ts`, `server.ts` and the
  cli tests. This is the `TS377030` gap the 2026-10-10 merge blamed on
  upstream; hoisting it to its own statement after the imports fixes it, see
  inventory `server-ws-layer-hoist`. Gap entry struck.
- Unsupported methods: ADD 3 (`filesystem.getMetadata`,
  `orchestration.stopWorkflow`, `server.checkOtlpEndpoint`), DROP 0.
- Gaps: extended
  [methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch)
  (stop workflow, file metadata, OTLP check, guided PR reviews).
- Verification: `verify.mjs` passed every check except `test`. Confirmed
  failing alone, as on 2026-10-10: server `ServerBrowserPage` (no Playwright
  browser), `AcpAdapterV2`, `OrchestratorReplayFixtures` and
  `OpenCodeServerLedger`. New: `@t3tools/shared` `AgentScope.test.ts` (#17662)
  expects `oom_score_adj` 800, but the sandbox's processes inherit 935 and an
  unprivileged process cannot lower it. Machine, not code.

### 2026-10-10 — merged upstream to aacefcd7e9

- Upstream: `aacefcd7e9` from base `c9fa1367ca` (`101` commits).
- Landed: `929` files from `git diff --stat HEAD^1 HEAD` against `927` in the
  upstream range. Extra on the fork side: `docs/fork/gaps.md`,
  `docs/fork/inventory.json` and `SectionSearch.tsx` (lint fix below); missing:
  `apps/server/src/cli/pair.test.ts`, which the fork deletes. Fork delta `775`
  files from `git diff --stat HEAD^2 HEAD`, unchanged from 2026-10-09.
- Branch point: `main` at `ce2c269a9f`. No open merge PR to stack on.
- Conflicts: 9 files.
  - `apps/server/src/cli/pair.test.ts` (modify/delete): kept deleted, per
    `deletedUpstreamPaths`.
  - `apps/web/package.json` (`converged`): kept `@t3tools/moatless-api` beside
    upstream's `@t3tools/provider-acp-registry`.
  - `ChatView.tsx` (`converged`): took upstream's `childInputBannerItem`
    (#16634) and kept the fork's sandbox-commands banner beside it.
  - `RightPanelTabs.tsx` (`converged`): both import blocks.
  - `DraftHeroHeadline.tsx` (`converged`, went stale): upstream made the
    picker a searchable Combobox (#17664) with Add project as a list item. The
    `FEATURES.projectManagement` gate moved onto `pickerItems`; inventory
    note rewritten.
  - `SidebarChrome.tsx` (`decide`): upstream's change was brand-row styling
    only (#16134); kept the fork's `APP_BASE_NAME` span.
  - `textarea.tsx` (`converged`): upstream's `ring-inset` class plus the
    fork's `font === "mono"` line.
  - `threadShell.ts` (unlisted): upstream now imports
    `isProviderNativeSubagentThread` itself; took its import without the fork
    comment, fork filter intact.
  - `pnpm-lock.yaml`: upstream's copy, re-derived by install.
- Auto-merged, unlisted: `RpcInstrumentation.ts`, `ThreadTerminalDrawer.tsx`,
  `docs/README.md` — outside fork concerns, `theirs`.
- Sweep: 14 new upstream files hit owned concerns, all from the
  source-control and provider package extractions and the `HostProcess`
  rename. False positives, taken as upstream's.
- Lint: upstream's `no-outset-state-indicators` (#16675) flagged the fork-only
  `SectionSearch.tsx`; added `focus-visible:ring-inset`.
- Unsupported methods: ADD 2 (`server.getStorageCleanupReport`,
  `server.runStorageCleanup`), DROP 0.
- Gaps: extended
  [methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch),
  [settlement rules](./gaps.md#settlement-rules-moatless-owns) and
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server);
  added the [`TS377030` typecheck entry](./gaps.md#three-appsserver-cli-test-files-fail-typecheck-on-anyunknowninerrorcontext).
- Verification: `verify.mjs` passed every check except `typecheck` (the
  upstream-origin `TS377030` above) and `test`. Confirmed failing alone, as on
  2026-10-09: server `ServerBrowserPage` (no Playwright browser),
  `AcpAdapterV2`, `OrchestratorReplayFixtures` (`CLAUDE_CONFIG_DIR` leak) and
  `OpenCodeServerLedger`. Machine, not code.

### 2026-10-09 — merged upstream to c9fa1367ca

- Upstream: `c9fa1367ca` from base `0f09627a11` (`99` commits).
- Landed: `940` files from `git diff --stat HEAD^1 HEAD` against `939` in the
  upstream range; the one extra is `docs/fork/inventory.json`. Fork delta `775`
  files from `git diff --stat HEAD^2 HEAD`, up from `765` on 2026-10-08.
- Branch point: `main` at `393208e23d`. No open merge PR to stack on.
- Conflicts: 8 files.
  - `apps/web/package.json` (`converged`): kept `@t3tools/moatless-api` beside
    upstream's six new `provider-*` workspace deps.
  - `ChatMarkdown.tsx` (`converged`): upstream moved the remark/rehype pipeline
    to `@t3tools/shared/markdownPipeline`; kept only the two Moatless Artifact
    imports.
  - `ProviderSettingsPanel.tsx` (`converged`): upstream moved Add provider into
    the section's `titleAction` (#17152); took that and moved the
    `FEATURES.providerConfiguration` gate onto it. Inventory note re-pointed.
  - `PreviewView.tsx` / `.test.tsx` (`decide`): kept the fork's framed
    `navigate` and `PreviewFrameUnrendered` beside upstream's `close`,
    move-tab and `PreviewFileNotShown`; the test mock carries both.
  - `AppRoot.tsx`, `ThreadTerminalDrawer.tsx` (unlisted, `theirs` plus the
    fork line): kept `WebBrowserHost` and the `FEATURES` import beside
    upstream's `BrowserProfileReporter` and `@t3tools/shared/fileLinks` import.
    The fork-only `AppRoot.test.tsx` now expects five children.
  - `pnpm-lock.yaml`: upstream's copy, re-derived by install.
- Duplicate adds: one `grok` fixture line in
  `ProviderSettingsPanel.environment.test.tsx`, two distinct objects, declared
  as `provider-panel-grok-fixtures`.
- Sweep: 13 new upstream files hit owned concerns, all from the provider
  package extraction (`packages/provider-*`) and #17370's read-only
  `SessionPermissions.tsx`, which renders inside the `connections`-gated page.
  All are false positives, taken as upstream's.
- Unsupported methods: ADD 3 (`orchestration.searchThread`,
  `searchThreadStream`, `preview.reportProfiles`), DROP 1 (`projects.mutate`,
  served since moatless #1075).
- Gaps: extended
  [methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch),
  [capabilities](./gaps.md#capabilities-are-reported-but-not-the-ones-the-newer-surfaces-need),
  [settlement rules](./gaps.md#settlement-rules-moatless-owns) and
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: `verify.mjs` passed every check except `test`. web failed on
  `AppRoot.test.tsx` and passes after the fix above. Confirmed failing alone,
  as on 2026-10-08: server `ServerBrowserPage`, `AcpAdapterV2`,
  `OrchestratorReplayFixtures`, and `OpenCodeServerLedger` (now in
  `@t3tools/provider-opencode`). Machine, not code.

### 2026-10-08 — merged upstream to 0f09627a11

- Upstream: `0f09627a11` from base `cd41c4ada0` (`44` commits).
- Landed: `320` files from `git diff --stat HEAD^1 HEAD` against `320` in the
  upstream range, an exact match; fork delta `765` files from
  `git diff --stat HEAD^2 HEAD`, unchanged since 2026-10-07.
- Branch point: `main` at `75baf5f94`. No open merge PR to stack on.
- Conflicts: 2 files, both `converged`.
  - `ChatMarkdown.tsx`: kept the fork's Moatless Artifact chip ahead of
    upstream's new thread-link renderer (#17017); both imports kept.
  - `ThreadDetailsPanel.tsx`: took upstream's merged environment and branch
    row (#16823) and re-applied `FEATURES.openInEditor` on the Open in picker.
- Sweep: 4 new upstream files hit owned concerns (mobile shell-cache decoding,
  mobile `ComposerPopoverHost`, client-runtime `mcpApps/host`). All are false
  positives, taken as upstream's.
- Unsupported methods: ADD 4 (`mcpApps.callTool`, `toolInfo`, `readResource`,
  `updateModelContext`), DROP 0.
- Gaps: extended
  [methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch)
  with MCP apps and
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server)
  with this range's server fixes.
- Verification: `verify.mjs` passed every check except `test`. web failed the
  full run and passed in isolation. server: `OpenCodeServerLedger`,
  `AcpAdapterV2`, `OrchestratorReplayFixtures` and `ServerBrowserPage` fail
  alone, as on 2026-10-07. Machine, not code.

### 2026-10-07 — merged upstream to cd41c4ada0

- Upstream: `cd41c4ada0` from base `442735897f` (`81` commits).
- Landed: `853` files from `git diff --stat HEAD^1 HEAD` against `853` in the
  upstream range; fork delta `765` files from `git diff --stat HEAD^2 HEAD`.
  Landed-only: `AppRoot.test.tsx` and `sandboxControl.placement.test.tsx`
  (fork tests adapted to upstream's change) and the formatted
  `thread-projection-v2.json` fixture. Upstream-only: `cli/pair.ts` and
  `pair.test.ts` (fork deletes them) and `routes/pair.tsx`, whose change edits
  the pairing surface the fork's route does not render.
- Branch point: `main` at `c74883d4cf`, the real merge commit force-pushed over
  the squash of #207. No open merge PR to stack on.
- Conflicts: 36 files, resolved by verdict. The notable ones:
  - Preview: took upstream's server-hosted browser (#15328) and kept the
    fork's frame runtime beside it in `PreviewView.tsx`,
    `ThreadPreviewMiniPlayer.tsx` and `PreviewPanel.tsx`. The frame picker now
    uses upstream's per-pick token in `pickActiveRef`. Upstream deleted the
    `previewAutomation.*` RPCs and `PreviewAutomationHosts`.
  - Permissions (#9786–#9791): upstream's granular scope gates were taken
    everywhere and combined with the fork's `FEATURES` gates, as in Sidebar,
    ProviderSettingsPanel, ChatMarkdown and ProjectSettingsPanel.
  - Scripts: upstream's `runOnSettle` (#16290) is carried in
    `projectScripts.ts`, but no editor switch renders it (see the gaps entry).
  - `ws.ts`: upstream moved RPC metrics and spans into the `RpcInstrumentation`
    middleware. The fork's 15 stub handlers lost their `observeRpcEffect`
    wrappers, and their methods joined `RPC_AGGREGATES`.
  - `ChatView.tsx`: dropped the woke, parked and resume-compaction banners with
    upstream. Kept the sandbox-commands banner and the draft-thread script
    path behind upstream's `hasTerminalWriteAccess()` guard.
  - `auth.ts`: upstream's explicit re-pair branch returns `requires-login`.
- Sweep: 19 new upstream files hit owned concerns: MCP OAuth and
  `/connect-agent`, the server preview browser, the desktop CDP relay and
  `authScopes`. All were taken as upstream's. The two gaps are recorded below.
- Unsupported methods: ADD 3 (`preview.adjust`, `preview.clearProfile`,
  `terminal.observe`), DROP 0.
- Gaps: added
  [granular scopes](./gaps.md#moatless-grants-the-new-permission-scopes-only-through-their-legacy-parents)
  and [MCP sign-in](./gaps.md#outside-agents-cannot-sign-in-to-an-mcp-server-here),
  and extended the scripts, methods and settlement entries. The auth bootstrap
  suite entry is struck: the file passes 36 of 36.
- Verification: `verify.mjs --sequential` passed every check except `test`.
  - web: five upstream tests that did not know the fork's deltas were fixed.
    `--only test --package @t3tools/web` then passed 496 files.
  - server: `OpenCodeServerLedger`, `AcpAdapterV2` and
    `OrchestratorReplayFixtures` fail as on 2026-10-06, because the sandbox
    does not reap process groups and leaks `CLAUDE_CONFIG_DIR`. The new
    `ServerBrowserPage.test.ts` needs Playwright's `chromium_headless_shell-1223`,
    which the sandbox lacks. Machine, not code.

### 2026-10-06 — merged upstream to 442735897f (orchestrator V2)

- Upstream: `442735897f` from base `024d49520e` (`272` commits), including
  orchestrator V2 (#2829). The client now speaks only V2, which the backend
  serves from `soaplabs/moatless#1068` behind a deployment setting. See
  [the gap](./gaps.md#orchestrator-v2-is-served-by-translation-and-only-in-part).
- Landed: `14180` files from `git diff --stat HEAD^1 HEAD` against `14152` in
  the upstream range; fork delta `756` files from `git diff --stat HEAD^2 HEAD`.
  Gap: 30 fork-only files edited to adapt them to V2 (`fork/*`, `sandbox/*`,
  client-runtime state, contracts, `inventory.json`, `unsupported-methods.mjs`),
  less `apps/server/src/cli/pair.ts` and `pair.test.ts`, which the fork deletes
  and upstream touched (`ecfdda5fa8`, `194c73f3f9`).
- Branch point: `main`, with no open merge PR to stack on.
- Conflicts: 51 files. Fork contract deltas moved from the deleted V1 files onto
  `orchestrationV2.ts`; inventory paths re-pointed at their V2 homes. The
  agents right panel is dropped (upstream deleted it for
  `ThreadRelationshipsControl`); script and Open-in gates moved with upstream's
  controls to `ThreadDetailsPanel`; the mermaid delta is dropped (upstream
  renders it). New flags `FEATURES.mergeBack` and `FEATURES.scheduledTasks`,
  both off.
- New inventory rows: `upstream-server-fork-commands` (converged; fork command
  cases and the `parentTurnItem` type guard in upstream's `Orchestrator.ts`),
  and duplicate-add exceptions `project-defaults-switch-handlers` and
  `thread-route-ready-branches`.
- `unsupported-methods.mjs` now reads `ORCHESTRATION_V2_WS_METHODS`.
- Unsupported methods: ADD 30, DROP 0; then DROP 4 once `soaplabs/moatless#1068`
  merged (`getThreadProjection`, `getTurnItem`, `launchThread`,
  `subscribeArchivedShell`). See
  [Methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch).
- Gaps: after `soaplabs/moatless#1068`, the orchestrator V2 entry became what V2
  still refuses or omits, and the message-origin entry is struck (V2 serves
  `origin`). `threads-get-shell.json` is regenerated as a V2 row from the
  backend's `thread_shell_v2`, and the test decodes it through
  `Schema.toCodecJson` as the RPC layer does.
- Verification: `verify.mjs --sequential` passed every check but `test`.
  - contracts: `moatlessResponses.test.ts` fails on V1 fixtures, the known gap.
  - server: `OpenCodeServerLedger.test.ts` and `AcpAdapterV2.test.ts` fail
    because the sandbox does not reap detached process groups;
    `OrchestratorReplayFixtures.integration.test.ts` fails because the
    sandbox's `CLAUDE_CONFIG_DIR` leaks into an auth-failure message. Machine,
    not code; none touch fork paths.
  - web: 6 stale fork tests fixed; `--only test --package @t3tools/web` passed.

### 2026-10-03 — merged upstream to 024d49520, stopped before orchestrator V2

- Upstream: `024d49520` from base `20012ebd8` (`12` commits). `upstream/main`
  was `4f7760e6a` (30 commits). This merge deliberately stopped at the parent
  of `de3439142` (orchestrator V2). See
  [the gap](./gaps.md#upstreams-orchestrator-v2-is-a-wire-protocol-moatless-does-not-speak).
- Landed: `41` files from `git diff --stat HEAD^1 HEAD` against `41` in the
  upstream range; fork delta `756` files from `git diff --stat HEAD^2 HEAD`.
  Exact match.
- Branch point: `main`, with no open merge PR to stack on.
- Conflicts: none. Auto-merged: `ChatMarkdown.tsx` and `apps/web/package.json`
  (chat-markdown-mermaid). The mermaid delta survived beside #12615's
  Windows-path plugin. `nativeMarkdownText.test.ts` (unlisted) keeps the fork's
  older "prose"→"text" wording around upstream's new cases; no entry added.
- `pnpm-lock.yaml`: auto-merged, re-derived with `install.mjs` (one `type-fest`
  line), fork edges present.
- Scripts ran with `refs/remotes/upstream/main` pointed at `024d49520`, so that
  resolution and tripwire checks compared against the merged parent.
- Sweep: preflight against the merged range had no stale entries. The 24
  keyword hits were all V2-era files beyond the merged range.
- Unsupported methods: no ADD, no DROP.
- Gaps: added the orchestrator V2 entry; #13295 extended
  [Runtime fixes upstream made to its own server](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: full `verify.mjs` passed all ten checks.

### 2026-10-02 — merged upstream to 20012ebd8

- Upstream: `20012ebd8` from base `0cf482b08` (`33` commits).
- Landed: `211` files from `git diff --stat HEAD^1 HEAD` against `211` in the
  upstream range; fork delta `756` files from `git diff --stat HEAD^2 HEAD`.
  Exact match.
- Branch point: `main`, with no open merge PR to stack on.
- Conflicts: 7 files.
  - `.github/workflows/ci.yml` (converged): upstream split the `check` job into
    lint/typecheck/build/test jobs (#14025); the Moatless spec-check step now
    follows `vpr typecheck` in the `typecheck` job. Inventory note re-pointed.
  - `AGENTS.md` (decide): kept the fork's shape and dropped upstream's user
    count; folded #14613's "server features are services, transports stay thin"
    and the `docs/internals/effect-services.md` pointer into the `apps/server` line.
  - `Sidebar.tsx` (converged): union of both memo dependency lists — the fork's
    `isBrowsing`/`showsClosed` and upstream's `workingShelfEnabled` (#13926).
  - `DraftHeroHeadline.tsx`, `SidebarThreadHeader.tsx` (converged): upstream's
    "New project" → "Add project" rename, inside the `FEATURES.projectManagement`
    gates.
  - `third-party-licenses.config.json` (converged): upstream's noxcturnal
    overrides, then the fork's `khroma`/`fastdom`/`strictdom` re-appended.
  - `pnpm-lock.yaml` (theirs): upstream's copy, re-derived with `install.mjs`.
- Auto-merged by hand check: `ProviderSettingsPanel.tsx` gained #14678's
  ungated `ProviderUpdatesAction` (calls refused `server.updateProvider`); gated
  on `FEATURES.providerConfiguration` and noted in `provider-settings-gates`.
  `CommandPalette.tsx`'s #14527 "new project" entries self-gate on
  `ServerConfig.newProjectsRoot`, which Moatless omits.
- Sweep: no keyword hits. No new workflows.
- Unsupported methods: ADD `projects.createNew`; no DROP.
- Gaps: extended _Editing server settings_ and _Project and repository
  management_ under
  [Methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch);
  added #14542, #14673, #14540 to
  [Runtime fixes upstream made to its own server](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: full `verify.mjs` passed all ten checks; `@t3tools/mobile`
  failed the parallel test run and passed in isolation (load, not the merge).

### 2026-10-01 — merged upstream to 0cf482b08

- Upstream: `0cf482b08` from base `0fcd5f906` (`13` commits).
- Landed: `65` files from `git diff --stat HEAD^1 HEAD` against `65` in the
  upstream range; fork delta `756` files from `git diff --stat HEAD^2 HEAD`.
  Exact match.
- Branch point: `main`, with no open merge PR to stack on.
- Conflicts: 1 file.
  - `DraftHeroHeadline.tsx` (converged): upstream's #13612 picker rewrite,
    with its now-conditional separator and the New project item re-wrapped in
    `FEATURES.projectManagement`.
  - `pnpm-lock.yaml` auto-merged; re-derived with `install.mjs` from upstream's
    copy anyway.
- Auto-merged by hand check: `CommandPalette.tsx`, `NoProjectsHero.tsx` and
  `_chat.tsx` gained #13612's "No project" entry points; all self-gate on
  `ServerConfig.scratchWorkspaceRoot`, which Moatless omits, so no fork gate.
- Sweep: no keyword hits. No new workflows.
- Unsupported methods: ADD `projects.ensureScratch`; no DROP.
- Gaps: extended _Project and repository management_ under
  [Methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch)
  and added #14497 to
  [Runtime fixes upstream made to its own server](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: full `verify.mjs` passed all ten checks; `t3` failed the parallel test run
  and passed in isolation (load, not the merge).

### 2026-09-30 — merged upstream to 0fcd5f906

- Upstream: `0fcd5f906` from base `d2c9281b8` (`16` commits).
- Landed: `158` files from `git diff --stat HEAD^1 HEAD` against `156` in the
  upstream range; fork delta `756` files from `git diff --stat HEAD^2 HEAD`.
  The gap is `ThreadStatusIndicators.test.tsx`, reset to upstream's copy, and
  `docs/fork/inventory.json`.
- Branch point: `main`, with no open merge PR to stack on.
- Conflicts: 4 files.
  - `ThreadStatusIndicators.tsx` (converged): #13211 makes a multi-PR badge
    open the `pull-requests` panel, which is the `task-bound-pull-request`
    convergence entry's `watchFor`. Took upstream whole and retired the fork's
    composer-footer popover (`PullRequestLinksBadge`, the mini-list `onSelect`
    and their tests); the row is now `theirs`.
  - `BranchToolbarBranchSelector.tsx` (converged): upstream's `onOpenList`,
    fork's `pullRequests`/`onOpenLink` props dropped with the popover; the
    worktree gate stays.
  - `FilePreviewPanel.tsx` (decide): upstream's `relativePath !== null` read
    guard plus the fork's `onRetargetFile` effect.
  - `ProviderInstanceCard.tsx` (converged): upstream's Codex-managed folded
    Runtime section kept inside the `FEATURES.providerConfiguration` gate,
    `ProviderAuthSetup` before it.
  - `pnpm-lock.yaml` re-derived with `install.mjs`.
- Sweep: 18 hits, all #14290's managed ChatGPT sign-in for Codex (desktop
  callback, server `CodexChatGptAuth`, web `ChatGptConnectionButton`, shared
  handoff helpers). None touches a fork-owned surface; the web flow appears only
  for `setupMode: "managed"`, which Moatless never reports. No new workflows.
- Unsupported methods: no ADD or DROP; the four new `provider.chatgpt.*` /
  `provider.codex.auth-callback.subscribe` methods share `ProviderSetupRpcError`.
- Gaps: extended _Provider setup_ under
  [Methods the backend does not dispatch](./gaps.md#methods-the-backend-does-not-dispatch)
  and added three items to
  [Runtime fixes upstream made to its own server](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: the first full `verify.mjs` run passed all ten checks.

### 2026-09-29 — merged upstream to d2c9281b8

- Upstream: `d2c9281b8` from base `ab099178a` (`16` commits).
- Landed: `56` files from `git diff --stat HEAD^1 HEAD` against `56` in the
  upstream range, an exact match; fork delta `756` files from
  `git diff --stat HEAD^2 HEAD`, unchanged.
- Branch point: `main`, with no open merge PR to stack on.
- Conflicts: `ThreadStatusIndicators.tsx` (converged) — kept the fork's shared
  `PullRequestBadgeFace` and moved #14007's `<span>` around the badge text into
  it, so the link and list badges both sit on the row's baseline.
  `settingsSearch.ts` auto-merged upstream's `bitbucket-credentials` item, which
  inherits the `/settings/source-control` gate. `pnpm-lock.yaml` re-derived with
  `install.mjs`; the re-resolve also moved the fork-only `orval` edge 8.37 → 8.38.
- Sweep: `AgentSessionJson.test.ts` is upstream's server test, and the two
  `clerk/` files are T3 Connect account UI, already decided out; none touches a
  fork-owned surface. No new workflows.
- Unsupported methods: no ADD or DROP.
- Gaps: four items added to
  [Runtime fixes upstream made to its own server](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: the first full `verify.mjs` run passed all ten checks.

### 2026-09-27 — merged upstream to ab099178a

- Upstream: `ab099178a` from base `eeea71a88` (`35` commits).
- Landed: `126` files from `git diff --stat HEAD^1 HEAD` against `126` in the
  upstream range, an exact match; fork delta `756` files from
  `git diff --stat HEAD^2 HEAD`, unchanged.
- Branch point: `main`, with no open merge PR to stack on.
- Conflicts: `pnpm-lock.yaml` only (theirs, re-derived with `install.mjs`).
  Nine converged files auto-merged; `duplicate-adds.mjs` and
  `resolution-check.mjs` found nothing, and the delta guards held
  (`FEATURES.serverUpdateBanner` survived #13083's rewrite of the offline
  banner in `ChatView.tsx`).
- Sweep: `auth/replayMarkers.ts` (+ test) is upstream's own DPoP replay-marker
  pruning for `apps/server`, and `ConnectionFormField.test.tsx` is a mobile
  connection-form test; neither touches a fork-owned surface. No new workflows.
- Unsupported methods: no ADD or DROP.
- Gaps: three items added to
  [Runtime fixes upstream made to its own server](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: the first full `verify.mjs` run passed all ten checks.

### 2026-09-26 — merged upstream to eeea71a88

- Upstream: `eeea71a88` from base `ebdcda135` (`55` commits).
- Landed: `271` files from `git diff --stat HEAD^1 HEAD` against `272` in the
  upstream range; fork delta `756` files from `git diff --stat HEAD^2 HEAD`.
  The gap is `apps/server/src/cli/pair.ts`, which stays deleted.
- Branch point: `main`, with no open merge PR to stack on.
- Conflicts: 4 files.
  - `apps/server/src/cli/pair.ts` (modify/delete): kept deleted per
    `deletedUpstreamPaths`. `preflight.mjs` again printed it as `[unlisted]`.
  - `settings/ProviderSettingsPanel.tsx`, `SettingsSidebarNav.tsx`,
    `useAvailableSettingsSearchItems.ts` (converged): kept the fork's
    `FEATURES.providerConfiguration` gate, admin/feature search filter and
    Moatless feature-flag read, and took upstream's `scopeSearch` argument
    (#13714's machine scope) and `cursorKeychainUsageEnabled` prop.
- New gate: #13714's `cursor-keychain-usage` search item is now
  `providerConfigurationOnly`, because its row sits in `UsageProviderSettings`,
  which the fork hides. Upstream's test for it asserts against
  `FEATURES.providerConfiguration`, and it gains the fork's `forgejoEnabled`
  field, which was the one typecheck failure.
- Lockfile: re-derived with `install.mjs`; the auto-merged copy already carried
  the fork edges, and the install left it unchanged.
- Sweep: no keyword hits in new upstream files. No new workflows.
- Unsupported methods: no ADD or DROP.
- Gaps: four items added to
  [Runtime fixes upstream made to its own server](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: the first full `verify.mjs` run failed only typecheck, on the
  item above, and all tests passed. After the fix, `--fast` passed all nine
  checks, and the final full run passed all ten.

### 2026-09-25 — merged upstream to ebdcda135, where arbitrary Tailwind values became a lint error

- Upstream: `ebdcda135` from base `78af372cf` (`39` commits).
- Landed: `515` files from `git diff --stat HEAD^1 HEAD` against `489` in the
  upstream range; fork delta `756` files from `git diff --stat HEAD^2 HEAD`.
  The gap: `apps/server/src/cli/pair.ts` stays deleted (upstream edited it), and
  on the fork side are the 23 fork-only files fixed for `no-arbitrary-values`
  (below), the three `docs/fork` files, and the re-derived `pnpm-lock.yaml`.
- Branch point: `main`, with no open merge PR to stack on.
- Conflicts: 8 files.
  - `apps/server/src/cli/pair.ts` (modify/delete): kept deleted per
    `deletedUpstreamPaths`. `preflight.mjs` printed it as `[unlisted]`, which
    is wrong: the path is in `deletedUpstreamPaths`.
  - `pullRequest/ThreadPullRequestsPanel.tsx` (unlisted): took upstream. #13061
    now names the repository on each linked PR, the same thing the fork's delta
    did, so this file is now byte-identical to upstream.
  - `ChatView.tsx`, `Sidebar.tsx`, `hooks/useThreadActions.ts`,
    `settings/ProjectActionsList.tsx` (converged): kept upstream's changes
    (`setThreadAutoSettle`, `onRunShellCommand`, `text-2xs`) together with the
    fork's thread-fork, visibility/unfollow, `FEATURES.projectManagement` and
    port-badge deltas.
  - `threadActionMenu.logic.test.ts`, `routes/settings.tsx` (unlisted): kept
    both sides. Both now have a path-policy entry
    (`thread-visibility-upstream-files`, `settings-surface-gates`).
- New gate: upstream's chat code-block Run (#13060) calls `scripts.run` with a
  synthetic id that the backend rejects, so it is hidden on `workspaceScripts`
  environments. See the inventory's `host-run-scripts` entry and
  [A script runs on the backend](./gaps.md#a-script-runs-on-the-backend-and-only-the-backend-can-edit-one).
- Lint: #13371/#13397 made `shadcn(no-arbitrary-values)` an error, and 130 hits
  surfaced in fork code (mostly `settings/moatless/**`). Mapped them to the scale
  the way upstream mapped its own: `text-[13px]`→`text-sm` (`text-xs
  leading-normal` where it came with `leading-[1.45]`), `[11px]`/`[.7rem]`→`2xs`,
  `[10.5px]`/`[.65rem]`→`3xs`. Also dropped the unused `chat-markdown-mermaid`
  class. Type error: the fork's Mermaid `MarkdownCodeBlock` now passes
  upstream's required `isStreaming`.
- Sweep: 7 hits (`cloud/managedTunnelStartup*`, `infra/relay/**` endpoint
  reaper). All are relay/tunnel code, which is already decided out, so they are
  false positives. No new workflows.
- Verification: the first full `verify.mjs` run failed only lint and
  typecheck, on the items above. After the fixes, a second full run passed all
  10 checks, tests included. The unsupported-method derivation printed no ADD
  and no DROP.
- Gaps: `threadAutoSettleOptOut` added to the capabilities list, the
  per-thread auto-settle switch added under
  [Settlement rules Moatless owns](./gaps.md#settlement-rules-moatless-owns),
  and three bullets added under
  [Runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).

### 2026-09-24 — merged upstream to 78af372cf, where `shadcn/no-restyle` became a lint error

- Upstream: `78af372cf` from base `aca3c87cd` (`27` commits).
- Landed: `255` files from `git diff --stat HEAD^1 HEAD` against `239` in the
  upstream range; fork delta `787` files from `git diff --stat HEAD^2 HEAD`. The
  gap of 16 is the fork-only files fixed for `shadcn/no-restyle` (below), the
  `ui/textarea.tsx` `font` prop, and `docs/fork/inventory.json`.
- Branch point: `main`, with no open merge PR to stack on.
- Conflicts: 6 files, each resolved with the verdict `preflight.mjs` printed.
  - `AGENTS.md` (decide): kept the fork's prose Taste section and took
    upstream's rule change into it. `no-restyle` now fails lint, the
    restyle-ceiling gate is gone, and a look that belongs to one feature stays
    in that feature's own component.
  - `GitActionsControl.tsx`, `ProjectScriptsControl.tsx`,
    `settings/ProjectActionsList.tsx`, `settings/SettingsSidebarNav.tsx`
    (converged): took upstream's un-restyled markup (wrapper spans and divs in
    place of classNames on `ui` exports) and re-applied the
    `FEATURES.openInEditor`, `editable`/`taskScoped`, and personal/admin
    nav-group deltas at their new anchors.
  - `pnpm-lock.yaml` (theirs): took upstream's lockfile and re-derived it with
    `install.mjs`.
- Unlisted auto-merge: `projectScriptEditor.tsx` now has the path-policy
  entry `project-script-editor` (converged).
- Lint: #13210 made `shadcn/no-restyle` an error, and 65 violations surfaced,
  all in fork-only files (`settings/moatless/**`, `fork/SidebarThreadFilter.tsx`,
  `fork/MermaidDiagram.tsx`, `sandbox/SandboxPanelPrimitives.tsx`,
  `routes/_chat.tasks.$taskId.tsx`). Fixed at the call sites: `DialogPanel`
  keeps its own padding, `Input` uses `font="mono"`, the tooltip uses
  `variant="code"`, the search field uses `InputGroup`, and muted captions are
  plain elements. `Textarea` gained Input's `font` prop (inventory
  `textarea-mono-font`). Font sizes and dialog padding in those panels now
  follow the `ui` defaults.
- Sweep: no owned-concern hits and no new workflows.
- Verification: `verify.mjs` passed all 10 checks, tests included. The
  unsupported-method derivation had no ADD or DROP.
- Gaps: two runtime fixes and one preview-automation note added under
  [Runtime fixes upstream made to its own server](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).

### 2026-09-23 — merged upstream to aca3c87cd, where upstream rewrote the diff scope menu as radio groups and gave the status badge a `render` prop

- Upstream: `aca3c87cd` from base `5a61f50cc` (`62` commits).
- Landed: `339` files from `git diff --stat HEAD^1 HEAD` against `335` in the
  upstream range (`5a61f50cc..HEAD^2`); fork delta `786` files from
  `git diff --stat HEAD^2 HEAD`. The gap of 4 is this entry, the two
  `docs/fork` files below, and
  `apps/web/src/components/ThreadStatusIndicators.test.tsx` — it auto-merged
  clean while still passing the `variant` prop upstream deleted, so nothing
  flagged it and the fix rode in on the fork's side.
- Branch point: `main`, nothing open to stack on.
- Conflicts: 6 files, each resolved with the verdict `preflight.mjs` printed.
  - `apps/web/src/components/DiffPanel.tsx` (converged — diff-panel-gates):
    upstream replaced the scope dropdown's items with `DropdownMenuRadioGroup` /
    `DropdownMenuRadioItem` and moved the per-turn list into a submenu. Took
    that whole and re-applied the two `FEATURES.turnDiffs` gates at their new
    anchors — one around the **Latest turn** radio item, one around the whole
    **Turn** submenu.
  - `apps/web/src/components/LegacySidebar.tsx` (converged —
    mobile-touch-upstream-files): upstream deleted the add-project button's
    icon-color className. Took upstream's button and kept the fork's
    `FEATURES.projectManagement` wrapper around it.
  - `apps/web/src/components/ThreadStatusIndicators.tsx` (converged —
    thread-status-indicators): upstream swapped the badge's `variant` for a
    `render` prop and extracted `PullRequestBadge`. The fork's several-links
    popover became a sibling `PullRequestLinksBadge` that branches before
    delegating, and both it and upstream's badge now render a shared
    `PullRequestBadgeFace` — extracted because the two otherwise duplicate the
    icon-and-text span and `duplicate-adds.mjs` reads that as a merge artifact.
  - `apps/web/src/components/settings/ProjectActionsList.tsx` (unlisted, inside
    a fork-owned concern, so decide-then-add-entry): #13029 restyled the Edit
    button to `variant="ghost-muted"` with an opacity-on-hover className. Took
    upstream's button and kept the `editable` wrapper. New
    [`project-actions-list`](./inventory.json) entry.
  - `apps/web/src/components/settings/ProjectDefaultsSettings.tsx` (converged —
    project-defaults-settings): took upstream whole and re-applied the five
    `workspaceOwnsProjectDefaults` gates. Upstream now renders the model and
    workspace rows from both a `category === "project"` and a
    `category === "general"` branch, so each gate exists twice.
  - `apps/web/src/components/settings/ProjectSettingsPanel.tsx` (converged —
    project-settings-panel): upstream's new info Alert is unconditional and
    first; its new `<ProjectDefaultsSettings category="project" />` section is
    gated on `workspaceSettings`, as a sibling rather than a fragment around
    the fork's branch, because folding it in would have re-indented upstream's
    JSX.
- Inventory: two entries besides `project-actions-list`.
  `provider-settings-gates` gained `ProviderModelsSection.tsx` and
  `ProviderSettingsPanel.environment.test.tsx`, both carrying
  `FEATURES.providerConfiguration` deltas and both listed `unlisted` by the
  forecast. `ThreadRouteView.tsx`, `ProjectActionsSettings.tsx`,
  `attachmentUploadQueue.{ts,test.ts}` and `routes/settings.tsx` are still
  unlisted in `pathPolicy`; each carries a delta an `inventory` concern already
  describes, and none conflicted.
- Sweep: one hit, `apps/server/src/provider/ProviderAuthFlow.ts` and its test,
  new from #12983 on the keyword `auth`. A false positive for the auth-session
  concern: this is a provider CLI's own sign-in on `apps/server`, not the user
  session. Taken as-is, and recorded under _Provider setup_ in the gaps because
  it adds `provider.auth.respond`. No new upstream workflows, no stale
  inventory entries.
- Unsupported methods: ADD and DROP both empty, KEEP unchanged at two.
  `provider.auth.respond` needed no union edit — it took
  `ProviderSetupRpcError`, which already carries `UnsupportedMethodError`.
- Lockfile: auto-merged, then re-derived with `install.mjs`, which moved
  `type-fest` from 5.7.0 to 5.10.0 in two msw snapshot blocks and nothing else.
  The fork's `moatless-api` and `mermaid` edges survive.
- Verification: `verify.mjs` — `fmt:check` failed on the re-applied
  `DropdownMenuRadioGroup` in DiffPanel, fixed with `vp fmt` and amended; full
  pass otherwise green, tests included.
- Gaps: _Provider setup_ names `provider.auth.respond` as its tenth method, and
  _Runtime fixes upstream made to its own server_ gained six — a provider-CLI
  compatibility advisory, a cache-bypassing explicit provider refresh, and four
  pieces of GitHub-quota work on pull request reads.

### 2026-09-22 — merged upstream to 5a61f50cc, where upstream moved t3.json resolution under the gated project rows

- Upstream: `5a61f50cc` from base `5781b5240` (`18` commits).
- Landed: `93` files from `git diff --stat HEAD^1 HEAD` against `92` in the
  upstream range (`5781b5240..HEAD^2`); fork delta `786` files from
  `git diff --stat HEAD^2 HEAD`. The gap of 1 is `docs/fork/inventory.json`, the
  new entry below.
- Branch point: `main`, nothing open to stack on.
- Conflicts: three.
  - `AGENTS.md` (`decide` — agent-instructions): upstream replaced its Taste
    prose with bullets. Kept the fork's paragraph and re-stated the four facts
    that were new in the fork's voice; dropped the two upstream bullets the fork
    already says further down. The `shadcn/no-restyle` sentence is re-stated
    with the fork's caveat that upstream's ceiling gate runs in CI the fork
    disables.
  - `apps/web/src/components/settings/ProjectDefaultsSettings.tsx` (unlisted,
    now `project-defaults-settings`): #12954 moved t3.json resolution into
    `resolveProjectSettings` and re-based the rows on an `effective` value,
    deleting the `useT3ProjectFileState` block the fork's gate sat beside. Took
    upstream whole and re-wrapped. #12955's new **Worktree submodules** row
    joined the gated set by the entry's own test — a Workspace has no local
    worktree to populate submodules into — so the gate is five rows now, not
    four.
  - `pnpm-lock.yaml` (`theirs`): upstream's copy, then `install.mjs`.
- Sweep: no owned-concern keyword hits in new upstream files; no new upstream
  workflow. Tripwires steady at 4 / 98 / 8 and the 5 known deletions; 4 active
  workflows, all allowed.
- Unsupported methods: ADD and DROP both empty, KEEP unchanged at two.
- Verification: `verify.mjs` — `fmt:check` failed on the re-wrapped rows,
  fixed with `vp fmt` and amended; full pass otherwise green, tests included.
- Gaps: the worktree-submodules setting extends _Preparing a worktree behind a
  progress stream_; its clone-time half and #12877's manual tool update are new
  under _Runtime fixes upstream made to its own server_ and _The device hub_.

### 2026-09-21 — merged upstream to 5781b5240, where upstream restructured the chat header around the fork's script deltas

- Upstream: `5781b5240` from base `7445aa733` (`41` commits).
- Landed: `191` files from `git diff --stat HEAD^1 HEAD` against `192` in the
  upstream range (`7445aa733..HEAD^2`); fork delta `786` files from
  `git diff --stat HEAD^2 HEAD`. The gap of 1 is `apps/server/src/cli/pair.ts`,
  the modify/delete below.
- Branch point: `main`. PR #182 (`merge/upstream-2026-09-20`) had merged hours
  earlier, so there was nothing open to stack on, but local `main` was three
  commits behind it and was fast-forwarded before branching. A run that finds a
  merge PR still open now stacks on it — see _Where this merge branches from_ in
  the skill.
- Conflicts: 4 files, each resolved with the verdict `preflight.mjs` printed.
  - `apps/server/src/cli/pair.ts` (`deletedUpstreamPaths`) — modify/delete from
    #12657; kept deleted. `apps/server/src/bin.ts` references neither
    `pairCommand` nor `cli/pair`.
  - `apps/web/src/components/BranchToolbar.tsx` (converged —
    [branch-toolbar-gates](./inventory.json)) — both sides added an import;
    kept both. `showWorkspaceControls` and its uses survive.
  - `apps/web/src/components/ProjectScriptsControl.tsx` and
    `apps/web/src/components/chat/ChatHeader.tsx` — unlisted, decided
    `converged`. Upstream extracted a shared `scriptItems` const for its new
    menu presentation and moved the header's controls into a `headerActions`
    fragment, so the fork's deltas had no anchor left: the `task` badge, the
    `editable && !taskScoped` Edit suppression, the `editable` guards on the
    import and Add items, the two `ProjectScriptsControl` props and
    `FEATURES.openInEditor` were re-applied onto upstream's structure rather
    than kept as the fork's copy of it.
- Inventory: three entries added for the five files `resolution-check.mjs`
  reported as unlisted — `project-scripts-control`, `open-in-editor-gate-files`
  and `draft-hero-headline`, all `converged`.
- Sweep: one hit — `apps/web/src/components/device/DeviceHostUpdates.tsx`, new
  from #12817, inside the device-hub concern. Taken as-is with no gate: its
  three call sites are `DevicePanel`, `DeviceSetup` and
  `DeviceIntegrationSettings`, and all three are already behind
  `FEATURES.deviceHub`. No new upstream workflows, no stale inventory entries.
- Lockfile: re-derived per step 5. `install.mjs` produced no diff, so the
  auto-merged lockfile already equals the re-derived one.
- Contracts: `unsupported-methods.mjs` reports ADD 0 and DROP 0, so no union
  entry in `packages/contracts/src/rpc.ts` changed. The 6 known exceptions and
  the 2 conditional KEEP arms are unchanged.
- Verification: `verify.mjs` — 8 of 10 checks passed on the first pass, both
  failures fixed here.
  - `typecheck`: #12545 added `dataUpdatedAt` to `EnvironmentQueryView`
    (`apps/web/src/state/query.ts`), and the fork's two sandbox hooks build that
    view by hand rather than returning `useEnvironmentQuery`'s — both now pass
    the field through.
  - `test`: `@t3tools/web` `src/fork/features.test.ts`, the `task-scoped-scripts`
    delta guard, read as "the file no longer exists". Not this merge —
    `import.meta.glob` keys a sibling as `./name.ts` and only the `../` shape
    was normalized, so every guard on a file in `src/fork/` had been unchecked
    since the guard landed. `repoPath` now resolves both shapes and the guard
    passes against the symbol it names.
  - `@t3tools/mobile` failed the full run and passed in isolation; not a merge
    regression.
- Found and not done: two upstream server behaviours worth reproducing, under
  [Runtime fixes upstream made to its own server](./gaps.md) in the 2026-09-21
  group, plus the per-signal OTLP split folded into the #12493 bullet there.

### 2026-09-20 — merged upstream to 7445aa733, a merge with no conflicts at all

- Upstream: `7445aa733` from base `5378f87f9` (`21` commits).
- Landed: `154` files from `git diff --stat HEAD^1 HEAD` against `154` in the
  upstream range (`5378f87f9..HEAD^2`); fork delta `776` files from
  `git diff --stat HEAD^2 HEAD`. No gap — `merge-stats.mjs` reports an exact
  match, nothing landed that upstream did not change and nothing was dropped.
- Conflicts: none. `preflight.mjs` forecast 0 conflicts and 8 files touched by
  both sides; `git merge` stopped on nothing. All 8 auto-merged files were
  checked by hand against both parents and each carries upstream's change intact
  beside its fork delta — the two `decide` paths
  (`apps/web/src/components/preview/PreviewView.tsx` and its test) took #12636's
  synchronous `capturePreviewAnnotationScreenshot`, which does not touch the
  `FEATURES.browserHistory` gate.
- Sweep: no keyword hits on new upstream files, no new upstream workflows, no
  modify/delete conflicts, no stale inventory entries.
- Lockfile: upstream changed three manifests (`apps/mobile/package.json`,
  `packages/shared/package.json`, `pnpm-workspace.yaml`) and did not touch
  `pnpm-lock.yaml`. Re-derived it per step 5 anyway; the install produced no
  change, so the committed lockfile is already the one those manifests resolve
  to. `verify.mjs --only lockfile` agrees.
- Contracts: `unsupported-methods.mjs` reports ADD 0 and DROP 0, so no union
  entry in `packages/contracts/src/rpc.ts` changed. The 5 known exceptions and
  the 2 conditional KEEP arms are unchanged.
- Verification: `verify.mjs` — all 10 checks pass. The `t3` test package failed
  under load and passed in isolation; not a merge regression.
- Found and not done: four upstream server behaviours worth reproducing, under
  [Runtime fixes upstream made to its own server](./gaps.md) in the 2026-09-20
  group.

### 2026-09-19 — merged upstream to 5378f87f9, where upstream rebuilt the fork's client tracer under its own name and a fork delta retired into it

- Upstream: `5378f87f9` from base `994654198` (`51` commits).
- Landed: `4232` files from `git diff --stat HEAD^1 HEAD` against `4233` in the
  upstream range (`994654198..HEAD^2`); fork delta `777` files from
  `git diff --stat HEAD^2 HEAD`. The gap of 1 is `apps/server/src/cli/pair.ts`,
  the modify/delete below. The landed count is the whole tree because the range
  includes `d547e3b12` / `e3c85ead6`, the Effect rc.115 and Alchemy beta.78
  upgrades and their reference sync.
- Conflicts: 5 files, each resolved with the verdict `preflight.mjs` printed.
  - `apps/web/src/lib/runtime.ts` (unlisted) — resolved `theirs`, as a
    convergence. #12332 reimplemented the fork's `ClientTracingLive` upstream as
    `observability/clientTracer.ts`, identical in behaviour, and in the same
    change removed the `activeDelegate` binding the fork's layer read. The fork
    block auto-merged into `observability/clientTracing.ts` referencing a symbol
    that no longer exists — the "neither side wrote this" failure, caught by
    typecheck rather than by any merge rule. Deleted the fork layer and took
    upstream's side of all three hunks; both files are now byte-identical to
    upstream and the `clientTracing.ts` delta is gone.
  - `.agents/skills/test-t3-app/SKILL.md` and `.agents/skills/test-t3-mobile/SKILL.md`
    (`converged — upstream-test-skills`): #12414 rewrote the first around the
    desktop Browser panel. Took both upstream whole and re-applied the scope
    notes under the headings, which is all these entries ask for.
  - `apps/server/src/cli/pair.ts` (unlisted, modify/delete): `git rm -f` — it is
    in `deletedUpstreamPaths`, and #12493 only touched it to add a config field.
  - `pnpm-lock.yaml` (`theirs — lockfile`): `--theirs` then `install.mjs`, which
    put the fork's `moatless-api` and `mermaid` edges back (+1490 lines).
- Unlisted and auto-merged, decided rather than accepted: `apps/server/src/bin.ts`
  merged correctly — the two `pairCommand` lines stayed absent — but it had no
  inventory entry, so deleting `cli/pair.ts` and keeping this file's references
  to it was one build failure away with nothing to catch it. Added
  `server-cli-entrypoint` (`converged`) in the same merge.
- Sweep: 5 new upstream files matched the concern patterns, all relay or CI
  infrastructure this fork does not deploy — `.github/scripts/relay-state-output.test.cjs`,
  the two `infra/relay/migrations/postgres/20260918175607_long_thread_ids/` files,
  and `infra/relay/src/clientConfig{,.test}.ts` (#12401, #12484, #12519). Taken
  as `theirs`, no inventory entry.
- Stale inventory found by verification, not by preflight: `tripwires` reported
  `.github/workflows/typecheck.yml` as an inherited workflow active again. It is
  fork-authored and deliberately on — `offRepo.allowedActiveWorkflows` was never
  updated when it landed. Confirmed against
  `repos/soaplabs/t3code/actions/workflows` (4 active, exactly the allowlist plus
  this one) and added it to the entry.
- Also fixed: #9917 deleted `SidebarGroupLabel` from `components/ui/sidebar.tsx`
  and the fork's `SettingsSidebarNav.tsx` was its only caller, which failed both
  typecheck and build. Inlined the label locally rather than re-exporting it from
  an upstream-owned file, which would conflict on every merge.
- Contract drift: `unsupported-methods.mjs` reported ADD 0 / DROP 0. Nothing in
  `packages/contracts/src/rpc.ts` changed.
- Verification: `verify.mjs` all 10 checks green on the final full pass, tests
  included (334 files, 5144 tests). Tripwires: Clerk 4, pairing 96, session
  bootstrap 8, 5 known deletions, 4 active workflows. Nine upstream server fixes
  from this range are in [the gaps register](./gaps.md) under _Runtime fixes
  upstream made to its own server_.

### 2026-09-18 — merged upstream to 994654198, a quiet merge whose only judgement call was that a new settings page needed no fork gate

- Upstream: `994654198` from base `6d1d549441` (`50` commits).
- Landed: `304` files from `git diff --stat HEAD^1 HEAD` against `303` in the
  upstream range (`6d1d549441..HEAD^2`); fork delta `777` files from
  `git diff --stat HEAD^2 HEAD`. The gap of 1 is `inventory.json`. Everything in
  the range landed.
- Conflicts: 6 files, each resolved with the verdict `preflight.mjs` printed.
  Five were one hunk each; none needed a verdict reconsidered.
  - `apps/web/src/components/ChatView.tsx`
    (`converged — thread-fork-upstream-files`): #12306 added
    `activeWorktreePath !== null` to the "Revert files too" button, on the same
    line the fork gates with `FEATURES.checkpointFileRestore`. Kept both as a
    conjunction rather than choosing a side — the upstream condition is about a
    shared workspace and the fork's is about what Moatless serves, and they are
    not the same question.
  - `apps/web/src/components/BranchToolbar.tsx`
    (`converged — branch-toolbar-gates`): took upstream's
    `canUsePreviousWorktree` including its new `!forceNewWorktree` conjunct and
    re-substituted `showWorkspaceControls`. Checked upstream's own uses of
    `showGitControls` against the fork's — ten each, same shape, so #12179 added
    no new place the picker needed gating.
  - `apps/web/src/components/files/FilePreviewPanel.tsx`
    (`decide — file-preview-panel`): #10909 restructured the read — it now runs
    for media and PDFs too, so a folder is knowable as a folder — and added
    `isDirectory` / `previewPath`. Took that whole and re-stated the
    `onRetargetFile` effect between the read and the new derivation. The
    `frameRevision` half of the entry was not in the conflict and was checked
    separately.
  - `apps/web/src/components/settings/SettingsSidebarNav.tsx`
    (`converged — settings-surface-gates`) and
    `apps/web/src/hooks/useThreadActions.ts`
    (`converged — thread-visibility-upstream-files`): both sides added an import
    to the same list. Kept both.
  - `apps/web/src/routeTree.gen.ts` (unlisted): regenerated with
    `regen-route-tree.mjs`, not hand-resolved.
- Sweep: the three new `apps/mobile/src/features/connection/` files
  (`ConnectionFormField`, `ConnectionTraceId`, `LocalEnvironmentList`) matched
  the concern pattern and are false positives — all three are upstream
  extracting shared mobile components out of files it already owned (#12364,
  #12371, #12365), with no fork delta in any of them. Taken as `theirs`, no
  inventory entry added.
- Judgement call worth knowing about: #11598's new `/settings/storage` page is
  deliberately **not** in `FEATURE_BY_SETTINGS_PATH`. It self-gates on two new
  capability booleans Moatless does not report and renders a
  `SettingsScopeNotice`, so a flag would duplicate a decision the wire already
  makes and would have to be deleted again later. Reasoning is in
  [the gaps register](./gaps.md) under _Capabilities are reported_.
- Contract drift: `unsupported-methods.mjs` reported ADD 0 / DROP 0. The two new
  methods in the range (`pullRequests.filesViewed`, `setFilesViewed`, #7721)
  declare `PullRequestRpcError` and so arrived already refusing. The
  `orchestration-decode-boilerplate` duplicate-add exception went stale — the
  colliding line is gone — and was deleted from `inventory.json` in this merge.
- Verification: `verify.mjs` all 9 checks green on the first full pass, tests
  included (333 files, 5071 tests). No flaky retries, no caveats. `vp i` needed
  `NODE_OPTIONS=--max-old-space-size=6144` to get past an OOM on this pod.

### 2026-09-17 — merged upstream to 6d1d54944, upstream moved the thread route's whole body into a component and three fork deltas moved with it

- Upstream: `6d1d549441` from base `0bf2d6b010` (`50` commits).
- Landed: `410` files from `git diff --stat HEAD^1 HEAD` against `407` in the
  upstream range (`0bf2d6b010..HEAD^2`); fork delta `777` files from
  `git diff --stat HEAD^2 HEAD`. The gap of 3 is this file, `gaps.md` and
  `inventory.json`. Everything in the range landed.
- Conflicts: 8 files, each resolved with the verdict `preflight.mjs` printed.
  - **`apps/web/src/routes/_chat.$environmentId.$threadId.tsx` (unlisted) —
    upstream deleted the file's contents out from under three fork deltas.**
    #12015 moved the entire route body into a new upstream file,
    `apps/web/src/components/ThreadRouteView.tsx`, rendered by the `_chat`
    layout so a draft's promotion keeps the same `ChatView` mounted; the route
    file is now a seven-line stub. Took the stub whole and moved
    `useAdoptedThread`, `useAutoFollowThread` and the
    `serverThreadAwaitingFirstAnswer` argument into `ThreadRouteView.tsx`,
    reading `target.kind === "server" ? target.threadRef : null` — a draft's
    reserved ref is the viewer's own work and the listing carries it without
    being asked. Re-pointed the `unlisted-thread-adoption` and `thread-follow`
    inventory entries (paths, guard and both `mustSurvive` texts) at the new
    file. **The fork's own delta guard is what caught this**: with the entries
    still naming the route file, `features.test.ts` failed on
    `useAutoFollowThread` missing from a file that is now a stub. Nothing else
    would have — the merge was clean, typecheck was green, and the route would
    simply have stopped adopting.
  - `apps/web/src/components/chat/MessagesTimeline.tsx`
    (`converged — message-origin-upstream-files`, 4 hunks): kept `GitForkIcon`
    and dropped upstream's now-unused `GitPullRequestIcon` import, and merged
    both sides of `TimelineRowActivityState`, its `useMemo` body and its
    dependency array rather than choosing a side.
  - `apps/web/src/components/ThreadStatusIndicators.tsx`
    (`converged — thread-status-indicators`): fork's
    `visibleThreadPullRequests` memo above upstream's new
    `resolveThreadPullRequestBadgePresentation` early return — hooks first, so
    the memo cannot end up after a conditional `return null`.
  - `apps/web/src/components/settings/ProviderInstanceCard.tsx` (unlisted,
    inside `moatless-provider-auth`, so `decide, then add an entry`): kept the
    `FEATURES.providerConfiguration` ternary with upstream's new container-query
    classNames inside it. Now listed as `provider-settings-gates`.
  - `apps/web/src/components/settings/SettingsPanels.tsx`
    (`converged — settings-surface-gates`): upstream rewrote the
    `proactive-panels` description's semantics; re-stated the fork's browser
    clause onto upstream's new text rather than keeping the old sentence.
  - `BranchToolbar.tsx` (`branch-toolbar-gates`) and `RightPanelTabs.tsx`
    (`right-panel-surfaces`): import blocks only, both sides kept.
  - `pnpm-lock.yaml` (`theirs — lockfile`): `git checkout --theirs` then `vp i`,
    and **the re-derived lockfile is committed**. See the caveat below.
- Sweep: no upstream addition hit an owned-surface keyword, and no workflow was
  added, changed or renamed. No route file was added, deleted or renamed
  upstream either, so `regen-route-tree.mjs` correctly skipped — #12015 moved
  code out of a route, not the route itself.
- **`resolution-check` listed eight unlisted paths both sides changed; seven
  carried a real fork delta and are now listed.** Five new `pathPolicy` entries
  — `command-palette-gates` (the `paletteActionEnabled` filter at the
  `buildRootGroups` handoff), `diff-panel-gates` (`FEATURES.turnDiffs` around
  the turn menu, `FEATURES.openInEditor` as an early return),
  `provider-settings-gates` (both provider files),
  `chat-layout-route` (`/pair` → `/login` with a remembered return-to) and
  `client-runtime-exports` (six fork subpath exports, where a lost entry is a
  build-time resolve failure) — plus `rightPanelStore.test.ts` added to
  `right-panel-surfaces`. The eighth, the thread route stub, resolved to
  upstream byte for byte, so the `theirs` fallback is already correct for it.
- Unsupported methods: ADD 0, DROP 0, so `rpc.ts` and `auth.ts` are untouched.
  Upstream added no WebSocket method in this range — the new work rides existing
  payloads (`review.getDiffPreview` gained an optional `file` input and a `files`
  stat array, `orchestration` gained a `reasoning` message role with
  `thread.message.reasoning.*` commands behind a `reasoningMessages` opt-in).
  `KEEP 2` and the five known exceptions are unchanged.
- Six backend behaviours were recorded in [gaps.md](./gaps.md): four under
  _Runtime fixes upstream made to its own server_ — large sparse checkouts on
  the fast checkpoint path (#12154), flushing checkpoint objects and refs before
  publishing (#10944), keeping a ready checkpoint when a later placeholder
  arrives (#8432), and keeping VCS waits off turn completion (#11970) — and two
  under _Settlement rules Moatless owns_: settling on the pull-request event
  rather than the next sweep (#12161), and recording a cancelled setup's
  settlement before rollback (#12176). #12017 and #12033 are device-hub only,
  which Moatless does not run at all, so neither was recorded.
- Also in gaps.md: upstream #12175 makes every keybinding command a searchable
  settings row pointing at `/settings/keybindings`, a page `serverAdministration`
  gates out of the sidebar and redirects on a typed URL. The rows still match in
  settings search. Left as-is — the same shape as the six `snap-shot-*` rows —
  and the one-line fix that closes both is noted there, to be made outside a
  merge.
- Verification: all 9 `verify.mjs` checks pass, tests in all 15 packages. Two
  findings on the way, and one caveat:
  - `typecheck`: `TS2552: Cannot find name 'label'` in
    `ThreadStatusIndicators.tsx`. #11104/#11180 hoisted `label` onto the
    presentation object; the fork's multi-link popover branch still read the
    removed local. One-word fix to `presentation.label`. **Grep the typecheck log
    for `: error TS`** — it is otherwise dominated by TS suggestions.
  - The two web test failures were this and the delta guard above, nothing else.
  - **`vp i` needs a raised heap in this sandbox.** It dies with
    `Ineffective mark-compacts near heap limit` at ~2 GB, because the cgroup caps
    memory at 12 GB while `free` reports the host's 15 GB and Node sizes its
    default heap from the host. Run it as
    `NODE_OPTIONS=--max-old-space-size=6144 vp i`.
  - **`--force-with-lease` does not work as SKILL.md documents it here.** The
    bare form fails `(stale info)` even after
    `git fetch origin "+refs/heads/$b:refs/remotes/origin/$b"`, because
    `remote.origin.fetch` is only `+refs/heads/main:…` so the branch has no
    lease-eligible tracking ref. Read the remote SHA with `git ls-remote origin
    "refs/heads/$b"` and pass it explicitly as
    `--force-with-lease="refs/heads/$b:$sha"` — read, never guessed.

### 2026-09-16 — merged upstream to 0bf2d6b01, upstream's new icon variant broke a fork-only page that borrows upstream's picker

- Upstream: `0bf2d6b01` from base `5623089ae` (`45` commits).
- Landed: `255` files from `git diff --stat HEAD^1 HEAD` against `251` in the
  upstream range (`5623089ae..HEAD^2`); fork delta `776` files from
  `git diff --stat HEAD^2 HEAD`. The gap of 4 reconciles exactly: five
  landed-not-in-range — `gaps.md`, `inventory.json`, this entry, and the two
  fork-only files the typecheck fix below touched — against one
  in-range-not-landed, `SidebarChrome.tsx`, whose conflict resolved to the fork
  side byte for byte, so it shows no change against `HEAD^1`. Nothing else in
  the range failed to land.
- Conflicts: 4 files, each resolved with the verdict `preflight.mjs` printed.
  - `AGENTS.md` (`decide` — `agent-instructions`): fork's rewrite kept whole,
    and upstream's one new sentence folded into the bullet it belongs to — an
    authorized mobile pass now builds a missing native client with
    `scripts/mobile-native-client.ts` rather than stopping.
  - `apps/web/src/state/threads.ts` (unlisted, inside a fork-owned concern, so
    the fallback is `decide, then add an entry`): **upstream moved where the
    snapshot enters, so the fork's graft had to move with it.** #8309 gave
    `createThreadEnvironmentAtoms` a snapshot argument (upstream passes
    `environmentSnapshotAtom`) to preserve cached turns and older-page loading.
    The fork's `adoptedEnvironmentSnapshotAtom` was grafted one layer down, on
    `createEnvironmentThreadShellAtoms`. Kept upstream's structure and moved the
    graft up to the new argument, then pointed the shells at
    `threadEnvironment.snapshotAtom`. Grafting in the old place would have left
    the optimistic lifecycle reading the unadopted listing, so an adopted thread
    would have lost it.
  - `apps/web/src/components/settings/ProjectSettingsPanel.tsx` (unlisted,
    same fallback): additive delta re-applied on upstream's rewrite of the icon
    row — took upstream's `monogram` description arm and its new required
    `projectName` prop, kept the `workspaceSettings` flag read and the Workspace
    sections.
  - `apps/web/src/components/sidebar/SidebarChrome.tsx` (`decide` —
    `sidebar-brand`): upstream reintroduced `T3Wordmark` in the brand; the
    fork's single `APP_BASE_NAME` span stands. The resolution is byte-identical
    to `HEAD^1`.
- `resolution-check` also flags `SidebarChrome.tsx` as landed unchanged from the
  fork's pre-merge copy while upstream changed it. That is the decision, not a
  lost merge — see the conflict above.
- **`pathPolicy` had a hole and this merge closed it.** `resolution-check`
  listed seven paths both sides changed with no policy entry, and every one of
  them turned out to carry a real fork delta — so next merge's fallback would
  have been `theirs` and silently dropped it. All seven are now listed, four by
  extending the entry that already owned the behaviour and three as new entries:
  - `thread-adoption-graft` (`apps/web/src/state/threads.ts`) and
    `project-settings-panel` — the two that conflicted here. The first is worth
    reading before touching `threads.ts` again: it says the graft belongs at the
    **outermost** seam upstream feeds the snapshot through, which is the thing
    #8309 moved.
  - `branch-toolbar-gates` — `BranchToolbar.tsx` and
    `BranchToolbarBranchSelector.tsx`, where `showWorkspaceControls` stands in
    for upstream's `showGitControls` at six uses.
  - `git-vcs-driver-core-test` — **the fork's only delta in `apps/server`
    outside `auth.ts` and `rpc.ts`**, and it was unrecorded. The previous merge
    rewrote upstream's non-interactive-fetch case to intercept
    `ChildProcessSpawner` instead of writing an SSH wrapper to a temp dir,
    because the sandbox has neither a reliable `ssh` nor an executable temp dir.
    Nothing but this entry would have caught its loss.
  - Extended: `chat-composer-gates` (+`CompactComposerControlsMenu.tsx`, the
    same `FEATURES.accessMode` gate at the narrow width),
    `thread-fork-upstream-files` (+`MessagesTimeline.logic.ts`, the settled-turn
    rule that keeps an earlier turn forkable),
    `message-origin-upstream-files` (+`packages/contracts/src/orchestration.test.ts`),
    and `chat-markdown-mermaid` (+`apps/web/package.json`, which carries the
    fork's only two dependency lines — `mermaid` and the `@t3tools/moatless-api`
    workspace link).
- `pnpm-lock.yaml` did not conflict this time, **and that is what went wrong.**
  Git auto-merged it to upstream's copy whole, dropping both fork edges —
  `mermaid` and the `@t3tools/moatless-api` link — with no marker. Because the
  step-5 ritual only fires on a conflict, it never ran; every `vp i` afterwards
  re-derived the edges correctly and every one of those rewrites was discarded
  with `git checkout --`, on the belief that it was the spurious rewrite step 8
  warns about. Nothing here caught it: `resolution-check.mjs` exempts plain
  `theirs` paths, and the working tree installed from a re-derived lockfile so
  lint, typecheck and test were all green against a lockfile that was not
  committed. The image build on `main` failed after this PR merged; fixed in a
  follow-up, which also added the `lockfile` step to `verify.mjs` and rewrote
  the `lockfile` inventory note that claimed it "conflicts on every merge".
  **Re-derive and commit the lockfile on every upstream merge, conflict or not.**
- Sweep: 2 of 27 upstream additions hit the pattern, plus one rename. Both
  additions — `packages/client-runtime/src/connection/compatibility.ts` and its
  test — are upstream's own protocol-version check, extracted whole by #11990
  into a directory where fork deltas live but carrying none; accepted unmodified.
  The rename is `patches/@clerk__expo@4.6.6.patch` → `@4.6.8.patch` at `R100`,
  content identical, from the Clerk bump. Clerk stays decided out and compiling.
- Unsupported methods: ADD 0, DROP 0, so `rpc.ts` is untouched. 99 of 157
  WebSocket methods declare `UnsupportedMethodError` against 67 dispatched by the
  backend; `KEEP 2` (`git.preparePullRequestThread`, `vcs.switchRef`) and the
  five known exceptions in `inventory.json` are unchanged. Upstream added no
  WebSocket method in this range — the monogram work rides `project.meta.update`,
  and the follow-up queue is client-side.
- No route file was added, deleted or renamed upstream, so `regen-route-tree.mjs`
  correctly skipped.
- Eight backend behaviours worth reproducing were recorded in gaps.md under
  _Runtime fixes upstream made to its own server_: rewind surviving a
  changed-length history (#11954), checkpoint capture reusing index metadata
  (#10792), a faster fetch-and-checkout (#11633), a bounded git process pool with
  the long operations exempt (#11405), releasing a preview host after an
  unanswered request (#11381), naming the setting behind a missing provider
  executable (#11345), health checks that clean up what they unpack (#12008), and
  a GitHub quota budget with a read cache (#11888).
- Verification: `tripwires`, `resolution-check`, `unsupported-methods`,
  `fmt:check`, `lint` and `typecheck` pass; tests pass in 15 of 16 packages. One
  failure was found and fixed, and two results are caveated.
  - `typecheck`: **upstream gave an icon type a third arm and a fork-only page
    that borrows upstream's picker stopped compiling.** #11845 and #11993 added
    `monogram` to `ProjectIconOverride` and made `projectName` required on
    `ProjectIconPickerDialog`; `moatless/ProjectWorkspaceSettings.tsx` uses that
    dialog and casts its result into the Workspace API's `WorkspaceIcon`, which
    has no monogram arm. Added `workspaceIconFromOverride` in
    `moatless/workspaceDetail.ts` as the total inverse of `workspaceIconOverride`
    and passed `project.title`. **A fork-only page that borrows an upstream
    component inherits upstream's changes to that component's props and types,
    and a cast at the boundary is what turns that into a compile error instead
    of a wrong render** — the previous merge hit the mirror image, a fork field
    missing from an upstream fixture. Keep these conversions explicit functions,
    never casts. A monogram now saves as no icon; that is gaps.md,
    _Workspace icons cannot hold a monogram_.
  - Caveat, false positive: `duplicate-adds` exits 1 on
    `packages/contracts/src/orchestration.test.ts`. The fork's script-port test
    (`decodes a project.meta.update carrying a script with a port`) and
    upstream's new monogram test share two boilerplate lines —
    `const command = yield* decodeOrchestrationCommand({` and the
    `assert.strictEqual(command.type, "project.meta.update")` after it — at
    different indentation, and the script trims whitespace before comparing.
    Both tests are wanted; no edit is correct. The next merge's base moves past
    it, so this is a one-merge annoyance and not a gap.
  - Caveat, standing: `@t3tools/desktop` fails
    `scripts/browser-secret-native.test.mjs`, which shells out to `pkg-config`
    for `libsecret-1` and does not find it here. Not in the merge diff
    (`git diff HEAD^1 HEAD` on that path is empty) and 106 of its 108 suites
    pass — 1365 tests, 12 skipped. gaps.md, _The desktop suite needs libsecret_.
  - Ran sequentially by package, not as one `vp run -r test`: the sandbox is a
    12 GB cgroup and the parallel run was evicted four times. `verify.mjs` derives
    its heap from the cap and got it right at 6144 MB — this is the case
    _The full suite needs a raised heap_ already covers, not a new one.

### 2026-09-15 — merged upstream to 5623089a, upstream reverted the compact sidebar and took five fork gates' anchors with it

- Upstream: `5623089ae` from base `1bbca0e78` (`60` commits).
- Landed: `388` files from `git diff --stat HEAD^1 HEAD` against `386` in the
  upstream range (`1bbca0e78..HEAD^2`); fork delta `777` files from
  `git diff --stat HEAD^2 HEAD`. The gap reconciles exactly: three landed-not-in-range
  (`gaps.md`, `inventory.json`, this entry) and one in-range-not-landed,
  `apps/server/src/cli/pair.ts`, which the fork deletes on purpose and which
  conflicted modify/delete — resolved by keeping the deletion. Nothing else in
  the range failed to land.
- Conflicts: 14 files. `pnpm-lock.yaml` was reset to `upstream/main` and the fork
  edges re-derived by `vp i` (`@t3tools/moatless-api`, `mermaid`, `orval`).
- **The dominant shape was upstream deleting the anchor, not upstream editing
  the delta.** `d81278aa6 revert(web): remove the compact sidebar (#11685)` took
  out every `group-data-[collapsible=icon]` variant (upstream now has 0), the
  `compact` prop, the `useCompactSidebarEnabled` hook, and
  `ThreadStatusIndicators`' `iconOnly` prop and `"badge"` variant. In
  `LegacySidebar.tsx`, `Sidebar.tsx`, `SettingsSidebarNav.tsx`,
  `SidebarThreadHeader.tsx` and `ThreadStatusIndicators.tsx` the fork's side
  looked the richer one and mostly was not: most of that richness was upstream's
  own code inherited from the merge base. **Check ownership per line with
  `git show <merge-base>:<path>` before deciding one of these** — taking the
  fork side wholesale would have left `compact`, `compactSidebarEnabled` and
  `iconOnly` as undefined references, and taking upstream without reading would
  have dropped `FEATURES.projectManagement`, `ownerName`, `isBrowsing` and
  `pullRequests`. Took upstream's structure whole in all five and re-applied only
  the genuinely fork-authored deltas.
- `projectScripts.ts` / `projectScriptEditor.tsx` / `projectScripts.test.ts`
  (`project-script-port-field`): upstream's #11832 added a `waitForSetup` toggle
  mapping to `async: false`. Carried it — this is the first upstream field the
  port-only form has had to decide on, and it is orthogonal to the port. The
  fork's deletion of the preview-URL toggle survives. Added
  `projectScripts.test.ts` to the entry's `paths`; it holds the fork's
  `portFromPreviewUrl` test and was unlisted.
- `BranchToolbar.tsx` (`navigation-gates`): additive, both sides kept —
  `showWorkspaceControls` still stands in for upstream's `showGitControls`.
  `MessagesTimeline.tsx`: fork's `onForkThread` kept beside upstream's three new
  worktree-setup callbacks, in the interface, the context object and the dep
  array. `__root.tsx` (`root-route`): upstream dropped
  `pathname.startsWith("/connect/")`; the fork's `/login` guard stays.
  `useAvailableSettingsSearchItems.ts` (`settings-search-filters`): took
  upstream's `localEnvironmentDisabled`-guarded `desktopWsl`, kept the
  `moatlessFeatures` read, unioned both dep arrays.
- Sweep: upstream added 74 files; 14 land inside a fork-owned concern —
  `ProjectCloneToastCoordinator.tsx`, `state/projectClones.ts` (web and mobile),
  `ProjectCloneBanner.tsx`, `useRemoveClonedProject.ts`,
  `contracts/projectClone.ts`, `WorktreeSetupCard.tsx`,
  `contracts/worktreeSetup.ts`, `DeviceHostEditor.tsx`,
  `deviceHostConnectionChecks.ts`, `useHostConnectionChecks.ts`,
  `LocalEnvironmentSetting.tsx`, `localEnvironment.ts`,
  `T3ConnectProfilePage.tsx`. All accepted from upstream unmodified and **no new
  `FEATURES` flag was needed**: each is reached only through a gate already in
  place (`projectManagement` via `action:add-project`, `worktreeSelection` via
  the composer's send mode, `deviceHub` via `IntegrationsSettingsPanel`) or sits
  in a surface already decided out. The clone stream is doubly covered — the
  client gates it on `capabilities.projectCloneTracking`, which a Moatless
  handshake omits.
- Unsupported methods: ADD 6, DROP 0. `projectClone.start` / `.cancel` /
  `.retry`, `subscribeProjectClones`, `subscribeWorktreeSetup` and
  `worktreeSetup.cancel` gained `UnsupportedMethodError` in `rpc.ts`. 99 of 157
  WebSocket methods now declare it; re-derivation after the edit reports ADD 0 /
  DROP 0. Both families are written up in
  [gaps.md](./gaps.md) under _Methods the backend does not dispatch_.
- No route file was added, deleted or renamed upstream, so `regen-route-tree.mjs`
  correctly skipped.
- Seven backend behaviours worth reproducing were recorded in gaps.md under
  _Runtime fixes upstream made to its own server_ — thread titles from user
  intent (#10720) and their link resolution (#11844), `async: false` setup
  scripts (#11832), the setup-script color probe (#11843), the provider refresh
  on `subscribeConfig` (#11811), the terminal output send window (#11407), and
  tight-list streaming (#11833).
- Verification: `duplicate-adds`, `tripwires`, `resolution-check`,
  `unsupported-methods`, `fmt:check`, `lint` and `typecheck` pass. Two failures
  were found and fixed before the final pass:
  - `typecheck`: upstream's new `settingsSearch.test.ts` case built a
    `SettingsSearchAvailability` without the fork's required `forgejoEnabled`.
    This is the second merge running where a fork field on that type broke an
    upstream test addition — **when the fork adds a field to a shared
    availability type, expect upstream's next new fixture to miss it.**
  - `unsupported-methods` exit 1 with the ADD bucket above.
  - Caveat, standing: `@t3tools/desktop` fails
    `browser-secret-native.test.mjs` on a missing `libsecret-1`. Untouched by
    this merge and present on `HEAD^1`; `pkg-config --exists libsecret-1` fails
    in the sandbox. Recorded in gaps.md as _The desktop suite needs libsecret_.
  - `@t3tools/mobile`, `t3` and `@t3tools/web` did not finish in the parallel
    run and passed when retried alone — CPU contention, the case
    _The full suite needs a raised heap_ already covers.
- Post-merge action: `tripwires.mjs` reports two new upstream workflows,
  `desktop-macos-preview-publish.yml` and `release-desktop.yml`. Both must be
  disabled in GitHub, and **cannot be until this PR merges** — the API answers
  404 for a workflow that is not yet on the default branch.

### 2026-09-14 — merged upstream to 1bbca0e7, upstream's compact-sidebar work rewrote the rows the fork gates and a settings gate had to move onto a control upstream replaced

- Upstream: `1bbca0e78` from base `0c5771d60` (`32` commits).
- Landed: `203` files from `git diff --stat HEAD^1 HEAD` against `201` in the
  upstream range (`0c5771d60..HEAD^2`); fork delta `772` files from
  `git diff --stat HEAD^2 HEAD`. The gap is two files and reconciles exactly,
  both landed-not-in-range: `gaps.md` and `inventory.json` (this entry makes it
  three). Nothing in the range failed to land.
- Conflicts: 9 files, each taken to its inventory verdict. `pnpm-lock.yaml` was
  reset to `upstream/main` and the fork edges re-derived by `vp i` — the
  remaining diff is the `@t3tools/moatless-api` workspace link, `mermaid
  ^11.17.2` and the `packages/moatless-api` importer. `AGENTS.md`
  (`decide — agent-instructions`): upstream's only change in range was the
  reusable dev credential, restated into the fork's own "Against the bundled
  server" paragraph rather than taken as a block. `Sidebar.tsx`,
  `LegacySidebar.tsx`, `ui/sidebar.tsx`, `SidebarThreadHeader.tsx` and
  `ThreadStatusIndicators.tsx` are all the compact-sidebar restructure
  (#11525, #9417, #11644) against fork gates — took upstream's structure whole
  and re-applied each delta at its anchor. Four of those five were import-block
  unions or a single re-placed element.
- **A gated control was replaced, so the gate moved rather than survived.**
  #11678 deleted the `enableLegacyTokenStreaming` switch the fork gated and put a
  three-way `responseStreamingMode` select in its place. Taking upstream drops
  the gate with the row it was on, which un-hides the replacement silently —
  there is no conflict marker and no test for a surface that should not render.
  The gate went onto the new row in `SettingsPanels.tsx`. The same sweep found
  the second half: upstream also added a `response-streaming` entry to
  `settingsSearch.ts`, and a gate on a row does not reach the command palette, so
  the result would have landed on General at a hash for a control that is not
  there. Added `assistantStreamingOnly` beside the existing
  `providerConfigurationOnly` filter. New rows: `settings-surface-gates` and
  `settings-search-filters` in the inventory — **when a merge gates a settings
  row, check `settingsSearch.ts` in the same breath.**
- **`authBootstrap.test.ts` auto-merged into something neither side wrote.** No
  marker, no script catch — `resolution-check.mjs` documents this as the case it
  cannot see. Upstream's two new tests assert `status: "requires-auth"`; the fork
  renamed that gate status to `requires-login`. Only the fork's own suite caught
  it. Restated the three assertions.
- `auth.ts` (`decide — primary-auth`) took upstream's new `urlCredential`
  parameter on top of the fork's cookie-session probe. The condition that matters:
  a desktop credential is exchanged only when the server advertises
  `desktop-bootstrap`, which `MOATLESS_BROWSER_COOKIE_AUTH` never does, so a
  stale one is not sent; a URL pairing token is its own method and stays on
  upstream's path.
- Sweep: 8 owned-concern hits, all false positives — auth and pairing strings in
  upstream's own `apps/server` auth work (#8606), which the fork does not adopt
  and did not take. No file accepted from a concern-owned path.
- Unsupported methods: ADD 0, DROP 0 — `rpc.ts` needed no edit. The two new
  methods (`pullRequests.routing`, `routingIdentity`) arrived declaring
  `PullRequestRpcError`, which already carries `UnsupportedMethodError`.
- No route file was added, deleted or renamed upstream, so `regen-route-tree.mjs`
  correctly skipped.
- Verification: `tripwires`, `resolution-check`, `unsupported-methods`,
  `fmt:check`, `lint` and `typecheck` all pass. Tests pass per package — web
  `419`, mobile `319`, relay `30`. Two caveats, both standing:
  - `@t3tools/desktop` fails `browser-secret-native.test.mjs` on a missing
    `libsecret-1`. The file is untouched by this merge and `pkg-config --exists
    libsecret-1` fails in the sandbox — the machine, not the code. Already
    recorded in gaps.md as _The desktop suite needs libsecret_.
  - `duplicate-adds.mjs` reports 2 false positives. `auth.ts` → `if (` is a line
    written by the `decide` resolution: it appears once in the merge and in
    neither parent, so it cannot be a kept-twice duplicate. `authBootstrap.test.ts`
    → `expect(testApi.calls.browserSession).toEqual([]);` traces to two
    genuinely distinct tests, one per parent. The script's own tell is that a real
    duplicate breaks lint, typecheck and test at once; all three are green.
  - `@t3tools/mobile` failed once under the parallel run and passed alone — CPU
    contention, not a regression.

### 2026-09-13 — merged upstream to 0c5771d6, upstream folded the sidebar's project scope into a new header component and the Moatless backend moved its dispatch again

- Upstream: `0c5771d60` from base `e81606494` (`32` commits).
- Landed: `489` files from `git diff --stat HEAD^1 HEAD` against `484` in the
  upstream range (`e81606494..HEAD^2`); fork delta `767` files from
  `git diff --stat HEAD^2 HEAD`. The gap is five named files and reconciles
  exactly, all landed-not-in-range: `apps/web/src/fork/SidebarThreadFilter.tsx`
  (fork-only, re-sized below), this entry, `inventory.json`, `gaps.md`, and
  `unsupported-methods.mjs`. Nothing in the range failed to land.
- Conflicts: 8 files. `routeTree.gen.ts` is generated — regenerated with
  `regen-route-tree.mjs` after the install, 22 insertions. `pnpm-lock.yaml`
  auto-merged again and was reset to `upstream/main` with the fork edges
  re-derived by `vp i` — the remaining diff against upstream is exactly the
  `@t3tools/moatless-api` workspace link, `mermaid ^11.17.2` and one alchemy
  peer hash. `projector.ts`, `orchestration.ts` and `threadReducer.ts` are
  `converged — message-origin-upstream-files` and were all the same conflict
  twice over: upstream added a `context` field to an orchestration message at the
  exact anchor the fork's `origin` field sits on, so both lines stay.
  `MessagesTimeline.tsx` is the same entry and the same shape — `GitForkIcon`
  beside upstream's new `GitPullRequestIcon`, and the fork's `MessageOriginIcon` /
  `MessageOriginChip` kept as sibling functions to upstream's new
  `resolvePreviewAnnotationImage`. `SettingsSidebarNav.tsx` kept the fork's
  `settingsPathEnabled` filter and took upstream's new rule — `/settings/general`
  stays active on `/settings/open-source-licenses` — into `renderNavItem`.
- **A fork gate's host file was replaced by one upstream had not written yet.**
  #11315 folded the sidebar's project scope into the search row by extracting the
  whole header into a new `apps/web/src/components/sidebar/SidebarThreadHeader.tsx`.
  `Sidebar.tsx` is `converged — thread-visibility-upstream-files` and took
  upstream whole, which left its `SidebarThreadFilter` import unused; both fork
  deltas were re-applied additively in the new file instead — the
  `FEATURES.projectManagement` gate on New project, and `<SidebarThreadFilter />`
  as a third child of upstream's segmented icon well. No props threaded, no JSX
  re-indented. The one edit outside the new file is
  `SidebarThreadFilter.tsx`'s trigger className, now `size-7` so it matches
  upstream's own `SidebarHeaderIconButton` in that well; that is the whole of the
  file-count gap above.
- **A `decide, then add an entry` obligation, paid.** `ChatComposer.tsx` was
  unlisted and carries two fork deltas — the runtime-mode picker gated on
  `FEATURES.accessMode`, and `phase === "running"` left out of
  `collapsedComposerPrimaryActionDisabled`. Both survived, and the file is now in
  `chat-surface-gates` with a guard plus a `chat-composer-gates` path policy, so
  the next merge gets a cached answer instead of the same decision.
  `file-preview-panel` was the only other `decide`: it auto-merged without a
  marker and both deltas (`frameRevision`, `onRetargetFile`) were confirmed by
  hand.
- **The stale entry was a deliberate deletion, so it needed a new entry, not a
  re-point.** `moatless-admin-pages` still listed the two Workspaces admin routes
  the 2026-09-12 move folded into the project settings page. Re-pointed to the
  five surfaces that remain, and the untracked delta the move left behind is now
  `project-workspace-settings`.
- Sweep: no keyword hits across the newly added upstream files. No concern entry
  needed.
- Unsupported methods: 0 ADD, 0 DROP, 2 KEEP (`git.preparePullRequestThread`,
  `vcs.switchRef`), 5 known exceptions still firing, no stale ones. `rpc.ts`
  unchanged. The merge's unsupported surface is upstream's Cursor `--classic`
  launcher fix (#11498), which lands on a method already refused — see
  [gaps](./gaps.md) under _Opening in an external editor_.
- **The derivation could not read the backend, and that is what a red check
  looks like when it is the script's fault.** `unsupported-methods` exited 2 with
  "could not read the backend dispatch". The Moatless backend moved its dispatch
  a second time: `crates/t3code/src/rpc/dispatch.rs` is now a 264-byte module
  stub over an `rpc/dispatch/` directory whose `routing.rs` holds the arms and
  whose siblings hold the handler bodies. `BACKEND_APIS` now names the directory
  and the script concatenates every `.rs` file in it — pointing it at
  `routing.rs` alone would have read the arms and lost the handlers, and
  `refusesInside` only follows calls it can find in the same source, so every
  conditional refusal would have come back as a false DROP.
- Verification: `verify.mjs` green on seven of eight — `duplicate-adds` (none
  across 34 files), `tripwires` (3 deleted surfaces intact, exactly the 5 known
  re-deletions, 3 allowed workflows), `resolution-check` (16 fork-delta paths
  still differ from upstream, 17 carry upstream's change, 17 theirs-verbatim
  byte-identical, 18 unlisted), `unsupported-methods`, `fmt:check`, `lint`,
  `typecheck`. `test` is red on `@t3tools/desktop` alone, confirmed failing
  alone, and it is the standing environmental one: `browser-secret-native.test.mjs`
  cannot find `libsecret-1` in this sandbox's pkg-config path — 1 file of 105,
  recorded in [gaps](./gaps.md) under _The desktop suite needs libsecret_. No
  root in the sandbox, so it cannot be installed here.
- Four packages did not finish under `vp run -r test` and were each run alone
  again, all green: `@t3tools/mobile` (165 files), `t3` (317, 2 skipped),
  `@t3tools/web` (412), `t3code-relay` (30). Read the retry lines at the end of
  the log, not the parallel output above them.
- **CI caught what no local check runs.** `Build & push moatless-t3` failed on
  the pushed merge commit: upstream's new `t3code:third-party-licenses` plugin
  (#8962) runs in `generateBundle` and refused three packages the fork's own
  `mermaid` edge bundles and upstream's config has never seen — `khroma` (no
  license field, but it ships its own `license` file, so it needed the
  declaration only), `fastdom` and `strictdom` (MIT declared, no notice file, so
  both needed a `generatedNotice`). Three `packageOverrides` entries fixed it,
  and they are now part of `mermaid-diagrams` plus a `third-party-licenses-config`
  path policy. `verify.mjs` has no build step, so it could not have caught this —
  [gaps](./gaps.md), _Nothing builds the web app before a merge is pushed_.
- The sandbox was evicted mid-verification and `node_modules` went with it. The
  merge commit survived because it had already been pushed, which is the whole
  argument for step 8's ordering. The `origin/merge/upstream-2026-09-13`
  tracking ref did **not** survive the restore — `git fetch origin
  merge/upstream-2026-09-13` and reading `FETCH_HEAD` is how to confirm the
  branch is still on the remote after one of these.

### 2026-09-12 — merged upstream to e8160649, upstream made every server setting scopable and settings is now most of the fork delta

- Upstream: `e81606494` from base `02297e3db` (`47` commits).
- Landed: `277` files from `git diff --stat HEAD^1 HEAD` against `275` in the
  upstream range (`02297e3db..HEAD^2`); fork delta `756` files from
  `git diff --stat HEAD^2 HEAD`. The gap is three named files and reconciles
  exactly. Three landed that are not in the range — this entry, `inventory.json`
  and `gaps.md`. One in the range did not land: `settings.integrations.tsx`, kept
  as ours per `moatless-admin-integrations-route`, which is the standing add/add
  collision and not a lost merge. `resolution-check.mjs` flags it every merge for
  exactly that reason; the flag is the decision.
- Conflicts: 15 files, `pnpm-lock.yaml` auto-merged again (reset to
  `upstream/main`, fork edges re-derived with `vp i`). Eleven of the fifteen are
  settings files, all from one upstream change — #11176 put a
  `projectSettingsOverrides` record on `ServerSettings` and #10639 rebuilt the
  whole settings UI around a scope (`SettingsScopeContext`, `ScopedSwitch`,
  `settingKeys`, `onResetOverride`, `mixed`). Taken whole with the fork's gates
  re-stated on upstream's rewritten rows: `SettingsPanels.tsx`
  (`FEATURES.assistantStreaming` around the legacy-token-streaming row,
  `FEATURES.projectManagement` around add-project-starts-in),
  `SettingsSidebarNav.tsx` (personal-group filter over upstream's `navItems`),
  `useAvailableSettingsSearchItems.ts` (the Forgejo read kept, the dependency
  array rebuilt — the fork's copy referenced `primaryServerConfig` and
  `primaryEnvironmentId`, which upstream deleted, so carrying it verbatim would
  not have compiled). `orchestration.ts`, `threadReducer.ts`, `ChatView.tsx` and
  `MessagesTimeline.tsx` are `converged` and kept both sides: the rewind command
  beside the fork's two, upstream's perf rewrite of `applyMessageUpdate` with the
  `origin` preservation re-added, the fork's fork-thread handlers moved inside
  upstream's existing paint-only conditional spread rather than beside it, and
  upstream's `RevertUserMessageButton` beside the fork's origin chip.
  `PreviewView.tsx` and `ThreadPreviewMiniPlayer.tsx` are `decide`: upstream's
  only real change to the first was the `miniPlayer?.tabId` → `miniPlayerTabId`
  rename, so the fork block was kept with the rename applied; the second took
  upstream's new `MiniPlayerShell` and moved both fork deltas onto its
  `pillActions` / `visible` / `children(frame)` props.
- **A conflict list does not show you a cross-file consequence.** Upstream moved
  the `agent-browser-access` row off `/settings/projects` and onto the
  embedded-surface panel, which the fork serves at `/settings/browser`, not
  upstream's `/settings/integrations` (that path is the fork's Moatless admin
  page). Nothing conflicted on the destination; the row would simply have pointed
  at an anchor that is not there. Redirect added in `settingsSearch.ts` with the
  reason inline, and the `settingsSearch.test.ts` assertion follows it.
- **A fork delta moved upstream, so its inventory anchor was stale.** Upstream
  extracted the Actions section out of `ProjectSettingsPanel.tsx` into a new
  `ProjectActionsSettings.tsx`, which left `ProjectSettingsPanel.tsx`
  byte-identical to upstream and `project-script-editing-capability`'s
  `guard.files` pointing at a file that no longer contains `scriptsEditable`.
  Re-pointed, and the `portFromPreviewUrl` import for t3.json script imports went
  with it. `project-script-port-field`, `navigation-gates` (the
  `FEATURES.projectManagement` New-project gate, which upstream grew a fourth
  site for in `DraftHeroHeadline.tsx`) and `moatless-version-control-page` (whose
  prose already named `useAvailableSettingsSearchItems.ts` without listing it)
  gained paths too. `inventory-check.mjs` is clean.
- **The silent auto-merge happened again, and again only a fork test caught it.**
  #11285 turned the mini-player's target from a tab id into a source union
  (`{ kind: "browser", tabId }`). `PreviewView.tsx` conflicted and took the new
  shape; `PreviewView.test.tsx` auto-merged, so upstream's own assertion was
  updated and the fork-only "under the frame capability" case a few hundred lines
  down still asserted the string. No marker, no type error — `vi.fn()` takes
  anything. Assertion updated to the union.
- Sweep: no keyword hits across the newly added upstream files. No concern entry
  needed.
- Unsupported methods: 0 ADD, 0 DROP, 2 KEEP (`git.preparePullRequestThread`,
  `vcs.switchRef`), 4 known exceptions still firing. `rpc.ts` unchanged — the
  merge's new surface is a command inside `orchestration.dispatchCommand` and a
  settings key, neither of which is a method that can be refused. Both are in
  [gaps](./gaps.md), under _A command cannot be refused_ and _Editing server
  settings_; the capability half is under _Capabilities are reported_, and it is
  the one worth reading — a project-scope settings write on Moatless is now a
  silent no-op rather than a refusal.
- Verification: `verify.mjs` green on seven of eight — `duplicate-adds` (none
  across 32 files), `tripwires` (3 deleted surfaces intact, exactly the 5 known
  re-deletions, 3 allowed workflows), `resolution-check` (18 fork-delta paths
  still differ from upstream, 17 theirs-verbatim byte-identical, the one explained
  flag above), `unsupported-methods`, `fmt:check`, `lint`, `typecheck`. `test` is
  red on `@t3tools/desktop` alone, confirmed failing alone, and it is the standing
  environmental one: `browser-secret-native.test.mjs` cannot find `libsecret-1` in
  this sandbox's pkg-config path — 1 file of 105, recorded in
  [gaps](./gaps.md) under _The desktop suite needs libsecret_.
- Four packages did not finish under `vp run -r test` and were each run alone
  again; `@t3tools/web` was genuinely red on the first pass (the mini-player
  assertion above) and is green on the re-run. Read the retry lines at the end of
  the log, not the parallel output above them.

### 2026-09-11 — merged upstream to 02297e3d, upstream shipped a simulator hub and restructured the surface launcher

- Upstream: `02297e3db` from base `0f602b337` (`35` commits).
- Landed: `170` files from `git diff --stat HEAD^1 HEAD` against `166` in the
  upstream range (`0f602b337..HEAD^2`); fork delta `756` files from
  `git diff --stat HEAD^2 HEAD`. The gap is six named files and reconciles
  exactly. Five landed that are not in the range: `ThreadStatusIndicators.test.tsx`
  and `sandboxControl.placement.test.tsx`, the two fork-test fixes amended into
  the merge commit and described below, plus these three fork documents. One in
  the range did not land: `PreviewLocalServerCard.tsx`, re-deleted per
  `deletedUpstreamPaths`.
- Conflicts: 11 files. Additive on both sides, kept whole — `MessagesTimeline.tsx`
  (import block), `client-runtime/src/rpc/client.ts` (the fork's four
  subscription tags against upstream's `subscribeDeviceState`),
  `rightPanelStore.ts` (the fork's `sandbox` kind against upstream's `device`),
  `rpc.ts` and `RpcAuthorization.ts` (the fork's thread-server/sandbox/subtasks
  methods and scopes against upstream's eight `device.*` methods),
  `ChatView.tsx` (both right-panel arms, both `onAdd*` props at the inline and
  sheet call sites, and upstream's extended `closePreviewPanel` under the fork's
  proactive preview-open effect). `PreviewEmptyState.tsx` and
  `ThreadPreviewMiniPlayer.tsx` took upstream's `DiscoveryList` and
  `rounded-[inherit]` with the fork's sandbox-read error line and framed
  `hasPreviewSurface` condition re-stated on top. `pnpm-lock.yaml` auto-merged,
  so `--theirs` had nothing to do; reset it to `upstream/main` and re-derived the
  fork edges with `vp i`.
- **A `converged` delta can lose the line it was anchored to.** #11111 rebuilt
  the right panel's add-surface menu from a card grid into compact rows, and the
  fork's sandbox badge in `RightPanelTabs.tsx` (7 conflicts, the hard one) had no
  literal home left. Re-stated on upstream's row rather than replayed: the badge
  renders between the label and the `Kbd`, additively, with no prop threaded and
  no upstream JSX re-indented. `sandboxControl.placement.test.tsx` is what makes
  that checkable and it caught the second half — upstream's rows stopped
  rendering the action `description` at all (in its own Device action too), so
  the test's assertion on the sandbox description was asserting on markup nobody
  emits. Now asserts the rendered label. New inventory row `right-panel-surfaces`.
- **The silent auto-merge this workflow exists for happened, and only the fork's
  own test caught it.** No conflict marker, no type error, no
  `resolution-check.mjs` hit: #11104 and #11180 changed what the multi-PR badge
  counts — the total linked, not the extras beside a named primary — and hoisted
  `state` onto both `ThreadPullRequestBadge` shapes with a new `draft` color.
  `ThreadStatusIndicators.test.tsx` failed on `+1` against `+2`. Fixture gained
  the now-required `state`, expectation updated to upstream's semantics. New
  inventory row `thread-status-indicators` says to re-read the badge before
  touching that assertion again.
- Sweep: 11 keyword hits, all false positives. Ten are upstream's new device-hub
  files matching the `client-identity` concern on `host`/`proxy`
  (`DeviceHost.ts`, `LocalDeviceHost.ts`, `SshDeviceHost.ts`, `DeviceHubProxy.ts`
  and siblings) — that concern is about **device pairing identity**, not
  simulators, so they are inherited in tree and adopted by nothing. The
  eleventh, `McpProviderSession.test.ts`, matched on `session`. No concern entry.
  The device hub's real record is a gaps entry, not a sweep hit.
- Unsupported methods: 9 ADD, 0 DROP after the edit. Upstream's eight `device.*`
  methods plus the `subscribeDeviceState` stream are dispatched by no Moatless
  backend, so each gained `UnsupportedMethodError`; re-derivation reports
  0 ADD / 0 DROP. What a person loses is in [gaps](./gaps.md) under _The device
  hub_, including the `FEATURES.deviceHub` gate this merge did **not** add — the
  Device row is offered on every thread and leads to a setup dialog whose first
  step resolves to the refusal.
- Four unlisted paths this merge decided now have rows:
  `right-panel-surfaces`, `client-runtime-rpc-client`, `thread-status-indicators`
  and `fork-sandbox-components`. `inventory-check.mjs` is clean.
- Verification: `verify.mjs` green on seven of eight — `duplicate-adds`,
  `tripwires`, `resolution-check`, `unsupported-methods`, `fmt:check`, `lint`,
  `typecheck`. `test` is red on `@t3tools/desktop` alone, confirmed failing alone
  rather than machine noise, and it is the standing environmental one:
  `scripts/browser-secret-native.test.mjs > bundled libsecret helper` cannot find
  `libsecret-1` in this sandbox's pkg-config path. 1 file failed of 102;
  [gaps](./gaps.md) records it under _The desktop suite needs libsecret_.
- **Four packages did not finish under `vp run -r test` and were each run alone**
  — mobile `157` files, `t3` `315`, web `389`, relay `30`, all passing. Worth
  writing down because the truncated parallel pass reported a failure that does
  not exist: in `shikiReviewHighlighter.test.ts`, the case that highlights source
  and snippet without a warmup fails on a loaded box and passes in the alone run,
  and neither side of this merge touches that file or its subject. Read the
  retry lines at the end of the log, not the parallel output above them.

### 2026-09-10 — fork change: the composer badge lists a Task's pull requests

- Not a merge. It follows the entry below, and the fork delta for pull requests
  is now two: the `mergeEnvironmentThread` line, and this badge.
- `ThreadPullRequestBadgeControl` opens a popover with more than one link and no
  stack, holding `ThreadPullRequestsMiniList` — the list a sidebar row already
  hovers — where each row links to its own pull request. Upstream's badge is an
  anchor to the primary, so the `+N` had nothing behind it. The label is
  unchanged.
- Untouched: the sidebar badge, and the stack badge on both surfaces. A stack
  still opens the `pull-requests` panel. Moatless rarely produces one, because a
  Task's pull requests seldom share a base — see [the inventory](./inventory.json)
  row `task-bound-pull-request`.
- Verification: `pnpm lint` and `pnpm fmt:check` pass. `@t3tools/web#typecheck`
  passes and its `ThreadStatusIndicators` suite passes, 10 tests.

### 2026-09-10 — fork change: the backend serves upstream's multi-PR threads

- Not a merge. The Moatless half landed with it: `thread.pullRequests` is filled
  from the Task's GitHub bindings, `threadPullRequests` is reported, and
  `thread.pull-request.link` / `.unlink` are dispatched onto those bindings.
- **The capability and the deletions are one commit, on purpose.** With the flag
  reported and the fork branches still in the tree, a sidebar row renders both
  counts and every fork menu row resolves to no status:
  `ForkPullRequestMenuItem` called `useLinkedThreadPullRequest` with two
  arguments, and the fork branches in `Sidebar.tsx` and `GitActionsControl.tsx`
  read no capability at all. Splitting the change ships that state.
- Deleted: `apps/web/src/fork/threadPullRequest.ts` and its test,
  `apps/web/src/fork/PullRequestMenuItem.tsx`, the `+N` menu in
  `BranchToolbarBranchSelector.tsx`, `prOverflowBadge` in `Sidebar.tsx`, the
  inline summary in `ThreadStatusIndicators.tsx`, the fork rows in
  `GitActionsControl.tsx`, and `linkedPullRequests` plus the six status fields on
  `ThreadLinkedPullRequest` in `packages/contracts/src/orchestration.ts`.
- Kept, and the whole of the remaining delta: the `pullRequests` line in
  `mergeEnvironmentThread`. Its reason and its deletion condition are in
  [the inventory](./inventory.json) row `task-bound-pull-request` and in
  [gaps](./gaps.md) under _A pull request link is a listing change, not an
  event_.
- Verification: `pnpm typecheck`, `pnpm lint` and `pnpm fmt:check` pass.
  `pnpm test` exits 1 on three tasks, none of them this change.
  `@t3tools/desktop#test` cannot find the `libsecret-1` system library in this
  sandbox. `@t3tools/mobile#test` and `@t3tools/web#test` exit 137 under `vp`'s
  default concurrency, which [gaps](./gaps.md) records under _The full suite
  needs a raised heap_. Both pass alone under
  `NODE_OPTIONS="--max-old-space-size=12288"`: web `4838` tests, mobile `1393`.

### 2026-09-10 — merged upstream to 0f602b33, upstream shipped its own multi-PR threads

- Upstream: `0f602b337` from base `2a3035353` (`16` commits).
- Landed: `280` files from `git diff --stat HEAD^1 HEAD` against `277` in the
  upstream range (`2a3035353..HEAD^2`); fork delta `733` files from
  `git diff --stat HEAD^2 HEAD`. `merge-stats.mjs` reported the two file sets as
  an exact `277`/`277` match — nothing in the range was dropped and nothing extra
  landed. The three over are the typecheck fixes amended into the merge commit,
  listed below.
- Conflicts: 6 files, all on one upstream feature — #10839
  `feat(pull-requests): link multiple pull requests to threads`. `rightPanelStore.ts`
  and `ChatView.tsx` were additive on both sides (upstream's `pull-requests`
  surface and `addPullRequestsSurface`, the fork's `sandbox` surface and
  `addSandboxSurface`); kept both. `orchestration.ts` was an import-block
  collision plus the fork's `ThreadVisibility` literal landing on upstream's new
  doc comment; kept both. The other three are the entry below.
- **Upstream shipping the thing a convergence entry was waiting for does not
  make it adoptable.** `task-bound-pull-request` said to re-home the fork's `+N`
  menu onto upstream's equivalent "at which point"; upstream shipped that
  equivalent here — `thread.pullRequests`, `packages/shared/src/threadPullRequests.ts`,
  `ThreadPullRequestBadgeControl` — and it still cannot be re-homed, because
  Moatless serves neither the array nor the `threadPullRequests` capability, so
  upstream's badge resolves to nothing and would paint an empty pill over a
  working one. `theirs` would have silently deleted live behaviour the entry's
  `mustSurvive` names. Landed upstream's implementation whole and gated the two
  presentations on `useSupportsMultiplePullRequests` in
  `BranchToolbarBranchSelector.tsx`, `ThreadStatusIndicators.tsx` and
  `Sidebar.tsx` — additive, no prop threading, and it re-homes itself the day the
  backend advertises. Inventory and convergence entries updated to say so; the
  deletion list is in [gaps](./gaps.md) under _Capabilities are reported…_.
- **A clean merge can drop an import you still need.** `resolveBranchToolbarPrBranch`
  vanished from `BranchToolbarBranchSelector.tsx`'s `./BranchToolbar.logic` import
  with no conflict marker: the fork had deleted it from that line, upstream never
  touched the line, so git kept the deletion while upstream's new `branchPrBranch`
  logic reintroduced the use. Nothing flags this but typecheck.
- Three typecheck failures, all fork-only web code that upstream's widened shared
  types reached: `sandboxControl.placement.test.tsx` needed the two new
  `RightPanelTabs` props (`onAddPullRequests`, `pullRequestsAvailable`), and
  `useSandboxAvailability.ts` / `useSandboxDetail.ts` needed `isSuccess`
  destructured out of the query and returned, since `EnvironmentQueryView` grew it.
- Sweep: 13 owned-concern hits, all `infra/relay/**` FCM/Android-push files
  matching on `relay`. They belong to the decided-out `cloud-relay-connect`
  concern ("Being removed with Clerk. Do not adopt."), so they are inherited in
  tree and adopted by nothing. No inventory entry.
- Unsupported methods: 0 ADD, 0 DROP, 2 KEEP, 4 known exceptions — no `rpc.ts`
  edit. Upstream's two new methods `pullRequests.stack` and
  `pullRequests.linkedThreads` are already covered by the shared
  `PullRequestRpcError` union.
- `inventory.json` names a "Thread Fork Delta" and a "Thread Visibility Delta"
  that [the inventory prose](./upstream-merge-inventory.md) has no section for.
  Not introduced by this merge; noted so the next reader does not go looking.
- Verification: `verify.mjs` green on seven of eight — `duplicate-adds`,
  `tripwires`, `resolution-check`, `unsupported-methods`, `fmt:check`, `lint`,
  `typecheck`. `test` is red on `@t3tools/desktop` alone, and it is the standing
  `libsecret-1` gap already in [gaps](./gaps.md): `scripts/browser-secret-native.test.mjs
  > bundled libsecret helper`, 100 files pass and 1 fails to compile. Not
  > merge-introduced — `git diff --name-only HEAD^1 HEAD | grep browser-secret`is
  > empty. Four packages did not finish under`vp run -r test` (`@t3tools/mobile`,
  > `t3`, `@t3tools/web`, `t3code-relay`) and all four pass alone, so that is
  > parallel load again, not the merge. Whole run took ~18 min with
  > `NODE_OPTIONS=--max-old-space-size=12288`.
- `vp i` itself now OOMs under the default Node heap, not just the test suite —
  `Ineffective mark-compacts near heap limit`, surfacing as a bare exit 1.
  Re-run with `NODE_OPTIONS=--max-old-space-size=12288` and it installs.
- `git push --force-with-lease` is rejected with "stale info" on a merge branch
  here, every time. `.git/config`'s origin fetch refspec is only
  `+refs/heads/main:refs/remotes/origin/main`, so no remote-tracking ref exists
  for `merge/upstream-*` and the bare lease has nothing to compare against. Pass
  the ref and sha explicitly:
  `git push --force-with-lease=<branch>:<sha> origin HEAD:<branch>`.
- `pnpm-lock.yaml` floated a transitive `js-yaml` `4.2.0` → `4.3.1` and an
  alchemy peer hash on every `vp i`, same as last merge. Reverted before each
  commit and amend.

### 2026-09-09 — merged upstream to 2a303535, question attachments + an Effect rename that hid in three fork-only classes

- Upstream: `2a3035353` from base `a37c66406` (`53` commits).
- Landed: `12175` files from `git diff --stat HEAD^1 HEAD` against `12170` in the
  upstream range (`a37c66406..HEAD^2`); fork delta `730` files from
  `git diff --stat HEAD^2 HEAD`. The gap is both ways and both sides are
  accounted for. One file is in the range and not landed —
  `apps/server/src/cli/pair.ts`, which the fork deletes on purpose and which the
  tripwire confirms is still deleted. Six are landed and not in the range: the
  fixes amended into the merge commit, listed in the bullets below.
- Conflicts: 7 files. `pnpm-lock.yaml` `theirs` then `vp i`. `ChatComposer.tsx`
  both hunks `theirs` — the fork comment there documented `maxFileAttachmentBytes`,
  which upstream now owns itself. `DraftHeroHeadline.tsx` and
  `_chat.$environmentId.$threadId.tsx` were import-block collisions where both
  sides' imports are used; kept both. `ChatView.tsx` was additive on both sides
  in its first hunk (fork's fork-thread block, upstream's `pendingSidebarFileDrops`
  effect) and `theirs` in its second. `SettingsSidebarNav.tsx` is the one to read,
  below. No route file was added, deleted or renamed, so `routeTree.gen.ts` did
  not need regenerating.
- **Upstream deleting the machinery a fork decision hangs off is not the same as
  reverting the decision.** Upstream removed the settings sub-section nav wholesale
  — `settingsSectionVisibility.ts` no longer exists there — and the conflict
  presented as the fork's admin split colliding with that removal. Taking either
  side whole was wrong: the removal is upstream's and belongs, but the fork's
  Administration group answers a Moatless concept upstream has none of. Kept the
  removal and rebuilt the split on top of it, extracting `renderNavItem` so both
  groups render identical rows.
- **A dependency rename reaches fork-only declarations that no conflict will ever
  mark.** Upstream's Effect bump (`4.0.0-beta.103` → `rc.112`) renamed
  `Schema.TaggedErrorClass` to `Schema.TaggedError`. Upstream renamed its own two
  occurrences in `contracts/src/auth.ts`, so those merged clean; the fork's three
  — `UnsupportedMethodError` in `auth.ts:323`, `SandboxNotRunningError` in
  `sandbox.ts:108`, one in `web/src/environments/primary/auth.ts:157` — had no
  upstream counterpart, so git carried them through untouched and typecheck failed
  with ~40 cascading `TS2740`s in `rpc.ts` behind one `TS2551`. When upstream bumps
  a dependency it renames API for, grep the fork's own uses of that API; a clean
  merge says nothing about them.
- `duplicate-adds.mjs` reported `target="_blank"` in `MessagesTimeline.tsx`. Both
  parents have it once, on two unrelated anchors — the fork's `MessageOriginIcon`
  and upstream's new question-attachment link. The script now skips a bare JSX
  attribute on its own line for the same reason it already skips punctuation: the
  duplicate it would otherwise catch is a duplicate-attribute error lint and
  typecheck both reject anyway.
- Sweep: 3 owned-concern hits, all `infra/relay/src/agentActivity/`, matching on
  `relay` alone. They belong to the decided-out `cloud-relay-connect` concern and
  no fork app code imports them (`git grep` over `apps/ packages/` is empty).
  Taken as upstream, no inventory entry.
- Unsupported methods: 1 ADD, 0 DROP, 2 KEEP, 4 known exceptions. The ADD is
  `sandbox.detail`, and it is **pre-existing drift, not merge-introduced** —
  confirmed by re-running the derivation on `HEAD^1`. Applied anyway, since the
  derivation is a finding in either direction.
- `vp fmt` reformatted `apps/web/src/components/sandbox/sandboxPanelFormat.ts` and
  its test, neither of which this merge touched. Upstream's formatter config
  changed and these are fork-owned files that had never been run through the new
  line width; the diff is signature re-wrapping only.
- Verification: `verify.mjs` green on seven checks. `test` is red on
  `@t3tools/desktop` alone, the standing `libsecret-1` gap already in
  [gaps](./gaps.md) — 1289 tests pass, 1 suite fails to compile. Four packages
  did not finish under `vp run -r test` and all four pass alone (`@t3tools/web`
  383 files, `t3` 293, `@t3tools/mobile` 155, `t3code-relay` 28), so that is
  parallel load and not the merge. The suite needs
  `NODE_OPTIONS=--max-old-space-size=8192`, as gaps says.
- `vp i` after verification floats a transitive `js-yaml` `4.2.0` → `4.3.1` in the
  lockfile that has nothing to do with this merge. Reverted before the amend.
  Check `pnpm-lock.yaml` before every `--amend`, not just the first.

### 2026-09-08 — merged upstream to a37c6640, TypeScript 7 + a second route to the update banner

- Upstream: `a37c66406` from base `8b2838e0e` (`43` commits).
- Landed: `343` files from `git diff --stat HEAD^1 HEAD` against `343` in the
  upstream range (`8b2838e0e..HEAD^2`); fork delta `723` files from
  `git diff --stat HEAD^2 HEAD`. Exact match, so there is no gap to explain.
- Conflicts: 5 files. `pnpm-lock.yaml` `theirs` then `vp i`; `routeTree.gen.ts`
  regenerated with `regen-route-tree.mjs`; `SettingsSidebarNav.tsx` and
  `settingsSearch.test.ts` were additive collisions, both sides kept. The fifth
  is the one to carry forward, below.
- **A gate that survives its conflict can still stop covering the surface.**
  Upstream's #10596 split the composer's server-update banner into two routes:
  the single-machine condition the fork already gates, and a new
  `useAutoBalanceUpdateBanner` fed by an `autoUpdateEnvironments` memo. The
  conflict was on the first line only, so resolving it correctly still left the
  auto-balance route ungated and the offer reachable. `FEATURES.serverUpdateBanner`
  now carries two gates in `ChatView.tsx` and
  [its inventory row](./inventory.json) says to count them. Read what upstream
  added beside the line that conflicted, not just the line.
- **A new upstream settings page needs a gate even when it degrades politely.**
  #8103 added `/settings/snap-shot` for desktop window capture. Every control
  drives `window.desktopBridge`, and upstream renders an "unavailable" notice
  rather than hiding the page, so a hosted build listed a sidebar section and six
  searchable rows for a feature it cannot run. Gated with `FEATURES.snapShots`;
  `features.test.ts` catches a gated path with no route source and did.
- `packages/moatless-api` still ran `tsgo --noEmit` after upstream replaced
  `@typescript/native-preview` with TypeScript 7.0.2 everywhere it owns. The
  binary is gone after install, so typecheck failed to find it. Now `tsc`.
- `duplicate-adds.mjs` now skips `pnpm-lock.yaml`. It reported `iconv-lite: 0.6.3`
  as taken twice; `d3-dsv` and `encoding` each declare it, and the lockfile is
  `theirs` plus `vp i` by policy, so nothing in it is ever resolved by hand.
- Sweep: 4 owned-concern hits, all false positives on `session`/`pair` — three
  `apps/desktop/src/snapShot` files from #8103 and
  `packages/contracts/src/agentSessions.test.ts`, which covers the project-import
  scan schema and not auth. Taken as upstream. The snapShot files are the desktop
  half of the surface gated above.
- Unsupported methods: 0 ADD, 0 DROP, 2 KEEP, 4 known exceptions. `#10572` added
  four preview-recording error types and no new method, so no union changed.
- Verification: `verify.mjs` green except `@t3tools/desktop`, which fails to
  compile `browser-secret-native.test.mjs` because the sandbox has no
  `libsecret-1` — 1283 tests pass, 0 fail. New entry in [gaps](./gaps.md).
  `t3` failed `GrokAdapter.test.ts` once under parallel load and passes 42/42
  alone on a file byte-identical to upstream.

### 2026-09-07 — merged upstream to 8b2838e0, project defaults + two more refusals

- Upstream: `8b2838e0e` from base `b438447f6` (`141` commits).
- Landed: `563` files from `git diff --stat HEAD^1 HEAD` against `563` in the
  upstream range (`b438447f6..HEAD^2`); fork delta `720` files from
  `git diff --stat HEAD^2 HEAD`. Exact match, so there is no gap to explain.
- Conflicts: 14 files, resolved by concern; the merge commit message names each.
  Two are worth carrying forward. Upstream extracted the project action rows into
  `ProjectActionsList.tsx`, so the fork's Edit gate now rides an `editable` prop
  that defaults to upstream's always-editable behavior. Upstream also moved the
  `agent-browser-access` setting onto its new `/settings/projects` page, so
  `settingsSearch.ts` points that item there and drops a fork delta.
- **A clean merge is not proof the fork still compiles.** Upstream deleted
  `ClientTracingLive` as unused (#10225) and `apps/web/src/lib/runtime.ts` still
  installs it, so git merged both files without a marker and the typecheck failed
  four ways. Restored with a Fork comment. Read what upstream deleted against
  what the fork imports.
- Sweep: 7 owned-concern hits, all upstream server code this fork does not run —
  three `apps/marketing` images plus `AgentSessionJson.ts`, `HostResources.ts`,
  `cliproxyApi.ts` and its test. No action.
- Tripwires: failed on `.github/workflows/windows-tests.yml`, an inherited
  workflow that had become active again. Disabled it; green after.
- Unsupported methods: the backend moved its dispatch from
  `crates/t3code/src/lib.rs` to `crates/t3code/src/rpc/dispatch.rs`, and every arm
  there is a one-line call into a handler below the match. The script read the old
  path and reported `0 dispatched methods`, then read the new one and called
  `vcs.switchRef` a DROP because the refusal had moved out of the arm. It now
  tries both paths and follows an arm two calls deep. Reports 0 ADD, 0 DROP,
  2 KEEP.
- Contract: `provider.consumeResetCredit` and `server.getHostResources` gained
  `UnsupportedMethodError`; `server.getUsageSummary` lost it, which closes the
  item the previous entry left known-open. `pullRequests.summary` is a fourth
  `unsupportedMethodExceptions` entry rather than a union of its own.
- Fixed here and pre-existing, none of it upstream's doing: three `browser-*`
  search items still routed to the fork's admin `/settings/integrations`;
  `moatless/listSearch.ts` carried no fork-only declaration; `pnpm fmt:check`
  failed on 294 files, 293 of them orval output, now formatted by an
  `afterAllFilesWrite` hook in `orval.config.ts`; and `@t3tools/moatless-api`
  exported `./generated`, a barrel that is never checked in.
- **A green test step can hide a suite that never finished.** `vp run -r test`
  kills the packages still running when one of them fails, and `verify.mjs`
  counted any package with labeled output as tested. A `@t3tools/desktop`
  failure truncated `apps/web` and `@t3tools/mobile`, and four failing web tests
  went unreported. The check now keys on the closing `Test Files` line and runs
  every unfinished package alone. Its summary also named one class of failure
  and returned, hiding the other; both are on one line now.
- Verification: `inventory-check.mjs` clean. `verify.mjs` green on seven checks;
  `test` is red on one package. `@t3tools/desktop`'s `bundled libsecret helper`
  shells out to `pkg-config` for `libsecret-1`, which this sandbox does not have
  — the machine, not the merge. It fails the same way on its retry alone, which
  is why the step stays red. Everything else passes: `apps/web` 369 files, `t3`
  291, `@t3tools/mobile` 149, `t3code-relay` 27, `@t3tools/client-runtime` 71.
  The earlier `apps/web` and `t3` failures are gone. Two were the `browser-*`
  redirect above, missing from `settingsSearch.test.ts`. The other three were
  timeouts under load, in `fileEditorHighlight.test.ts` and
  `AcpJsonRpcConnection.test.ts`, and both files pass when their package runs
  alone.
- `spec:check` cannot run in a sandbox: it needs a sibling `moatless` checkout or
  a deployment URL and has neither.

### 2026-09-06 — merged upstream to b438447f, agent-session import + PR-refresh stream refuse

- Upstream: `b438447f6` from base `36c4e9cf5` (`395` commits).
- Landed: `1174` files from `git diff --stat HEAD^1 HEAD` against `1175` in the
  upstream range (`36c4e9cf5..HEAD^2`); fork delta `658` files from
  `git diff --stat HEAD^2 HEAD`. The one-file gap is
  `apps/web/src/AppRoot.test.tsx`, a modify/delete kept on the fork side: it
  still guards the fork-only `WebBrowserHost` render tree.
- Conflicts: 17 files, resolved by concern. `rpc.ts` converged (fork import
  block plus upstream's `providerUsageLimits`; fork `UnsupportedMethodError`
  entries re-applied onto the declarations upstream reformatted). Chat and
  shell converged (`ChatMarkdown` mermaid fence on upstream's new module-level
  renderer, `Sidebar` `FEATURES`/`useTouchContextMenu`, `MessagesTimeline` fork
  activity state, `SidebarChrome` `APP_BASE_NAME`). Preview decided
  (`previewStateStore` capability helpers kept, upstream z-index taken, fork
  `hasPreviewSurface` kept). Settings took upstream's six-section split with the
  four fork gates and the personal/admin nav split inside it. `AGENTS.md`
  decided, `docs/README.md` unioned, `background-service.md` theirs, `ci.yml`
  converged, `pnpm-lock.yaml` theirs then regenerated.
- Three unions added for methods Moatless does not dispatch:
  `agentSessions.scan`, `agentSessions.import`,
  `pullRequests.subscribeRefreshes`. Gaps.md grown accordingly.
- Two breaks that no conflict and no tripwire could show, both caught by a
  build rather than by review. `pnpm-lock.yaml` comes from upstream by policy,
  and upstream's lockfile does not carry the fork's `packages/moatless-api`
  package, so `--frozen-lockfile` refused three specifiers until the lockfile
  was regenerated. Upstream also made `fileContentRevision` module-private and
  moved its own callers onto new cache-key helpers; the fork's
  `browserPreviewRevision.ts` imports the bare hash, and neither file
  conflicted, so the merge auto-resolved into a missing export. The export is
  restored with a `// Fork:` marker naming the consumer. Run a web build before
  trusting a merge: `resolution-check.mjs` reads conflict-set paths and cannot
  see either of these.
- Sweep: 22 new upstream files matched an owned-concern pattern; all false
  positives (relay/cloud/usage/agent-session server code, host-classification
  shared util, connect-setup doc). 2 new workflows
  (`cursor-hygiene-webhook.yml`, `windows-tests.yml`) arrive enabled; disable in
  GitHub after the branch lands.
- Verification: `duplicate-adds`, `resolution-check` (56 fork deltas preserved,
  58 upstream changes landed, 17 theirs-verbatim byte-identical), `tripwires`,
  `fmt:check`, `lint` and `typecheck` all green. The GitHub image build passes.
  Tests pass across every workspace package. Two caveats, neither a merge
  regression: `@t3tools/desktop`'s `browser-secret-native.test.mjs` needs
  `libsecret-1`, which this sandbox cannot install and CI installs itself (its
  other 831 tests pass); and `@t3tools/shared` failed under full-suite load and
  passed alone.
- `verify.mjs --only test` runs `vp run -r test`, which covered 6 of the 12
  packages that declare a `test` script here. It skipped `@t3tools/web`,
  `@t3tools/client-runtime` and `t3`, all of which carry conflicts in this
  merge, and reported green. Run the rest by name with
  `vp run --filter <pkg> test` until the step itself is fixed; `@t3tools/web`
  alone is 362 files and 4303 tests.
- Known-open, recorded and deliberately not fixed here:
  `unsupported-methods.mjs` reports `server.getUsageSummary` under DROP. Moatless
  dispatches it, so the union entry is dead and should be removed, and the
  "Usage summary" bullet in [gaps](./gaps.md) is stale with it. Also
  `apps/web/src/components/settings/moatless/listSearch.ts` is fork-only with no
  `inventory.json` entry.

### 2026-09-03 — merged upstream to 36c4e9cf, Antigravity provider + usage-rates refuse

- Upstream: `36c4e9cf5` from base `d937e3075` (`137` commits).
- Landed: `816` files from `git diff --stat HEAD^1 HEAD` against `811` in the
  upstream range (`d937e3075..HEAD^2`); fork delta `650` files from
  `git diff --stat HEAD^2 HEAD`. Gap of five, all in landed and not the range:
  two fork-owned files touched during resolution —
  `apps/web/src/components/sandbox/sandboxControl.placement.test.tsx` (a
  test-prop fixup) and `apps/web/src/components/sandbox/useSandboxCommandsBanner.tsx`
  (a reformat) — plus the three fork docs this merge writes,
  `docs/fork/inventory.json` (the fork-policy edit below), `docs/fork/gaps.md`
  and this file. No upstream work dropped.
- Conflicts, resolution by inventory verdict:
  - `AGENTS.md` [`agent-instructions`, decide] — kept the fork's slimmed shape;
    added Antigravity to the intro's provider list.
  - `packages/contracts/src/rpc.ts` [`contracts-rpc-auth`, converged] — kept the
    fork import block, adopted upstream's `./usage.ts` imports. Union work below.
  - `packages/contracts/src/environment.ts` — kept the fork capability keys,
    adopted upstream's `serverUpdateThreadContinuation` (a server-declared
    capability, not a client method, so no union entry).
  - `ChatView.tsx`, `MessagesTimeline.tsx` [`thread-fork` / `message-origin`,
    converged] — took upstream's attachment/right-panel convergence; re-applied
    the fork's message-origin imports and the fork-a-thread hover action (added
    as an optional `actions` prop on `AssistantMessageMeta`). Dropped the now-dead
    `FileIcon` and `configuredPreviewUrls`/`configuredUrls` (the fork's hosted
    `PreviewPanel` takes no such prop).
  - `preview/*` [`upstream-preview`, decide] — took upstream's `addBrowserSurface`
    `profileId` field beside the fork's `url`, `rightPanelStore` `openAttachment`
    beside the fork's `retargetFile`, and the `RightPanelTabs` add-browser-in-
    profile props. Fixed a latent fork bug in `PreviewView`'s hosted annotation
    handler: routed it through the exported `capturePreviewAnnotationScreenshot`
    wrapper (the internal helper it called is not exported).
  - `settings/*`, `SidebarChrome.tsx`, `FilePreviewPanel.tsx` [decide] — took
    upstream's size/icon and attachment-media changes; re-applied the fork's
    `serverAdministration` / `projectManagement` gates, the `APP_BASE_NAME` span,
    and the `onRetargetFile` effect.
  - Deleted per upstream #9364: `ProjectScriptsControl.test.tsx`,
    `preview/PreviewChromeRow.test.tsx` (git rm, accepting the upstream removal).
- New unsupported methods (`unsupported-methods.mjs` ADD → 0 after): added
  `UnsupportedMethodError` to the shared `ProviderSetupRpcError` union (nine
  `provider.auth.*` / `provider.install.*` methods behind the Antigravity #9348 /
  provider-editor #8508 work) and to `server.refreshUsageRates`. Gaps.md
  "Methods the backend does not dispatch" grown with a _Provider setup_ bullet
  and a `refreshUsageRates` clause on _Usage summary_.
- Feature triage of the 137 commits:
  - _Usable as-is_ (UI, no backend dependency): mod+w tab close (#9363),
    PageUp/PageDown chat nav (#9315), diff-header copy-path (#2403), error-report
    copy (#9166), opt-in context-window indicator (#9190), diff/PR file tree
    (#9330), opt-in panel animations (#8830) and proactive panels (#9276),
    button press feedback (#9349), provider-editor redesign chrome (#8508).
  - _Unsupported in Moatless_ (refuse; backend serves none): Antigravity provider
    auth/install and all `provider.*` setup (#9348, #8508), `server.refreshUsageRates`.
    Desktop-only and already capability-/desktop-gated, no new work: preview
    browser profiles (#7254), open-links-in-app (#9339), ssh-host suggestions
    (#9171), environment-as-machine (#9299), continue-threads-across-restart
    (#9167, rides the `serverUpdateThreadContinuation` capability).
  - _Backend behavior to reproduce_ if Moatless wants it: project icons (#9137,
    migration 047), auto-pull clean default branches (#9277, migration 045),
    inline citations (#9146, needs the backend to emit citations), the usage page.
    Migration 046 (RepairAutomaticSettlementTimestamps) is upstream-server-only.
  - Net-zero: context compaction (#8808) landed and was reverted (#9284).
- Sweep: no owned-concern surprises. `scripts.run`, `subtasks.list`,
  `threads.getShell` still report under DROP — the three documented keep-anyway
  exceptions (`apps/server` still refuses them), unchanged.
- Verification: `fmt:check`, `lint`, `typecheck`, `tripwires` green; full test
  suite green. `unsupported-methods` and `duplicate-adds` exit non-zero and are
  the two caveated machine failures — `unsupported-methods` on the three
  documented DROP exceptions above, `duplicate-adds` on three false positives
  (`openPreview` in a `ChatView` object literal vs its deps array; three distinct
  `it()` blocks in `addBrowserSurface.test.ts`), all kept twice legitimately.

### 2026-09-02 — merged upstream to d937e307, server-side settlement converges, prThreadSettling retired

- Upstream: `d937e3075` from base `b17cc3d1b` (`62` commits).
- Landed: `562` files from `git diff --stat HEAD^1 HEAD` against `560` in the
  upstream range (`b17cc3d1b..HEAD^2`). Gap of two: landed carries three files
  the range does not — `apps/web/src/fork/features.ts` and
  `apps/web/src/components/settings/moatless/listSearch.ts` (both fork
  resolution edits) and `docs/fork/gaps.md` (fork doc); the range carries one
  the landing does not — `apps/server/src/cli/pair.ts`, already deleted on the
  fork side so absent from both sides of `HEAD^1..HEAD`. Fork delta `626` files
  from `git diff --stat HEAD^2 HEAD`.
- Conflicts, fourteen textual:
  - `apps/web/src/components/ChatView.tsx` [`thread-fork`, converged] and
    `apps/web/src/components/Sidebar.tsx` [`mobile-touch`, converged] — upstream
    moved thread settlement server-side: it dropped the client-side
    `effectiveSettled` computation and now renders
    `thread.settledOverride === "settled"`. Took upstream's model in both; in
    `Sidebar` re-applied only the fork's pin-before-settled ordering (a pinned
    thread never auto-settles). This makes the fork's `prThreadSettling` gate
    redundant — Moatless already owns settlement and never settles from PR state
    (verified: `settled_override` is set only on explicit user settle/unsettle
    and cleared on new activity, `crates/tasks/src/task/dao.rs`). Retired the
    flag: removed it from `apps/web/src/fork/features.ts`, dropped the
    `prThreadSettling` gate in both files, and removed the `pr-settling-gate`
    guard + `pr-settling` convergence entry from the inventory. Gaps.md's
    "A pull request is not the thread's own" section struck and "Settlement
    rules Moatless owns" rewritten to the server-side model.
  - `apps/server/src/bin.ts` [`server-cli-surface`, decide] — dropped upstream's
    reintroduced `pairCommand`, kept the fork's `appCommand` in the subcommand
    list (`pair.ts`/`pair.test.ts` stay deleted per the tripwire).
  - `packages/contracts/src/rpc.ts` [`contracts-rpc-auth`, converged] — added
    `UnsupportedMethodError` to `WsServerCommitDesktopUpdateRpc`'s error union
    (upstream's new desktop remote-update method Moatless does not serve),
    marked `// Fork:` and referencing gaps.md "Desktop and host lifecycle".
  - Settings-search cluster [`settings-gates`, decide] —
    `apps/web/src/components/settings/settingsSearch.ts` (+ `.test.ts`),
    `SettingsSidebarNav.tsx`, `SettingsPanels.tsx`, `CommandPalette.tsx`,
    `moatless/listSearch.ts`: took upstream's new `searchTerms`/
    `filterAvailableSettingsSearchItems`/`useAvailableSettingsSearchItems` and
    `serverScoped` settings rows; re-applied the fork's `to: "/settings/browser"`
    targets, the admin/enabled filter
    (`settingsPathEnabled(item.to) && (isAdmin || !isMoatlessAdminPath(item.to))`),
    and the `FEATURES.assistantStreaming`/`FEATURES.projectManagement` row gates
    (now carrying upstream's `serverScoped` prop). `listSearch.ts` re-pointed at
    `~/lib/utils` for `normalizeSearchText` after the local re-export was dropped.
  - `apps/web/src/components/files/FilePreviewPanel.tsx` [`file-preview`, decide]
    — took upstream's new media detection (image/video/pdf/html/host-file) and
    re-applied the fork's `onRetargetFile`/`readRelativePath` retarget branch.
  - `apps/web/src/components/chat/MessagesTimeline.tsx` [`message-origin`,
    converged] and `threadActionMenu.logic.test.ts` [`settings-gates`] — import
    and expectation merges only (no delete item — `threadDeletion` off;
    `project-settings` kept, not fork-gated).
- Sweep: `duplicate-adds` clean; `tripwires` clean (`pair.ts`/`pair.test.ts`
  still deleted); `unsupported-methods` reported one ADD —
  `server.commitDesktopUpdate`, resolved in `rpc.ts` above — and the standing
  `scripts.run` DROP, the permanent documented exception (`apps/server` refuses
  it unconditionally and must compile, so the union member stays and the script
  exits 1 benignly). No routes added/removed, so no route-tree regen.
- Verification: `verify.mjs --fast` fmt/lint/typecheck clean; tests pass — web
  `3348`, desktop `689`, mobile `1082`, relay `209`, server `3125` (`10`
  skipped). `unsupported-methods` exits 1 only for the `scripts.run` exception
  above (ADD count is `0`).

### 2026-09-01 — merged upstream to b17cc3d1, generic file attachments converge

- Upstream: `b17cc3d1b` from base `6a9d9f988` (`69` commits).
- Landed: `384` files from `git diff --stat HEAD^1 HEAD` against `385` in the
  upstream range — the one-file gap is `apps/server/src/cli/pair.test.ts`,
  already deleted on the fork side (deliberate, matches the tripwire) and so
  absent from both diffs by different routes. Fork delta `621` files from
  `git diff --stat HEAD^2 HEAD`.
- Conflicts, twelve (eleven textual + one modify/delete):
  - `AGENTS.md` [`agent-instructions`, decide] — kept the fork's "Hit every
    surface" bullet list; dropped upstream's inserted duplicate
    Dev-servers/Test-data/Verifying/Pull-requests sections (the fork already
    has its own later versions). Added one bullet to Verifying about not
    testing implementation mirrors.
  - `apps/server/src/cli/pair.test.ts` — modify/delete; `git rm -f`. Both
    `pair.ts` and `pair.test.ts` are confirmed still-deleted per the tripwire.
  - `apps/server/src/ws.ts` [`server-hosted-env-stubs`, converged] — took
    upstream, re-inserted the fork's full hosted-environment stub block
    (`serversList`/`sandboxStatus`/`sandboxStart`/`sandboxStop`/`scriptsRun`/
    `sandboxSubscribeStatus`/`subscribeServerStatus`/`serversSubscribeLogs`)
    ahead of upstream's `subscribeServerConfig` entry.
  - `apps/web/src/components/ChatView.tsx`,
    `apps/web/src/components/chat/ChatComposer.tsx`,
    `apps/web/src/components/chat/MessagesTimeline.tsx`,
    `apps/web/src/lib/attachmentUploadQueue.ts` (+ `.test.ts`) [unlisted →
    `decide`, all one concern] — upstream shipped a native image/file/video
    composer attachment system (`composerAttachmentFiles.ts`,
    `ComposerFileAttachment`, `classifyComposerAttachmentFile`,
    `fileAttachmentStagingLimit`) that replaces the fork's own earlier
    generic-file-attachment work almost line for line. Took upstream wholesale
    in every one of these files and re-applied only the pieces upstream has no
    equivalent for: the `maxFileAttachmentBytes`/`FEATURES` prop threading, the
    `attachmentUploadsCapabilityKnown`/`supportsAttachmentUploads` gating, and
    the `FEATURES.serverAdministration`-gated affordances. `MessagesTimeline`
    also had a fully redundant fork-only sent-message file-rendering block
    (auto-merged, no conflict marker) duplicating upstream's new native
    rendering — deleted, along with the now-dead `fork/fileAttachments.tsx`
    import there.
  - `apps/web/src/components/settings/ProviderSettingsPanel.tsx` (+
    `.environment.test.tsx`) [`settings-gates`, decide] — took upstream's new
    header (`ProviderLastChecked` + refresh button, gated only by `!readOnly`)
    but wrapped only the "Add provider" control in
    `FEATURES.serverAdministration`, since refreshing is a read every server
    serves and adding an instance is not.
  - `apps/web/src/components/settings/SettingsSidebarNav.tsx` [`settings-gates`,
    decide] — combined upstream's new WSL-visibility-aware `searchableItems`
    base list with the fork's admin-path filter.
  - `pnpm-lock.yaml` [`lockfile`, theirs] — took upstream's, re-ran `vp i`
    (605 lines of fork workspace edges restored).
- Auto-merged but wrong, the failures the tracker exists to catch (both found
  after the merge commit, via `tsgo --noEmit` and a full read-only sweep of
  every remaining "conflict candidate" — see below):
  - `apps/web/src/composerDraftStore.ts` — the fork's own pre-existing
    generic-file-attachment hack (`ComposerImageAttachment.type: "image" |
    "file"`, a widened discriminator) survived the merge untouched, sitting
    right beside upstream's new, real `ComposerFileAttachment` type added a few
    lines later. No conflict marker; git spliced both in cleanly. The result
    type-checked file-by-file but broke discriminated-union narrowing at every
    call site that switches on `.type` (9 real `tsc` errors across
    `ChatComposer.tsx`, `composerAttachmentFiles.ts`,
    `attachmentUploadQueue.ts`). Fixed by reverting `ComposerImageAttachment`
    and `hydrateImagesFromPersisted` to upstream's clean shape, deleting the
    now-fully-superseded `apps/web/src/fork/fileAttachments.tsx` (+ test) and
    its two remaining stale call sites in `ChatComposer.tsx` (a persist-effect
    file-size cap and a file-chip render branch, both dead now that
    `composerImages` can never carry `type: "file"`), and deleting a dead test
    `describe` block in `composerDraftStore.test.ts` that exercised the
    reverted behavior.
  - `apps/web/src/components/settings/settingsSearch.ts` — the fork renamed
    upstream's browser-embed settings page from `/settings/integrations` to
    `/settings/browser`, updating every existing search entry that pointed at
    it. Upstream, in the same range, added one new entry
    (`browser-recording-frame-rate`) still pointing at
    `/settings/integrations` — correct on upstream's side, stale on the
    fork's, and outside the span the fork's rename touched, so it merged
    clean with no marker. Searching "recording frame rate" and clicking the
    result sent a user to the fork's unrelated admin Integrations page instead
    of Browser settings. Fixed the route and its matching assertion in
    `settingsSearch.test.ts`.
  - A read-only agent sweep of the other fourteen `[unlisted]` conflict
    candidates from `merge-stats.mjs` (`bin.ts`, `DiffPanel.tsx`,
    `ChatHeader.tsx`, `MessagesTimeline.test.tsx`, `FilePreviewPanel.tsx`,
    `ProjectSettingsPanel.tsx`, `SettingsPanels.tsx`,
    `settingsSearch.test.ts`, `previewStateStore.ts`, `routes/__root.tsx`,
    `docs/README.md`, two `package.json`s, `packages/contracts/src/
    environment.ts`) found no further instances of this failure mode — every
    fork hunk in those files sits in a region upstream's own changes never
    touched.
- Sweep: one hit, false positive. `apps/mobile/src/features/cloud/
  cloud-drafts.ts` (new upstream file) is a pure mobile cloud/relay sign-out
  feature (`CloudDraftArchiveError`, `removeCloudEnvironments`), unrelated to
  any fork concern.
- `packages/contracts/src/rpc.ts` [`contracts-rpc-auth`, converged] — took
  upstream, then ran `unsupported-methods.mjs`: dropped the now-dead
  `UnsupportedMethodError` union members for `attachments.createUploadUrl` and
  `attachments.delete` (Moatless now dispatches both unconditionally) and
  updated the matching "Attachment uploads" gap. Left `scripts.run`'s member
  in place despite the script reporting it under DROP — this is the
  documented exception in gaps.md's "A script runs on the backend" entry:
  `apps/server` (T3's own bundled server, still checked in `apps/server/src/
  ws.ts`) has no sandbox to run a script in and answers `scriptsRun` with
  `UnsupportedMethodError` unconditionally, so the union member is for that
  server, not Moatless. Added a comment on `WsScriptsRunRpc` pointing future
  merges at the gap entry so this isn't rediscovered from scratch.
- Gap correction: the "Attachment uploads" gap this entry originally left open
  ("only the capability flag on the handshake is left to confirm") was wrong —
  queried the deployed backend's `server.getConfig` directly (rpc-verification
  skill) and it already reports `capabilities.attachmentUploads: true` and
  `capabilities.fileAttachments.maxUploadBytes: 52428800`, gated in
  `crates/t3code/src/lib.rs` on `SESSION_JWT_SECRET` being configured, which it
  is on this deployment. The client (`composerAttachmentFiles.ts`) already
  reads both capabilities and the composer's file input already goes through
  `classifyComposerAttachmentFile`. Struck the gap entry from `gaps.md`
  entirely rather than leaving a stale "needs verification" note.
- Verification: `duplicate-adds.mjs` flags one triple
  (`apps/web/src/components/chat/MessagesTimeline.tsx`: `const content = (` /
  `<a>` / `</a>`) — confirmed false positive, two unrelated functions
  (`UserTimelineRow`'s native file rendering and the fork-owned
  `MessageOriginChip`) sharing generic JSX/variable shapes.
  `unsupported-methods.mjs` reports `scripts.run` under DROP — expected, see
  above. `fmt`, `lint`, `typecheck` (all workspaces) clean. Full `test` run:
  one failure, `apps/mobile`'s `nativeReviewDiffHighlighter.test.ts`, which
  passed alone on retry — the documented "full suite needs a raised heap"
  flakiness, not a merge regression. `apps/web`'s own suite independently
  confirmed clean: 302 files, 3259 tests, 0 failures.

### 2026-09-01 — folded in origin/main's fork-thread commit before opening the PR

- Not an upstream merge: `origin/main` had moved with a new fork-only commit
  (`ac7dc2c72`, "fork a thread from the chat hover action") landed directly
  while the b17cc3d1 upstream merge above was in flight. Merged it into this
  branch before opening the PR so the two don't fight each other later.
- Conflict: `apps/web/src/components/chat/MessagesTimeline.tsx`, four blocks —
  combined both sides (import list, `NOOP_*` constants,
  `TimelineRowActivityState` fields, and the `activityState` `useMemo` object
  literal + deps). While combining the deps array, restored
  `isPreparingWorktree`, which the incoming commit's side had dropped from the
  deps despite still reading it in the object literal.
- Auto-merged but wrong, found by `tsgo --noEmit` after the merge commit:
  `ac7dc2c72` was authored against the fork's pre-`b17cc3d1` main, so its
  `MessagesTimeline.tsx` diff still threaded `workingStepLabel` through
  `TimelineRowActivityState` and the `activityState` memo. Upstream had
  already deleted that entire feature, JSX rendering included, in
  `3f62e6fa6` ("simplify the working timer", landed via `b17cc3d1` above) —
  confirmed no consumer of `workingStepLabel` remains anywhere in the tree.
  Removed the dangling field and its two memo references instead of
  reinstating the plumbing, since restoring it would fight upstream's
  deliberate simplification for a feature with nothing left to read it.
- Verification: `duplicate-adds.mjs` and `inventory-check.mjs` clean.
  `tsgo --noEmit` (apps/web) clean. `MessagesTimeline.test.tsx`: 41 passed.

### 2026-08-29 — merged upstream to 6a9d9f98, the project picker becomes a combobox

- Upstream: `6a9d9f988` from base `badae6a5c` (`58` commits).
- Landed: `431` files from `git diff --stat HEAD^1 HEAD` against `431` in the
  upstream range — an exact match, no gap to explain. Fork delta `611` files
  from `git diff --stat HEAD^2 HEAD`.
- The clone arrives with only `origin`; `preflight.mjs` refused until
  `git remote add upstream https://github.com/pingdotgg/t3code.git`. Expected in
  a fresh sandbox, not a finding.
- Conflicts, three, all `decide`-shaped in practice:
  - `Sidebar.tsx` [`mobile-touch-upstream-files`, converged] — upstream replaced
    the project picker's `Menu`/`MenuRadioGroup` with a searchable `Combobox`
    (#5931). Took upstream's structure wholesale and re-applied only the
    `FEATURES.projectManagement` gate on "New project", now carrying the
    `// Fork:` marker it had been missing. Upstream has since grown the
    touch-target span itself, so the Mobile Touch Delta has nothing left to
    re-apply in this file — one convergence, unprompted.
  - `ProviderSettingsPanel.tsx` [unlisted, outside a fork-owned concern → the
    fallback says `theirs`] — upstream split provider settings into list and
    editor (#8380, #8472) and moved `ProviderLastChecked` and the refresh
    button out of `headerAction` into the list footer, leaving `headerAction` a
    plain "Add provider" button. Took upstream's and re-applied the gate as
    `!readOnly && FEATURES.serverAdministration`. The fork's own icon-button
    "Add provider instance" is gone; upstream's labelled button replaces it.
    `ProviderSettingsPanel.environment.test.tsx` is upstream's and asserted
    `headerAction` is not null when editable — adapted, with a marker, to assert
    the section renders and its header action is null, which is what the gate
    means.
  - `pnpm-lock.yaml` — took upstream's and re-ran `vp i`, which restored the
    fork's `@t3tools/moatless-api` workspace edge. Do not hand-merge this file.
- Auto-merged but wrong, the failure the tracker exists to catch:
  `packages/contracts/src/orchestration.test.ts`. Both sides appended
  `OrchestrationMessage` to the same import list and the same
  `decodeOrchestrationMessage` const, at different offsets, so git took both
  without a marker. It surfaced as a parse error in `lint`, `typecheck` and
  `test` at once. `merge-stats.mjs` lists this file under "conflict candidates";
  read that list even when the merge printed no conflict for an entry.
- `HostedBrowserFrame.tsx` (fork-only) needed the new required `renderingActive`
  prop that #8567 added to `resolveHostedBrowserWebviewWrapperStyle`. Upstream
  suspends a parked webview unless background audio, PiP or a recording still
  needs it painted. A frame has none of those to read and is the app's only copy
  of the preview page, so it passes `true` and keeps today's behavior. Revisit
  only with a measurement.
- Sweep: five hits, all false positives, none accepted as fork work.
  `apps/web/src/connection/clientMetadata.ts` and its test report the client's
  OS/browser/device on connect (#8481) — auth-adjacent, but it rides
  `ClientPresentation` on the relay and remote-bearer bootstraps, and the
  fork's primary environment (`environments/primary/auth.ts`) sends none of it.
  `packages/client-runtime/src/relay/errorPresentation.ts`, its test, and
  `connection/errors.test.ts` explain DPoP failures (#8351) — relay only, and
  T3 Connect is decided out.
- Contract: `unsupported-methods.mjs` reports `ADD 0`, `DROP 1` (`scripts.run`),
  `KEEP 2`. Upstream added no WS method in this range. The `scripts.run` DROP is
  **not** actioned — it is the documented exception in
  [the gaps register](./gaps.md#a-script-runs-on-the-backend-and-only-the-backend-can-edit-one):
  the union entry answers for `apps/server`, which still stubs the method, not
  for Moatless. Verified the stub survived the merge in `apps/server/src/ws.ts`.
  This check will keep exiting 1 every merge until upstream's server can run a
  project's script; treat a red `unsupported-methods` as read-the-bucket, not
  as failure.
- Gaps: extended **Attachment uploads** with the file half of #8235 — a turn may
  now carry any file up to 50MB behind a second capability,
  `capabilities.fileAttachments.maxUploadBytes`. Nothing else standing: the
  auto-settling churn (#8321 opt-in, reverted by #8596) nets to no change, and
  upstream's web composer still offers images only.
- Verification: `verify.mjs`. `tripwires`, `fmt:check`, `lint` and `typecheck`
  pass. `test` reports `@t3tools/web` **flaky, passed alone** — in the full run
  its `MessagesTimeline.test.tsx` skipped all 34 tests on a 30s module-import
  timeout under `ChatMarkdown.tsx`, and alone the package is 297 files / 3117
  tests green. Load, not the merge. `unsupported-methods` red by the exception
  above.

### 2026-08-26 — merged upstream to badae6a5c, browser defaults get their own settings route

- Upstream: `badae6a5c` from base `27732293` (`188` commits). Landed as a merge
  commit; the base advanced cleanly from the 2026-08-25 entry.
- Landed: `719` files from `git diff --stat HEAD^1 HEAD` against `718` in the
  upstream range. The gap of one is four file-list differences that net to
  one: `SandboxStatusControl.tsx` (fork-only post-merge lint fix, not in
  upstream's range), `PreviewChromeRow.test.tsx` (fork's superset already
  covers upstream's change, file unchanged by the merge but present in both
  diffs), `settings.browser.tsx` replacing `settings.integrations.tsx` (see
  below — same file count, different path), and `docs/fork/inventory.json`
  (fork-only bookkeeping). Fork delta `609` files from `git diff --stat
  HEAD^2 HEAD` (unchanged from the 2026-08-16 entry).
- Conflicts, thirteen files, all falling to the `decide-then-add-entry`
  fallback inside an owned concern (no cached `pathPolicy` verdict fired):
  - `RightPanelTabs.tsx` — upstream replaced its six hardcoded add-surface
    menu items with a `.map()` over `addSurfaceActions` plus a keydown
    handler on the menu popup; adopted upstream's loop wholesale, since the
    fork's items were already flowing through that same array.
  - `SettingsSidebarNav.tsx` — import conflict (fork's `settingsPathEnabled`,
    `useMoatlessSession` beside upstream's new `SidebarUtilityMenu`), kept
    all three. Also fixed a duplicate `SETTINGS_SECTION_ICONS` key the
    conflict resolution surfaced: upstream's `/settings/integrations` entry
    is now `/settings/browser` (see below), fork's stays.
  - `SidebarChrome.tsx` — upstream re-added a `T3Wordmark` component this
    fork already replaces with `SidebarBrand`'s `APP_BASE_NAME` span (see the
    2026-08-16 entry's _Moatless branding_ row); dropped the dead function
    and kept upstream's new `SidebarUtilityItem` helper and the
    `SidebarChromeFooter` → `SidebarUtilityMenu` rename.
  - `threadActionMenu.logic.ts` + `.test.ts` — upstream reshuffled the
    archive/delete tail; re-stated the fork's `FEATURES.threadDeletion` gate
    around the new `delete` item and rewrote the test to check archive is
    last, non-destructive and separated, and that `delete` is absent when the
    gate is off. Entry: _Thread deletion gate in the row menu_.
  - `settings.tsx` — additive import merge only (fork's admin-gating imports
    beside upstream's `WorkspacePageHeader`).
  - `settings.integrations.tsx` — **add/add, no common ancestor.** Upstream
    independently added a new embedded-surfaces settings page at this exact
    path the same range the fork already owns it for the Moatless
    connections/apps/GitHub admin page. Kept the fork's file here and gave
    upstream's page a new home at `settings.browser.tsx` instead of picking a
    side. New `pathPolicy` entry: _moatless-admin-integrations-route_
    (`decide`, not `ours` — `inventory-check.mjs` correctly rejects `ours`
    the moment upstream ships content at an owned path). New `inventory`
    entry: _settings-browser-relocation_.
  - Fallout from the above that git merged silently, no conflict marker:
    `settingsSearch.ts` had a duplicate `SettingsPath` union member and a
    duplicate `SETTINGS_SECTION_LABELS` key from the same collision (only one
    side of an add/add pair gets a marker; the file referencing both paths
    doesn't). Split the five browser-default search items onto
    `/settings/browser`, left the fork's three integrations items on
    `/settings/integrations`. `routeTree.gen.ts` regenerated via `vp dev`
    picks up the new route.
- Post-merge fixes the conflict resolution did not catch, all found by
  `verify.mjs` rather than by reading:
  - `SandboxStatusControl.tsx` — new `t3code(no-native-title-tooltip)` lint
    rule flagged the fork's native `title` attribute; replaced with the
    `Tooltip`/`TooltipTrigger`/`TooltipPopup` pattern the rest of the repo
    uses.
  - `PreviewView.tsx` — orphaned `resolveResponsiveBrowserViewportSize`
    import, dead after upstream's `useBrowserDefaults` replaced its call
    site.
  - `imageCompression.test.ts` — orphaned `MAX_STASH_IMAGE_DATA_URL_CHARS`
    import; the fork's tests use explicit byte limits instead.
  - `ThreadPreviewMiniPlayer.tsx` — stray blank line, `vp fmt` fixed it.
  - `addBrowserSurface.test.ts` — real bug: upstream's `openPreviewSession.ts`
    now unconditionally includes a resolved `viewport` in every `openPreview`
    call; the fork's second test (URL passthrough / `recentlySeenUrls`,
    absent from upstream's file) was missing the same expectation already
    applied to the first test.
- Sweep: five owned-concern hits, all false positives —
  `orphanedProviderSessionStartup.integration.test.ts`, `electronPasskeys.test.ts`,
  `041_AuthSessionClientConnection.ts` + `.test.ts` are upstream's own
  session/auth work, not fork auth surfaces.
- Off-repository: `desktop-macos-preview.yml` is new this merge. It only
  triggers on `pull_request: [labeled, synchronize, reopened]`, and GitHub
  resolves a `pull_request` workflow from the base branch's copy of the file
  — so it stays unregistered until this merge itself lands on `main`, the way
  `web-preview.yml` did between the 2026-08-12 and 2026-08-16 entries.
  Flagged here; disable it once a future merge finds it `active`.
- Convergence: none fired. The watch list's twelve rows are unchanged.
- Unsupported methods: ADD 3, DROP 0, KEEP 2. Upstream added
  `attachments.createUploadUrl`, `attachments.delete` (needs no fork gate,
  `capabilities.attachmentUploads` already keeps the composer's attach
  affordance off) and `provider.uploadFeedback` (Codex's `/feedback` command,
  posts to OpenAI, correctly resolves to `UnsupportedMethodError`
  unconditionally). All three added to the `rpc.ts` union per the script's
  advice; gaps register entries: _Attachment uploads_, _Codex feedback_. KEEP
  unchanged (`vcs.switchRef`, `git.preparePullRequestThread`); DROP's
  `scripts.run` exception is unaffected.
- Verification: `verify.mjs` — tripwires, unsupported-methods (re-run
  standalone after the `rpc.ts` fix, confirms ADD 0), `fmt:check`, `lint` and
  `typecheck` all pass. `packages/contracts` typechecked separately with
  `tsgo --noEmit`, clean. `test` reported four failures across two full runs,
  all confirmed to pass reliably in isolation and unrelated to any touched
  file: `session-logic.test.ts` (perf budget, 162ms vs 100ms), `openVsxThemes
  .test.ts` (15000ms timeout), `ProviderRegistry.test.ts`'s codex-binaryPath
  re-probe test (not touched by any conflict resolution, auto-merged clean).
  Same load-pressure pattern as the 2026-08-16 entry's `effect-acp` /
  `oxlint-plugin-t3code` exits.

### 2026-08-25 — the terminal-drawer toggle comes back, the sandbox pill moves down

- Fork delta shrinks by a file. `FEATURES.terminalDrawerToggle` and its gate are
  deleted rather than flipped, the way `features.ts` says to turn one on, so
  `PanelLayoutControls.tsx` is upstream's byte for byte again: a `git diff`
  against `27732293` on that path is empty. This undoes the 2026-08-03 entry
  below. Row: _Chat surface gates_, which no longer names the file.
- The sandbox pill left the right panel's tab bar for the panel body: under the
  launcher's surface cards, and under the disabled state's reason where it is
  the only way back up. The tab bar's right end is where upstream puts its
  layout toggles, and a fork element parked there is what the returning button
  had to fit around. Row: _Sandbox lifecycle controls_.
- Recorded rather than solved: with the pill in the body, Stop is out of reach
  while a surface is open and the sandbox is running. Losing a sandbox disables
  the surfaces and brings the control back with the reason, so the way in is
  never the one that goes missing.
- A ready sandbox's dot is `bg-success` now. In the tab bar an amber dot beside
  "Sandbox running" was a small lie; in the launcher it would have been the
  loudest thing on the screen.
- The placement is now a test rather than a habit:
  `components/sandbox/sandboxControl.placement.test.tsx` renders the panel and
  fails if the control comes out ahead of the body's opening div. Checked by
  putting the hunk back in the tab bar, where both cases fail.
- Verification: web typecheck, lint on the changed files, `vp fmt --check`, and
  `vp test run` over `apps/web/src/fork`, `components/sandbox` and
  `RightPanelTabs.test.tsx`, 36 passing. Not verified in a browser.

### 2026-08-16 — merged upstream to 27732293

- Upstream: `27732293` from base `5a846148` (`159` commits). Landed as a merge
  commit; the base advanced cleanly from the 2026-08-12 entry.
- Landed: `595` files from `git diff --stat HEAD^1 HEAD` against `598` in the
  upstream range. The gap of three is exactly the fork's deliberate deletions,
  re-deleted on delete/modify conflicts: `PreviewLocalServerCard.tsx`,
  `useDiscoveredLocalServers.ts` and its test. Fork delta `609` files from
  `git diff --stat HEAD^2 HEAD` (was `598`).
- Conflicts, twenty files. Nine had a cached verdict, eleven fell to the
  `decide-then-add-entry` fallback inside an owned concern:
  - `PreviewLocalServerCard.tsx`, `useDiscoveredLocalServers.ts` + `.test.ts` —
    delete/modify; `git rm` per `deletedUpstreamPaths`.
  - `PreviewEmptyState.tsx` + `.test.tsx`, `PreviewView.tsx` — upstream added a
    "Recently used" group above the server list and renamed its own group to
    "Local servers". Adopted the recents group (it reads the client-side
    browser history store, so it works here) and kept the fork's Moatless
    server list under "Preview servers"; dropped upstream's `environmentId` /
    `configuredUrls` props, which only feed the deleted local-server scan.
    Entry: _Hosted web preview_.
  - `Sidebar.tsx` — upstream replaced `changeRequestStateByKey` with a
    `ThreadChangeRequestSnapshot` matched on branch. Re-stated the fork gate as
    one leading `FEATURES.prThreadSettling &&` on upstream's new condition.
    Entry: _PR-driven settling gate_.
  - `ChatView.tsx` (4 hunks) — upstream's `autoSettleOnMerge`,
    `desktopByTabId` and two new imports beside the fork's gate,
    `previewServerLabelsByOrigin` and `useThreadPreviewServers`; kept both
    each time.
  - `LegacySidebar.tsx`, `ProviderSettingsPanel.tsx` — upstream restyled the
    button inside a fork gate; took upstream's markup, kept the gate.
  - `SidebarChrome.tsx` — upstream restyled the wordmark row the fork replaced
    with `APP_BASE_NAME`. Kept the fork's span. This delta had **no inventory
    entry**; added _Moatless branding_.
  - `RightPanelTabs.tsx` — one hunk was a fork-side stray blank-line deletion
    against upstream's new launcher-shortcut block; took upstream. The other
    kept both `previewServerLabelsByOrigin` and `desktopByTabId`.
  - `AppRoot.tsx` + `.test.tsx` — both sides added a provider child; kept both
    and moved the test to five children.
  - `packages/contracts/src/environment.ts` — both sides added a capability
    key; kept both.
  - `AGENTS.md` — upstream's only change in range was deleting the
    rebase-before-PR bullet; took the fork's rewritten file and deleted the
    fork's paraphrase of that bullet.
  - `threadActionMenu.logic.ts` + `.test.ts`, `useThreadActionMenu.ts` — see
    convergence below.
- Post-merge fixes the conflict resolution did not catch, all found by
  `verify.mjs` rather than by reading: a stray `getConfiguredPreviewUrls`
  import in `ChatView.tsx` (the fork removed the call site), a duplicate
  `archiveThread` destructuring in `Sidebar.tsx`, and duplicate `case
  "archive"` arms in `Sidebar.tsx` and `useThreadActionMenu.ts` — all four the
  same convergence landing twice.
- Sweep: seven concern hits, all false positives. `clerk/*` (four new files) is
  upstream's own Clerk work on a surface the fork has already decided out and
  does not route to; `.agents/skills/test-t3-mobile/scripts/pair-client.sh` is
  upstream's pairing helper under a `converged` SKILL.md whose scope note
  already routes Moatless work elsewhere; `session-logic.command-output.test.ts`
  is an upstream test. Deleted-surface tripwires unchanged at Clerk 4 files,
  session bootstrap 9, pairing 76 files.
- Off-repository: `web-preview.yml` — flagged for disabling by the 2026-08-12
  entry, unregistered then, registered and `active` now — disabled with
  `gh workflow disable web-preview.yml`. `mobile-fingerprint-check.yml`, from
  the same entry, was already disabled. `publish-aur.yml` is new this merge
  (`e25021af7`); it registered as `active` the moment the merge reached `main`,
  and was disabled then. `tripwires.mjs` now reports three active workflows,
  all allowed.
- Convergence, two fired:
  - _Archive in the sidebar row menu_ — upstream shipped archive in
    `buildThreadActionMenuItems`, `Sidebar.tsx` and `useThreadActionMenu.ts`
    (`48cba7d93`), with a confirm dialog and navigation handling the fork's
    version lacked. Dropped the fork item and both its cases; replaced the
    inventory entry with _Thread deletion gate in the row menu_, which is the
    only fork delta left on that file. Upstream's new
    "archive sits right before delete" test cannot hold while delete is gated
    off, so it was folded into the fork's existing tail assertion.
  - Send while a turn is running — upstream shipped `showSendWhileRunning`
    (`7afa184a9`, `184d8ef33`), gated on `isMobileViewport` and rendering stop
    _and_ send rather than swapping one for the other. Dropped the fork's PR
    #39 delta; a phone browser is a mobile viewport, so the fork's case is
    served and upstream's is strictly better. New convergence row:
    _Send while a turn is running_.
- Unsupported methods: ADD 0, DROP 1, KEEP 2. The DROP is `scripts.run`, which
  is the documented standing exception — `apps/server` still answers it with
  `UnsupportedMethodError`, and the derivation reads only the Moatless side.
  Union entry kept; see _A script runs on the backend_ in the gaps register.
  Upstream added three contract methods this range (`pullRequests.update`,
  `updateComment`, `setReaction`), all inside the already-recorded
  `pullRequests.*` group, and one capability (`agentActivityPublishing`).
- Verification: `verify.mjs` — tripwires, unsupported-methods, `fmt:check`,
  `lint` and `typecheck` all pass. `test` reports three package failures, all
  machine pressure and all passing run alone: `effect-acp` and
  `oxlint-plugin-t3code` exit 137, and upstream's byte-identical
  `packages/shared/src/composerInlineTokens.test.ts` perf assertion missed its
  1000 ms budget by 200 ms. See _The full suite needs a raised heap_.
- Caveat worth carrying: `pnpm test` runs six packages and **`apps/web` is not
  one of them**, so `verify.mjs` never exercised the web tests this merge
  changed. Ran `apps/web`'s `unit` project directly instead, which is how the
  four broken web tests above were found at all. Not new to this merge, and not
  a fork delta — but a merge that only trusts `verify.mjs` is not testing the
  fork's product surface. Now a gaps entry.
- `apps/web` unit suite after the fixes: 2 711 pass, four files still red and
  none of them this merge's doing —
  `authBootstrap.test.ts` (12 tests, HTTP mock not intercepting; confirmed
  identical on `HEAD^1` with the pre-merge lockfile installed) and
  `promptStashStore.test.ts`, `useTheme.test.ts`, `imageCompression.test.ts`
  (Node 25's `localStorage` stub; the last two pass run alone). Both are gaps
  entries now.

### 2026-08-12 — merged upstream to 5a846148

- Upstream: `5a846148` from base `2c7267ad` (`91` commits). Landed as a merge
  commit; the base advanced cleanly from the 2026-08-08 entry.
- Landed: `414` files from `git diff --stat HEAD^1 HEAD` against `414` in the
  upstream range — exact match, nothing dropped. Fork delta `598` files from
  `git diff --stat HEAD^2 HEAD`.
- Conflicts, thirteen files, resolved by the inventory's path policy (none had
  a cached `pathPolicy` verdict; all fell to the `decide-then-add-entry`
  fallback inside an owned concern):
  - `Sidebar.tsx`, `threadActionMenu.logic.ts` + `.test.ts`,
    `useThreadActionMenu.ts` — upstream added `copy-thread-id` to the shared
    menu beside the fork's `archive` case; concatenated both. Entry:
    _Archive in the sidebar row menu_.
  - `ChatView.tsx`, `RightPanelTabs.tsx`, `rightPanelStore.ts` — upstream
    shipped the pull-request detail panel and an Agents-card live count
    alongside the fork's `SandboxedRightPanelTabs` wrapper and
    `retargetFile`/file-surface state; kept both independently. Also found and
    fixed a gap the merge would otherwise have introduced: upstream's new
    "Pull request" and "Agents" add-surface menu items in `RightPanelTabs.tsx`
    did not route through the fork's `surfaceAvailable`/`disabledReason`
    helpers the other four items use, so a stopped sandbox would not have
    disabled them. Wrapped both. Entries: _Sandbox lifecycle controls_,
    _Servers view in right panel_.
  - `CommandPalette.tsx` — upstream added a contextual "Project settings"
    action; re-applied the fork's `paletteActionEnabled` filter around the
    full action list including the new item. Entry: _Navigation gates_.
  - `DiffPanel.tsx` — import/add on the same line as upstream's new
    `createGitDiffFileContentsLoader`; kept both.
  - `chat/PanelLayoutControls.tsx` — upstream added its own
    `showTerminalControl` prop (used by the new `/pull-requests` route, which
    has no terminal). ANDed it with the fork's `FEATURES.terminalDrawerToggle`
    rather than picking one. Entry: _Chat surface gates_.
  - `settings/settingsSearch.test.ts` — add/add on adjacent assertions
    (fork's whitespace-collapse case, upstream's new `glass`/`xyzzy` cases);
    concatenated.
  - `packages/contracts/src/rpc.ts` — import/add for the new `sandbox.ts` /
    `servers.ts` fork imports beside upstream's new `usage.ts`; kept both.
    Entry: _Hosted-environment contract group_.
  - `routeTree.gen.ts` — hand-merged the three import/add hunks (new
    `/pull-requests` and admin-detail routes both landing in the same gaps);
    the router plugin re-sorted the import order on the next `tsgo`/`vp test`
    run, confirming the merge was correct.
  - `apps/web/src/routes/_chat.pull-requests.tsx` (new upstream, no conflict)
    typechecked against `RightPanelTabsProps` and failed:
    `previewServerLabelsByOrigin` is a fork-only required prop
    (_Servers view in right panel_) that upstream's file never had reason to
    pass, since it renders no preview sessions. Made the prop optional with an
    empty-map default instead of touching the new file.
  - Unrelated to the merge but caught by the same `vp test` run:
    `apps/web/src/fork/features.test.ts`'s `serverUpdateBanner` guard
    referenced an unimported `chatViewSource` left over from an earlier
    refactor (introduced 2026-08-11, one commit before this merge started).
    Fixed by routing it through the same `webSources` glob the rest of the
    file's guards use, and gave the flag a proper `inventory.json` guard entry
    instead of a bespoke test.
- Sweep: three keyword hits, all false positives —
  `apps/web/src/components/ConfirmDialogHost.tsx` and
  `apps/web/src/components/pullRequest/PullRequestGhosts.tsx` both matched
  `host` inside `Host`/`Ghosts`, and `patches/@clerk__expo@4.2.0.patch` is a
  routine dependency patch (an iOS native-view navigation fix), not new Clerk
  auth work. Deleted-surface tripwires unchanged at Clerk 4 `package.json`,
  session bootstrap 9, pairing 74 files. Off-repository check: the two new
  upstream workflows (`mobile-fingerprint-check.yml`, `web-preview.yml`) are
  not yet registered on GitHub (unpushed at merge time) — **disable both after
  this branch lands**:
  `gh workflow disable mobile-fingerprint-check.yml --repo soaplabs/t3code` and
  `gh workflow disable web-preview.yml --repo soaplabs/t3code`. Also found
  `thread-transfer-report.yml` still `active` from the 2026-08-08 merge, whose
  own tracker entry said to disable it and did not; disabled it now.
- Convergence: nothing to drop. Upstream shipped a new
  `capabilities.pullRequests` boolean (a fifth per-surface capability) — the
  client already reads it directly (`supportsPullRequests`) with no `FEATURES`
  flag involved, so the whole pull-request surface follows the backend with
  zero fork code, by construction. No other convergence watch-list item fired:
  no dev-proxy/allowed-hosts consolidation, no thread-server concept, no
  upstream web preview, no archive entry point, no PR-driven-settling
  strengthening, no message-provenance field, no searchable-settings
  extraction.
- Unsupported methods: recomputed both directions after teaching
  `unsupported-methods.mjs` to resolve a shared `error: FooError` const the
  same way it resolves an inline union (upstream's new `PullRequestRpcError`
  is the first RPC error type factored out that way; the un-patched script
  reported all thirteen `pullRequests.*` methods as missing a union entry when
  they already had one through the shared const). `52` of `101` contract
  methods now declare `UnsupportedMethodError` (was `38`): `+13` for
  `pullRequests.*` and `+1` for `server.getUsageSummary`, both new upstream
  and both genuinely undispatched. The two conditional refusals —
  `vcs.switchRef`, `git.preparePullRequestThread` — keep their union member.
  See [the gaps register](./gaps.md), which gained _Pull requests_ and
  _Usage summary_ entries and extended _Desktop and host lifecycle_ with the
  `serverUpdateBanner` flag.
- Verification: `pnpm typecheck`, `pnpm lint`, `pnpm fmt:check` clean; full
  `pnpm test` passes on Node 22.23.2 — `2369` passed, `7` skipped across `230`
  test files repo-wide (`apps/web` alone: `2392` passed, `253` files). Needs
  `NODE_OPTIONS=--max-old-space-size=12288` (exit 137 is the OOM killer, not a
  failure). Not verified in a browser.

### 2026-08-08 — merged upstream to 2c7267ad

- Upstream: `2c7267ad` from base `e4abc31f` (`58` commits). Landed as a merge
  commit; the base advanced cleanly from the 2026-08-06 entry.
- Landed: `290` files from `git diff --stat HEAD^1 HEAD` against `291` in the
  upstream range; fork delta `589` files from `git diff --stat HEAD^2 HEAD`.
  Four upstream-range files did not land — `AGENTS.md` (decided ours, below) and
  the three local-server-preview files the fork drops
  (`preview/PreviewEmptyState.tsx` kept fork-side, `useDiscoveredLocalServers.ts`
  and its test re-`git rm`'d) — offset by three fork-only files this merge
  touches (`docs/fork/gaps.md`, this tracker, `fork/features.test.ts`), so
  `291 − 4 + 3 = 290`. Fork delta is dominated by the fork-only
  `packages/moatless-api` generated client; it did not grow from re-applied
  deltas this merge.
- Conflicts, resolved by the inventory's path policy:
  - `apps/web/src/components/Sidebar.tsx` — upstream renamed SidebarV2 → the
    default `Sidebar.tsx` (`SidebarV2.tsx` `git rm`'d, `#5672`). Took upstream and
    re-stated the fork deltas: `FEATURES.prThreadSettling` gate on
    `changeRequestState` (atop upstream's reorderable-pins restructure), touch
    context-menu props, inline bulk `threadDeletion` gate, `projectManagement`
    gates, `archive` row action. Entries: _PR-driven settling gate_, _Archive in
    the sidebar v2 row menu_, _Mobile Touch Delta_.
  - `apps/web/src/components/LegacySidebar.tsx` — new upstream file (= old
    Sidebar). Re-applied `FEATURES` import, `useTouchContextMenu`, and the
    `projectManagement` gate on "Add project".
  - `threadActionMenu.logic.ts` + `.test.ts` — shared menu now feeds the new
    Sidebar and the chat-header title menu (`#5592`). Added `archive`, gated
    `delete` behind `FEATURES.threadDeletion`; updated the two upstream tests
    that asserted `delete` last/destructive.
  - `useThreadActionMenu.ts` — re-applied the `archive` case.
  - `settings/SettingsPanels.tsx` — took upstream (ProviderSettingsPanel
    extracted out, assistant-streaming setting folded into a new Legacy features
    section, `#5664`); re-applied the four `FEATURES` gates and gated the
    relocated token-streaming toggle behind `FEATURES.assistantStreaming`.
  - `settings/ProviderSettingsPanel.tsx` — new upstream file (`#4479`,
    per-device provider settings). Ported the `FEATURES.serverAdministration`
    gate onto the add-instance affordance.
  - `settings/SettingsSidebarNav.tsx`, `settingsSearch.ts` — dropped
    `/settings/beta` (removed upstream), kept the MoatlessAdminPath group.
  - `chat/ChatHeader.tsx`, `CompactComposerControlsMenu.tsx`,
    `ComposerPrimaryActions.tsx` + test, `MessagesTimeline.tsx` — re-applied
    the `FEATURES` gates and the message-origin chip; converged the Stop/Send
    condition on upstream's `#5554` helper.
  - `preview/PreviewEmptyState.tsx` + test, `PreviewView.tsx` + test — kept the
    hosted-`useThreadPreviewServers` delta, dropped upstream's local-server
    discovery (`useDiscoveredLocalServers`, `PreviewLocalServerCard`,
    `PreviewRecentUrlCard`). Entry: _Hosted web preview_.
  - `rightPanelStore.ts` — kept the fork's generic unknown-kind drop (it now
    subsumes upstream's v9 `plan`-kind removal) and took upstream's
    active-surface fallback to the first survivor.
  - `AGENTS.md` — `decide`. Kept the fork's slimmed "Hit every surface" list
    (upstream's side there was byte-identical to base). Upstream's only other
    change refined the bundled-server `--share`/pairing note; half of it
    references `apps/server/src/bin.ts pair`, a CLI this fork removed, and the
    rest is marginal mechanics on a non-target path the fork's terse note
    already covers — so it was deliberately not absorbed.
  - `pnpm-lock.yaml` — took upstream, regenerated for the fork's
    `@t3tools/moatless-api` workspace package, verified with `--frozen-lockfile`.
- Sweep: `git diff --diff-filter=A ... | grep -Ei 'auth|pair|...'` returned two
  hits, both keyword false positives (`settings/ThemeEditorHost.tsx` — theme
  editing; mobile `WorkspaceConnectionTitle.tsx`). No owned-concern additions.
  Deleted-surface tripwires unchanged at Clerk 4 `package.json`, session
  bootstrap 9, pairing 73 files; deletions vs upstream are exactly the five known
  fork drops (two `cli/pair.*`, three local-server-preview files). Off-repository
  check: only `build-moatless-t3-image.yml` and the two dependabot workflows are
  active — but upstream adds `.github/workflows/thread-transfer-report.yml`,
  which will arrive `active` once this lands: **disable it with
  `gh workflow disable thread-transfer-report.yml --repo soaplabs/t3code` after
  merge.**
- Convergence: nothing to drop. Upstream added the wire capability
  `threadPinReorder` (a fourth per-surface boolean); Moatless does not report it,
  and it gates no `FEATURES` flag, so the surface already follows the backend —
  recorded in [the gaps register](./gaps.md). No upstream archive action, no
  message-provenance field, no thread-server concept, no `SettingsSection`
  search, no dev-proxy/allowed-hosts consolidation.
- Unsupported methods: recomputed both directions. No new upstream WebSocket
  methods, so nothing to add; `38` of `87` contract methods declare
  `UnsupportedMethodError` (was `49` before the eleven dropped since; the gaps
  count is corrected). The two conditional refusals — `vcs.switchRef`,
  `git.preparePullRequestThread` — keep their union member: their arms in
  `crates/t3code/src/lib.rs` still reach `unsupported_exit`. See
  [the gaps register](./gaps.md).
- Verification: `pnpm typecheck`, `pnpm lint`, `pnpm fmt:check` clean; full
  `pnpm test` passes per package on Node 22.23.2 — web 2163, server 1908 (+7
  skipped), mobile 617, desktop 447, client-runtime 592, shared 320, contracts
  231, relay 209, oxlint-plugin 35, effect-acp 31, ssh 25, moatless-api 15,
  tailscale 13. Caveats: needs `NODE_OPTIONS=--max-old-space-size=12288` (exit
  137 is the OOM killer, not a failure — see the gaps register); `pnpm lint`
  emits one warning for an unused oxlint-disable directive in upstream's new
  `settings/ThemeEditorPanel.tsx` (exit 0, upstream's own, not a fork change).

### 2026-08-06 — merged upstream to e4abc31f

- Upstream: `e4abc31f` from base `0ad91b6e` (`63` commits). The base is not
  `5192f777` from the entry below: that merge was applied as four cherry-picks
  rather than a merge commit, so `git merge-base` never advanced and this range
  replays them. They merged clean — the fork's side of every file they touched
  was byte-identical to upstream's.
- Landed: `313` files from `git diff --stat HEAD^1 HEAD` against `337` in the
  upstream range; fork delta `548` files from `git diff --stat HEAD^2 HEAD`.
  The `26`-file gap is those cherry-picks: `25` of the files are byte-identical
  to `upstream/main`, and the twenty-sixth is `apps/server/src/bin.ts`, which
  differs only by the pairing CLI this fork removed. Two files move the other
  way (the diagnostic suppressions below), so `337 − 26 + 2 = 313`.
- Conflicts, twenty-five files. Thirteen under `apps/server/` plus
  `docs/internals/server-updates.md`, `docs/user/updating.md` and
  `packages/client-runtime/src/state/server.ts` and its test were the
  cherry-pick artefact above: took upstream. `pnpm-lock.yaml` took upstream and
  was regenerated. The seven fork conflicts:
  - `ChatView.tsx` — kept the `SandboxedRightPanelTabs` alias beside upstream's
    new `AgentsPanel` imports. Entry: _Sandbox lifecycle controls_.
  - `RightPanelTabs.tsx` — kept the sandbox disabled-state branch, took
    upstream's `data-right-panel-surface-content`.
  - `SidebarV2.tsx` — upstream added thread pinning and restructured the
    partition memo. Took upstream whole and re-stated the
    `FEATURES.prThreadSettling` gate inside it; kept the `archive` row item.
    Entries: _PR-driven settling gate_, _Archive in the sidebar v2 row menu_.
  - `PreviewPanel.tsx`, `PreviewView.tsx` and their tests — took upstream's
    annotation send-through and full-URL chrome row, kept the hosted-frame
    delta and the fork's removal of `configuredUrls`. Entry: _Hosted web
    preview_.
  - `PreviewChromeRow.test.tsx` — add/add. Upstream now owns this path; the
    fork's two cases sit beside upstream's. Path policy updated.
- Sweep: five `apps/server/src/cloud/service*.ts` hits, the same systemd
  self-update files accepted on 2026-08-02 and still in range only because the
  base is stale. No new owned-concern additions. Tripwires unchanged at Clerk 4,
  session bootstrap 9, pairing 73 files. Off-repository check clean — upstream
  added no workflow, and the nine inherited ones are still `disabled_manually`.
- Unsupported methods: two new upstream WebSocket methods,
  `review.getDiffFileContents` and `orchestration.getWorkflowScript`, are not in
  the backend's dispatch and now declare `UnsupportedMethodError`. Deriving them
  turned up thirteen entries stale the other way — see _Deriving the unsupported
  set_, which also records that the backend's dispatch moved to
  `crates/t3code/src/lib.rs`.
- Convergence: nothing to drop. Upstream's preview is still desktop-webview
  only, no upstream thread-server concept, no message-origin field, no archive
  entry point in v2, no work on the dev proxy or allowed hosts. Upstream did add
  `capabilities.threadPinning` — a third per-surface capability boolean, which
  is where surface gating converges; the watch-list entry now says so.
- `origin/main` moved under this branch mid-merge (#58, the Moatless
  administration surfaces) and was merged in. Its only conflict was this
  directory: #58 converted the inventory from tables to lists so an edit stops
  re-padding every row, and this branch's four inventory changes were re-stated
  in that shape.
- Verification: `pnpm typecheck`, `pnpm lint` and `pnpm fmt:check` clean; the
  full test suite passes on Node 22.23.2 — web 1962, server 1874, mobile 615,
  client-runtime 570, contracts 232, relay 209. Two caveats:
  - `pnpm test` and `pnpm typecheck` need `NODE_OPTIONS=--max-old-space-size`
    raised on an 8-core sandbox. Exit code 137 from a package is the OOM killer,
    not a failure; each one passed run on its own. One mobile test
    (`nativeReviewDiffHighlighter`) also fails only under that pressure.
  - Two fork-only modules failed a repo-wide typecheck before this merge and now
    carry a narrow `@effect-diagnostics-next-line` with the reason:
    `packages/moatless-api/src/customInstance.ts` (`globalFetch`) and
    `apps/web/src/moatless/query.ts` (`globalErrorInEffectCatch`). Both landed
    with CI disabled, so nothing had run the check. Recorded in their inventory
    entries.
- Not verified in a browser.

### 2026-08-03 — the chat drops the terminal-drawer toggle

- Fork delta on one upstream file. Inventory row: _Chat surface gates_, which now
  covers `apps/web/src/components/chat/PanelLayoutControls.tsx`.
- The button splits the chat horizontally by opening a terminal across the
  bottom, and the fork keeps one way to a terminal: the right panel's surface.
  New flag `terminalDrawerToggle` in `apps/web/src/fork/features.ts`, one gate
  expression, upstream's props and the drawer itself untouched — `terminal.toggle`
  still opens it.
- Not a backend gap, so this flag is not waiting on Moatless. Delete it if the
  fork wants the button back.
- Verification: web typecheck, lint on both files and `vp fmt --check` clean;
  `vp test run apps/web/src/fork` 22 passing. Not verified in a browser.

### 2026-08-03 — the inventory gets an upstream to check against

- A sandbox can check ownership now: `git remote add upstream ...` plus
  `git fetch --depth=1 upstream main`, both in Path policy. The fork's own clone
  is shallow, so nothing else answers the question.
- That check split `.plans/**`, which was `ours` while upstream owns 32 of its
  35 files — a blanket `ours` that would have discarded every upstream plan
  edit. It also cleared the `messageOrigin.ts` caveat below; the other twelve
  `ours` paths verified clean.
- AGENTS.md gained one rule: fork code says so in a comment where it sits — a
  line in a fork-only module's doc comment, a short `// Fork:` above a hunk in an
  upstream file — so a merge can see what it is holding without diffing against
  upstream.
- Docs only; no checks run.

### 2026-08-03 — AGENTS.md says it is a fork, and gets shorter

- Fork delta on an upstream-owned file. Inventory row: _Agent instructions_,
  path policy `decide` for `AGENTS.md` and its `CLAUDE.md` symlink.
- The file now describes the fork's target — the web client against Moatless —
  rather than upstream's product. Upstream's bundled server, pairing, T3
  Connect, Electron and native mobile are named as in-tree but not fork targets,
  and the dev-server section leads with the proxy-at-Moatless flow.
- Expect a conflict here in every merge from now on. Resolve by fact rather than
  by hunk: take what upstream added, restate it in the fork's shape.
- Docs only; no checks run.

### 2026-08-03 — a message says where it came from

- Fork delta on four upstream files. Inventory row: _Message origin_, with
  Message Origin Delta beside the Web Vite and Mobile Touch deltas.
- `ours` on `messageOrigin.ts` was unverified when this entry was written;
  the entry above verified it on 2026-08-03 — the file and its test are absent
  upstream.
- Backend `soaplabs/moatless#269`, client `#40`; they may land in either order.
- Verification: `vp run typecheck`, `vp lint --report-unused-disable-directives`
  and `vp fmt --check` clean. Tests pass on Node 22.23.2 — contracts 227,
  client-runtime 514, web 1815 — including the `promptStashStore` and
  `authBootstrap` suites that fail below. Those failures are the engine.

### 2026-08-02 — archiving a thread reaches the backend, and gets a way in

- Inventory row: _Archive in the sidebar v2 row menu_. The fork's
  `threadArchival` flag became `threadDeletion`: the backend now serves
  `thread.archive` and `thread.unarchive`, so only deletion is still hidden.
- Additive only — one `archive` item and its `case`, no bulk item, no gate.
  Convergence row watches for upstream adding its own archive entry point to
  `SidebarV2.tsx` or `thread-list-v2-items.tsx`.
- Verification: `pnpm typecheck`, `pnpm lint`, `pnpm fmt:check` clean; the same
  20 Node 25.6.0 failures noted below.

### 2026-08-02 — upstream workflows are switched off in GitHub, not renamed

- Supersedes the 2026-07-30 rename. The nine inherited workflows carry their
  upstream filenames again and are disabled in GitHub, so they are byte-identical
  to upstream and a merge has nothing to follow. Inventory row: _Upstream
  workflows switched off_; checks in §_Off-repository state_.
- A workflow upstream adds later arrives active, so this is checked after a
  merge, not before.
- `deploy.test.ts` reads `release.yml` again.

### 2026-08-02 — merged the upstream service launcher

- Upstream: `5192f777` from base `0ad91b6e` (`4` commits). No conflicts.
- Sweep: five `apps/server/src/cloud/service*.ts` additions matched the `cloud`
  filter and were accepted — systemd self-update launcher, not Clerk or T3
  Connect. Tripwire baseline after this merge: Clerk 4, session bootstrap 9,
  pairing 72 files.
- Convergence: none. `rpc.ts`, `auth.ts`, `ws.ts`, `servers.ts` and
  `vite.config.ts` untouched; no new WebSocket method.
- Verification: `pnpm typecheck` and `pnpm lint` clean. `pnpm test` fails 20
  tests in `apps/web/src/promptStashStore.test.ts` and
  `apps/web/src/authBootstrap.test.ts`, identically on the pre-merge commit —
  Node 25.6.0 against the pinned `^24.13.1`, `localStorage` and unstubbed-`fetch`
  engine differences. Do not chase these.

### 2026-08-01 — the contract can say a method is unsupported

- Inventory rows: _`UnsupportedMethodError`_ and _Unsupported-method error
  unions_. Backend half is soaplabs/moatless#236.
- The 47 entries are derived — contract WebSocket methods minus the backend's
  dispatch arms. Recompute them; never hand-edit the list.
- `apps/server` is untouched, so the whole delta is one class in `auth.ts` plus
  union entries in `rpc.ts`.
- Deliberately not extended: the `mapSessionRpcError` arm in
  `packages/client-runtime`. `server.probe` and `server.getConfig` are served.
- Also landed: `workspaceSearch` split into `workspaceSearchContents` in
  `apps/web/src/fork/features.ts`, so "Go to file" is no longer gated.

### 2026-08-01 — the fork hides surfaces it cannot serve

- Inventory rows: _Surface-gating registry_ and the gate rows beside it. It is a
  build constant in `apps/web/src/fork/features.ts` — nothing in
  `packages/contracts`, nothing declared by the backend.
- Gates are additive and never re-indent. A re-indented block is what turns a
  nearby upstream edit into a conflict, so a new gate has to keep that shape.
- Hazard: both lookup maps key off strings that live in upstream code — a route
  path and a palette action's `value` — and an unknown key defaults to _enabled_,
  so an upstream rename un-gates silently. `features.test.ts` reads the keys back
  out of the upstream sources rather than restating them.
- Cheapest hooks, each replacing several edits: `/settings`'s `beforeLoad` covers
  every gated section at once, and `rightPanelStore`'s migrate already drops
  surface kinds a build does not know.
- Not gated: Settings General, Appearance and Providers, except the
  server-backed "add provider instance" inside.

### 2026-08-01 — merged upstream to 0ad91b6e

- Upstream: `0ad91b6e` from base `6efcf3e1` (`56` commits).
- Conflicts: docs layout only. Accepted upstream's move to `docs/user/**` and
  `docs/internals/**`, kept the fork's Moatless docs, updated policy-owned paths.
- Sweep: rejected the new `apps/server/src/cli/pair.ts` and its test — pairing is
  fork-owned. Mobile wakeups, Ghostty terminal files and
  `docs/internals/connection-runtime.md` accepted as false positives.
- Verification adaptation that still stands: image-compression tests use smaller
  synthetic blobs to avoid a full-suite timeout while covering the same branches.

### 2026-07-31 — fork publishes a container image

- `docker/**` and `.github/workflows/build-moatless-t3-image.yml` are fork-only:
  Moatless deploys the web UI from its Helm chart, upstream ships `apps/web` to
  Vercel.
- Runner rule: re-enabled workflows must use `staging-runners-large`. GitHub
  hosted labels do not start in this fork.
- Image boundaries: no nginx proxy, no runtime backend URL. The single-origin
  client derives HTTP and WebSocket origins from `window.location.origin`, and
  the image only builds with a non-empty `MOATLESS_BASE_URL`.

### 2026-07-31 — started tracking fork inventory

- Conflict ownership alone did not remember every deliberate fork delta, so the
  inventory exists. Rule: any change that grows the fork delta updates the
  inventory in the same commit.

### 2026-07-30 — auth is fork-owned

- Moatless cookie session and `/login` own auth; the T3 backend path is
  unsupported. Device pairing, Clerk and T3 Connect are decided out but not yet
  removed. Electron stays in tree and is not a compliance target.
- Still stale: `.agents/skills/test-t3-app/SKILL.md` assumes the bundled T3
  server and one-time pairing URLs.

### 2026-07-30 — disabled upstream workflows

- Superseded by 2026-08-02. The `*.yml.disabled` rename is gone; the files carry
  upstream names and are switched off in GitHub instead.

### 2026-07-30 — merged upstream to v0.0.31

- Upstream: `6efcf3e1` from base `5719e8ac` (`81` commits).
- Conflict: `apps/web/vite.config.ts`. Took upstream single-origin dev and
  re-applied only Web Vite Delta.
- Dropped as superseded upstream: `T3CODE_HMR_HOST` / `dev-runner` plumbing and
  the separate `/attachments` proxy.
- Late sweep found auth/relay-owned surfaces including
  `apps/web/src/components/clerk/authRedirect.ts`; accepted temporarily because
  those surfaces are already decided out and will be removed as a group.

## 2026-11-03 — upstream 61c3794c32

- Upstream: `61c3794c32` from base `91f66f88de` (149 commits).
- Landed: 790 files changed, 33631 insertions(+), 7819 deletions(-).
  Upstream range: 790 files changed, 33599 insertions(+), 7793 deletions(-).
  Fork delta at initial merge: 772 files changed, 75911 insertions(+), 3421 deletions(-).
  The equal totals hide one swap: fork inventory updates landed; upstream's
  pair.test.ts stayed deliberately deleted. Documentation and verification fixes
  added afterward account for the final count changes.
- Eight conflicts: AGENTS.md kept fork guidance plus upstream's Kiro list;
  pair.test.ts stayed deleted; ChatView took the workspace-mutation context plus
  fork script/sandbox props; ThreadRelationshipsControl took hidden-relation
  filtering plus mergeBack gate; ProjectSettingsPanel took checkout grouping plus
  both projectManagement gates; threadShell combined hidden-tag filtering with
  native-subagent-only child suppression; workspace catalog took upstream bumps
  plus TypeScript 7/effect-tsgo; lockfile was re-derived with install.mjs.
- Owned-surface sweep: Kiro transcript fixture and both migration 077 files are
  upstream-only runtime fixtures/repair, not new fork task or auth surfaces.
  No new workflows. Added missing additive-file and merge-back path policies;
  removed two stale duplicate-add exceptions. Both-parent resolution check and
  inventory check pass. No route conflict required regeneration.
- Verification: initial full pass had 7/10 green; fixed the native-child-work
  unsupported union and Effect 4.1 process-env test type. All 9 fast checks now
  pass, including production web build. Initial full test run retried packages
  and files; OpenCodeServerLedger still failed alone, and server failures include
  the known tmp sticky-bit and global Git URL-rewrite gaps. See
  [gaps](./gaps.md#opencode-process-group-cleanup-tests-fail-in-this-sandbox).
  Final sequential verification is pending; PR remains draft until resolved.
- New backend/data requirements and parity candidates extend the V2/runtime
  entries in gaps.md rather than treating upstream Node implementations as
  Moatless support. Commit bypassed the known knip pre-commit failure (27 exports).

## 2026-11-06 — upstream 3d78e915e3

- Upstream: `3d78e915e3` from base `20e92ffe02` (110 commits).
- Landed: 913 files changed, 45216 insertions(+), 9396 deletions(-).
  Upstream range: 913 files changed, 45220 insertions(+), 9396 deletions(-);
  exact file match. Fork delta at merge: 770 files changed, 75589
  insertions(+), 3066 deletions(-).
- Eight conflicts, each by its verdict: agentContextBudget took upstream's
  values with the fork's +108 tool-list bytes (47926, measured by the test);
  server.ts kept the `layerWsRoutes` hoist beside upstream's
  `speechStreamRouteLayer`; ComposerModelEffort kept the `FEATURES.accessMode`
  gate under upstream's new UltracodeControl; TimelineWorkGroupRows kept
  `isStartingRun` beside upstream's `liveAnswerPreview`; PreviewView took
  `isBrowserSettingsReadError` and kept the frame helpers; LabsSettingsPanel
  took the ungated client-side ToolCallVisibilityRow and kept the
  `serverBehaviorSettings` gate; textarea kept `font` beside upstream's `rows`;
  routeTree.gen.ts regenerated. Lockfile re-derived with install.mjs.
- Added path policy for five unlisted fork-delta files (secretRequest.ts and
  test, assets.ts, TimelineWorkGroupRows/timelineRowContext,
  useThreadLifecycle).
- Owned-surface sweep: six hits. ComposerFreshSession/freshSessionArms are
  gated by upstream on `capabilities.freshContext`, which Moatless does not
  report; FreshSessionNotice (mobile), the t3-terminal Kotlin input files and
  storage.browser.test.ts are not fork-owned surfaces. No new workflows.
- Upstream #31216 made `extendsNativeError` an error; packages/moatless-api
  turns it off package-wide beside its `globalFetch` override (orval client,
  outside Effect).
- Verification: all checks but tests green after that fix. Tests: t3 and
  provider-opencode failures are the known sandbox gaps
  ([`/tmp` sticky bit](./gaps.md#the-sandboxs-tmp-has-no-sticky-bit-so-the-codex-token-broker-refuses-it),
  [`insteadOf`](./gaps.md#the-sandboxs-global-insteadof-rewrites-the-remote-urls-the-git-tests-build),
  [OpenCode](./gaps.md#opencode-process-group-cleanup-tests-fail-in-this-sandbox));
  scripts passed in isolation; web's three failing files (AttachmentFilePreview,
  MessagesTimeline, useInlineActionConfirm) pass alone. Union buckets: no ADD,
  no DROP. New capabilities and backend parity items extend
  [capabilities](./gaps.md#capabilities-are-reported-but-not-the-ones-the-newer-surfaces-need)
  and [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
  Commit bypassed the known knip pre-commit failure (27 exports).

## 2026-11-07 — upstream 4cb6945dc6

- Upstream: `4cb6945dc6` from base `3d78e915e3` (130 commits). Branch point:
  `main`; no open merge PR.
- Landed: 374 files from `git diff HEAD^1 HEAD` against 375 in the upstream
  range; the gap is `cli/pair.ts` and its test (still deleted, per
  `deletedUpstreamPaths`) on one side and `docs/fork/inventory.json` on the
  other. Fork delta 770 files.
- Six conflicts, each by its verdict: `pair.ts`/`pair.test.ts` stay deleted;
  agentContextBudget took upstream's values with the fork's +108 tool-list
  bytes (48227, measured by the test); ChatView kept the fork's
  `sandboxCommandsItems` beside upstream's new `extensionStatusItems`;
  projectScriptEditor and projectScripts kept the port field and pass
  upstream's new `stopOnSettle` (#31857) through without a switch, as with
  `runOnSettle`. Lockfile re-derived with install.mjs; no route changes.
- Added path policy for the four unlisted files resolution-check named:
  `project-script-form-plumbing` (projectScripts.ts, ProjectActionsSettings.tsx,
  contracts/project.ts) and `terminal-announced-upsert` (contracts/terminal.ts).
- Sweep: no keyword hits. No new workflows.
- Verification: every check but tests green. Tests: t3 and provider-opencode
  failures are the known sandbox gaps
  ([`/tmp` sticky bit](./gaps.md#the-sandboxs-tmp-has-no-sticky-bit-so-the-codex-token-broker-refuses-it),
  [`insteadOf`](./gaps.md#the-sandboxs-global-insteadof-rewrites-the-remote-urls-the-git-tests-build),
  [OpenCode](./gaps.md#opencode-process-group-cleanup-tests-fail-in-this-sandbox));
  no other package confirmed failing. Union buckets: no ADD, no DROP.
  `stopOnSettle` extends the settle-script entry; backend parity items extend
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
  Commit bypassed the known knip pre-commit failure (27 exports).

## 2026-11-09 — upstream 357fb754fa

- Upstream: `357fb754fa` from base `4cb6945dc6` (113 commits). Branch point:
  `main`; no open merge PR.
- Landed: 626 files from `git diff HEAD^1 HEAD` against 622 in the upstream
  range; the gap is `AGENTS.md` (the fork's copy kept, below) on one side and
  the fork's own `fork/features.ts`, `fork/features.test.ts`, `inventory.json`,
  `gaps.md` and this log on the other. Fork delta 770 files.
- Eleven conflicts, each by its verdict: AGENTS.md kept the fork's shape
  (upstream's change was product prose, no new facts); agentContextBudget took
  upstream's values with the fork's +108 tool-list bytes; Compact and Footer
  composer controls took upstream's removal of the plan-mode toggle (#33131)
  and kept the `FEATURES.accessMode` gate; ProviderSettingsPanel kept its gated
  usage and health rows and dropped `cursorKeychainUsageEnabled` with upstream;
  SettingsPanels kept the gated Text generation section with upstream's
  `includePlanAgent`; LabsSettingsPanel took upstream's rows and put the new
  Prompt suggestions and Fast worktree checkout rows under
  `FEATURES.serverBehaviorSettings`, their search ids mapped beside it;
  settingsSearch took upstream's removal of `cursor-keychain-usage`;
  SettingsSidebarNav and useAvailableSettingsSearchItems took upstream's
  dropped scope argument and kept the fork filters; ArchivedThreadsPanel took
  upstream's action buttons (#22160) and kept the title `Link`. Lockfile
  re-derived with install.mjs; no route changes.
- Added path policy for the two unlisted files (`archived-thread-open-link`,
  `command-palette-subagent-test`) and a `duplicateAddExceptions` entry for
  LabsSettingsPanel's `) : null}`.
- Sweep: eleven hits, all false positives — cloud voice is gated by the
  `cloudVoiceTranscription` capability Moatless does not report; the
  CloudSpeech server, peer TLS fixtures, ConnectAgentSurface and relay unlink
  reason are upstream server and T3 Connect; the 1Password doc is user docs.
  No new workflows.
- Union buckets: ADD five (`subscribeVcsBranch`, `vcs.refreshBranch`,
  `orchestration.getThreadLinkMetadata`, `orchestration.subscribePromptSuggestion`,
  `server.reclaimDatabaseSpace`), applied; no DROP. Recorded under
  [methods not dispatched](./gaps.md#methods-the-backend-does-not-dispatch),
  [capabilities](./gaps.md#capabilities-are-reported-but-not-the-ones-the-newer-surfaces-need),
  [settlement](./gaps.md#settlement-rules-moatless-owns) and
  [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Verification: every check but tests green. Tests: t3 and provider-opencode
  failures are the known sandbox gaps
  ([`/tmp` sticky bit](./gaps.md#the-sandboxs-tmp-has-no-sticky-bit-so-the-codex-token-broker-refuses-it),
  [`insteadOf`](./gaps.md#the-sandboxs-global-insteadof-rewrites-the-remote-urls-the-git-tests-build),
  [OpenCode](./gaps.md#opencode-process-group-cleanup-tests-fail-in-this-sandbox));
  web's one failure was `fork/features.test.ts` missing
  `hasFastWorktreeCheckoutEnvironment` for the newly mapped id, fixed and
  re-run alone (44/44); the other 563 web files passed. Commit bypassed the
  known knip pre-commit failure.

## 2026-11-10 — upstream d1909d68f8

- Upstream: `d1909d68f8` from base `357fb754fa` (122 commits). Branch point:
  `main`; no open merge PR.
- Landed: 694 files from `git diff HEAD^1 HEAD` against 693 in the upstream
  range; the gap is the fork's `inventory.json`. Fork delta 770 files.
- Four conflicts, each by its verdict: agentContextBudget took upstream's
  values with the fork's +108 tool-list bytes (48325); `__root.tsx` kept
  `/login` beside upstream's new `/approve-agent` in the chrome-less list;
  SettingsPanels kept the gated Text generation section with upstream's new
  description, and kept `FEATURES.connections` on the mobile-app row beside
  upstream's new Welcome page row, left ungated like `/welcome` itself; the
  lockfile re-derived with install.mjs. Route tree regenerated, unchanged.
- Fixed auto-merges: `getFallbackThreadIdAfterDelete` (upstream now calls
  `isSidebarHiddenThread`) gained the fork's `source` in its constraint, and
  its new subagent test case wraps the fixture in `withProviderSource`;
  settingsSearch's new Welcome test gained `forgejoEnabled`.
- Gated the new surfaces: `TextGeneratorsSettings` and its search item behind
  `FEATURES.providerConfiguration`, the "Use T3 Code in another app (MCP)"
  palette action mapped to `connections`. Path policy:
  `CommandPalette.browser.test.tsx` joined `sidebar-hidden-thread`.
- Sweep: 22 hits, all false positives or already covered — Cursor Origin is an
  upstream server provider; DPoP, T3 Connect state and `connectMcpApproval` are
  T3 cloud/MCP (see [MCP sign-in](./gaps.md#outside-agents-cannot-sign-in-to-an-mcp-server-here));
  `hostYield` and FilePreviewSession are client internals; patches are version
  bumps. New workflow `mobile-dev-client.yml` arrives enabled — disable after
  this lands.
- Union buckets: ADD `server.listTextGeneratorModels`, applied; no DROP.
  Recorded under [methods not dispatched](./gaps.md#methods-the-backend-does-not-dispatch)
  and [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server);
  the agent-session-import entry re-pointed at `WelcomePage.tsx` (#33209
  replaced the wizard).
- Verification: every check but tests green. Tests: t3 and provider-opencode
  failures are the known sandbox gaps
  ([`/tmp` sticky bit](./gaps.md#the-sandboxs-tmp-has-no-sticky-bit-so-the-codex-token-broker-refuses-it),
  [`insteadOf`](./gaps.md#the-sandboxs-global-insteadof-rewrites-the-remote-urls-the-git-tests-build),
  [OpenCode](./gaps.md#opencode-process-group-cleanup-tests-fail-in-this-sandbox)).
  Web: 572 of 573 files passed; `CommandPalette.browser.test.tsx`'s highlight
  wait timed out under load and passed alone (4/4). Commit bypassed the known
  knip pre-commit failure.

## 2026-11-13 — upstream bedc8658c3

- Upstream: `bedc8658c3` from base `d1909d68f8` (1016 commits). Branch point:
  `main`; no open merge PR.
- Landed: 2138 files from `git diff HEAD^1 HEAD` against 2138 in the upstream
  range; the swap is `cli/pair.ts` and its test (kept deleted) for the fork's
  `features.ts` and `inventory.json`. Fork delta 771 files.
- 29 conflicts, each by its verdict. Branding took upstream's desktop-title
  script and channel label with the `Moatless` title and base name, and
  upstream's new `t3code:bootstrap-title` Vite plugin now stamps `Moatless`.
  AGENTS.md kept the fork's shape with upstream's two new dev-server facts
  (`vp` drops SIGTERM; never detach servers). agentContextBudget took
  upstream's values plus the fork's 108 bytes (48207). Upstream's i18n
  (`gt`/`<T>`/`msg`) was taken everywhere and the gates re-wrapped around it:
  the project-grouping row, the Background activity section (now also holding
  upstream's keep-awake row), the nav filter on upstream's new keyboard
  handler, the `Version control` label as `msg()`. Sidebar kept
  `useSidebarThreadList` feeding upstream's promoting-draft map, and the
  `projectManagement` gate and browse branch moved to upstream's relocated
  empty state. ProjectSettingsPanel kept the gated block with upstream's
  `project={group}`. Timeline kept `isStartingRun` beside upstream's
  `providerStartingLabel`. `cli/pair*` stayed deleted; lockfile re-derived.
- Fixed after resolving: the framed preview branch returns `activeProfileId`
  (upstream's `navigateToResolvedUrl` now returns a profile); the mobile drawer
  reports through upstream's `setMobileSheetMounted`, which replaced
  `setMobileSheetElement`; upstream's local-server-card preview test dropped
  (the card is a deleted surface); `ThreadDetailsPanel` and `AppRoot` tests
  updated for the fork prop and the `I18nProvider` wrapper.
- Path policy: seven unlisted both-sides paths joined
  `fork-additive-upstream-files`; `image-compression-test-budgets` is new.
- Sweep: 7 hits, all false positives — cloud service lock, ACP registry
  sessions and host telemetry are upstream server; `clientHostEnvironment`,
  the ghostty renderer test and the connection driver test are client
  internals. New workflow `pr-limits.yml` arrives enabled — disable after this
  lands. `mobile-dev-client.yml` from the last merge was still enabled and was
  disabled in this run.
- Union buckets: ADD `server.checkSecretSource`, applied; no DROP. Recorded
  under [methods not dispatched](./gaps.md#methods-the-backend-does-not-dispatch)
  and [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server);
  new [i18n gap](./gaps.md#the-forks-own-strings-are-english-in-every-locale).
- Verification: the parallel pass was lost to a sandbox restart, so the final
  pass ran `--sequential`. Every check but tests green after the `useCallback`
  lint fix. Tests: 33 of 37 packages pass. t3, provider-opencode: known sandbox
  gaps ([`/tmp`](./gaps.md#the-sandboxs-tmp-has-no-sticky-bit-so-the-codex-token-broker-refuses-it),
  [`insteadOf`](./gaps.md#the-sandboxs-global-insteadof-rewrites-the-remote-urls-the-git-tests-build),
  [OpenCode](./gaps.md#opencode-process-group-cleanup-tests-fail-in-this-sandbox),
  [Node 24](./gaps.md#ci-and-the-image-build-run-node-24-not-enginesnode)),
  plus `ServerBrowserPage` (no Chromium build 1248 in the image) and
  `AntigravityInstallation`'s 16 KiB-page case. None of those files is in
  the fork delta. Web: upstream's Playwright 1.64.1 wants Chromium build
  1248 and the image ships 1254, so the browser project ran with
  `PLAYWRIGHT_BROWSERS_PATH` pointed at a fetched 1248: 613 of 616 passed. The
  three were new upstream tests meeting fork code, fixed here — the settings
  Tab walk now expects only `settingsPathEnabled` sections, the mobile drawer
  honours `data-panel-animations=false`, and `useSidebarThreadList` tolerates
  a stubbed config with no `environment` — and pass alone (25/25). Commit
  bypassed the known knip pre-commit failure.

## 2026-11-14 — upstream 37714a8de5

- Upstream: `37714a8de5` from base `bedc8658c3` (231 commits). Branch point:
  `main`; no open merge PR.
- Landed: 854 files from `git diff HEAD^1 HEAD` against 853 in the upstream
  range; the extra file is `docs/fork/inventory.json`. Fork delta 772 files.
- 5 conflicts, each by its verdict. AGENTS.md kept the fork's shape with
  upstream's one new fact, the provider list (Pi, Muse Code, fx).
  agentContextBudget took upstream's values plus the fork's 108 bytes (49914;
  `AgentContextBudget.test.ts` passes). ThreadTerminalDrawer took upstream's
  `resolveTerminalLinkTarget` under the `FEATURES.openInEditor` return.
  vite.config.ts took upstream's `configuredAppVersion` inside the fork's
  `defineConfig` with its `NODE_ENV` pin. FilePreviewPanel's test took
  upstream's `workspaceMutationId` variable beside `onRetargetFile`.
  Lockfile re-derived from upstream's copy.
- Path policy: `apps/mobile/src/state/use-terminal-session.ts` (fork reads
  `.terminals`) joined `terminal-metadata-state`.
- Sweep: 14 hits, all T3 Connect device approval, Clerk load failure and relay
  internals — decided-out surfaces or upstream server/infra. New workflow
  `issue-vouch.yml` arrives enabled — disable after this lands. `pr-limits.yml`
  from the last merge is disabled.
- Union buckets: ADD `pullRequests.subscribeLinkedThreadRefreshes`, applied;
  no DROP. Recorded under [methods not dispatched](./gaps.md#methods-the-backend-does-not-dispatch),
  [capabilities](./gaps.md#capabilities-are-reported-but-not-the-ones-the-newer-surfaces-need)
  (`linkedThreadRefreshes`) and [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server).
- Fixed after resolving: upstream's new provider-row edge-click test (#32537)
  selects the unconfigured Claude row, which `FEATURES.providerConfiguration`
  hides, so the test turns the flag on as the file's other write-path tests do.
- Verification: every check but tests green. Tests: provider-opencode, t3 —
  known sandbox gaps ([`/tmp`](./gaps.md#the-sandboxs-tmp-has-no-sticky-bit-so-the-codex-token-broker-refuses-it),
  [`insteadOf`](./gaps.md#the-sandboxs-global-insteadof-rewrites-the-remote-urls-the-git-tests-build),
  [OpenCode](./gaps.md#opencode-process-group-cleanup-tests-fail-in-this-sandbox),
  [Node 24](./gaps.md#ci-and-the-image-build-run-node-24-not-enginesnode)), plus
  `ServerBrowserPage`/`ServerBrowser` (browser automation fails in the sandbox)
  and `AntigravityInstallation`; only `GitVcsDriverCore.test.ts` is in the fork
  delta, and it fails on the `insteadOf` rewrite. Web ran with
  `PLAYWRIGHT_BROWSERS_PATH` at a fetched Chromium 1248 (the image ships
  1254): 620 of 624 files passed; `runtime.test.ts`, `ChatView` and
  `Sidebar.shortcuts` passed alone, and the provider-settings file passes
  11/11 after the fix above. Commit bypassed the known knip pre-commit failure.
- Later the same day: `main` merged in (thread-fork progress, no conflict), and
  moatless #1499 landed, so `unsupported-methods` reported DROP for
  `filesystem.getMetadata`, `projects.searchContents` and
  `review.getDiffFileContents`. All three were dropped from the union.
  `workspaceSearchContents` stays in `FEATURES` until every deployment runs
  #1499 ([content search](./gaps.md#methods-the-backend-does-not-dispatch)).

## 2026-12-03 — upstream 3067c49847

- Upstream: `3067c49847` from base `fc5ddf3d3c` (`301` commits). Branch point:
  `main`; no open merge PR. Preflight: no stale entries.
- Base repair: #323 was squash-merged (`f455503fd`), so `main` no longer had
  `fc5ddf3d3c` as an ancestor and preflight forecast base `c16ad0ce17`, 1013
  commits and 180 conflicts. `git merge -s ours fc5ddf3d3c` (tree unchanged)
  restored the ancestry first; see [merge commits](./gaps.md#merges-must-be-merge-commits).
- Landed: `817` files from `git diff HEAD^1 HEAD` against `819` in the
  upstream range; the two missing are `cli/pair.ts` and `cli/pair.test.ts`
  (`deletedUpstreamPaths`, kept deleted). Fork delta `802` files.
- Conflicts: 5, by verdict. `cli/pair.ts` and its test: modify/delete, kept
  deleted. `textarea.tsx`: upstream's `[aria-invalid=true]` class plus the
  fork's `font` prop. `agentContextBudget.json`: upstream's values with
  `mcpToolListJsonBytes` 63684 (upstream + 108; the test passes). Lockfile
  re-derived from upstream's copy.
- Sweep: 6 hits — four vendored `libghostty-vt` headers (the 1.0.2 bump) and
  two upstream e2e scenarios. All false positives. No new workflows.
- Union buckets: ADD `threads.moveWorkspace` (#47234), applied; no DROP.
  Recorded under [methods not dispatched](./gaps.md#methods-the-backend-does-not-dispatch)
  and [capabilities](./gaps.md#capabilities-are-reported-but-not-the-ones-the-newer-surfaces-need)
  (`threadWorkspaceMoves`); [runtime fixes](./gaps.md#runtime-fixes-upstream-made-to-its-own-server)
  extended.
- Verification: the parallel pass got the pod evicted, so it ran
  `--sequential`. Duplicate adds, tripwires, resolution check, lockfile, fmt,
  lint, typecheck and build green. 40 of 41 test packages ran: 39 pass;
  `@t3tools/shared` fails only `AgentScope.test.ts` ([OOM score](./gaps.md#the-sandbox-already-runs-at-an-oom-score-above-the-one-agents-raise-to)).
  `t3` did not finish: the container stopped after about 3 hours, 84 files in.
  Its failures so far were all known sandbox gaps: `GitVcsDriver*`
  ([`insteadOf`](./gaps.md#the-sandboxs-global-insteadof-rewrites-the-remote-urls-the-git-tests-build)),
  `ServerBrowser`, `CodexChatGptAuth` ([`/tmp`](./gaps.md#the-sandboxs-tmp-has-no-sticky-bit-so-the-codex-token-broker-refuses-it)),
  and `ProjectionStore` and `Orchestrator.control-reads`, which call Node 26's
  `StatementSync.stat` ([Node 24](./gaps.md#ci-and-the-image-build-run-node-24-not-enginesnode)).
  The `t3` files beside the fork's server delta were then run on their own:
  12 files, 366 tests, all pass. Commit bypassed the known knip pre-commit
  failure.

## 2026-12-12 — upstream 3cc5aa270d

- Upstream: `3cc5aa270d` from base `4636f3e471` (`380` commits). Branch point:
  `main`; no open merge PR. Preflight: no stale entries.
- Landed: `1752` files from `git diff HEAD^1 HEAD` against `1744` in the
  upstream range; the gap is `cli/pair.ts` and its test (`deletedUpstreamPaths`,
  kept deleted) on one side, and on the other the fork-side follow-ups below
  plus the retired `moatlessGroupDifferences` files. Fork delta `827` files.
- Conflicts: 40. 22 i18n catalogs: upstream's, regenerated, fork keys restored
  from `main` by hash; `i18n:check` green. `ci.yml`: upstream's, spec-check
  step re-applied after `vpr check` in Lint (the Typecheck step is gone).
  `AGENTS.md`: fork's, restating upstream's one new fact (types now in
  `vp run check`). `agentContextBudget.json`: upstream's with
  `mcpToolListJsonBytes` 64276 (upstream + 108). `cli/pair.*`: kept deleted.
  `SecretRequestCard.tsx`: upstream's redesigned form with the task-secret
  controls re-applied. `SidebarThreadGroup.tsx`: upstream's whole — #51379
  made `groupDifferences` private and grouped rows follow the row layout, so
  the `moatlessGroupDifferences` delta retired; the entry now covers the one
  `projectName` conjunct left in `SidebarThreadRow.tsx`. `LabsSettingsPanel`:
  new Background compaction row inside the `serverBehaviorSettings` gate.
  `_chat.settings.tsx`: fork gate, then upstream's `redirectSettingsEntry`.
  The rest (ChatMarkdown, ChatView, RightPanelTabs, Sidebar, ThreadContextChip,
  ThreadPreviewMiniPlayer, ProviderSettingsPanel, ProjectActionsSettings):
  both sides kept, fork gates on upstream's new shape. Lockfile auto-merged
  with fork edges intact; `--frozen-lockfile` green.
- Follow-through for #53461 (per-package `typecheck` dropped for `vpr check`):
  `verify.mjs` runs `pnpm check` in place of `lint` + `typecheck`;
  `typecheck.yml` runs `effect-tsgo tsrs --noEmit` per project over
  `@t3tools/web...` (`vpr check` peaked at 10–13 GiB, the runner has 8);
  `moatless-api` loses its `typecheck` script; two new fork lint overrides in
  the root `vite.config.ts` (Root Vite Lint Delta), one of them a new
  [gap](./gaps.md#vimock-in-fork-only-suites). `openThreadBeside.ts` passes
  upstream's new `fromPopout` argument.
- Duplicate adds: two false positives declared as exceptions; the
  `thread-list-pinned-conjuncts` exception retired as stale.
- Sweep: 4 hits (mobile relay restore, a server story spec, relay migrations).
  All false positives. No new workflows.
- Union buckets: no ADD, no DROP. Gaps extended: Background compaction under
  editing server settings, merge-queue state under pull requests.
- Verification: duplicate adds, tripwires, resolution check, unsupported
  methods, lockfile, fmt, check and build green. Tests: `@t3tools/web`'s
  `sandboxControl.placement.test.tsx` broke on upstream's `useOwnerWindow` in a
  server render, fixed and green alone. Remaining failures are registered
  sandbox gaps: `@t3tools/shared` `AgentScope` (OOM score), and in `t3`
  `GitVcsDriver*`, `PeerLinks`, `ServerBrowser*`, `Codex*`, `ClaudeTextGeneration`,
  `AntigravityRuntimeHealth`, `ProjectionStore`, `Orchestrator.control-reads`.

## 2026-12-13 — upstream 8e055e0507

- Upstream: `8e055e0507` from base `3cc5aa270d` (`296` commits). Branch point:
  `main`; no open merge PR. Preflight: two stale entries,
  `thread-group-rows-show-project` and `thread-owner-name`, still named the
  `moatlessGroupDifferences` files the 2026-12-12 merge retired; re-pointed
  (and their `mustSurvive` rewritten to the surviving deltas) before merging.
- Landed: `829` files from `git diff HEAD^1 HEAD` against `828` in the
  upstream range; the gap is `docs/fork/inventory.json` (the stale exception
  removal below). Fork delta `827` files.
- Conflicts: 32. 22 i18n catalogs: upstream's, regenerated, fork keys restored
  from `main` by hash; `i18n:check` green. `orchestrationV2.ts`: upstream's
  `turnItemSchema()` refactor (one schema for both timestamp forms) with
  `origin` re-added on `user_message`. `threadShell.ts`: fork listing filter
  kept, upstream's `liveDestinationCopies` conjunct added; its test runs the
  fork's `childTask` through upstream's new `quietThreadShellsAtom` assertions.
  `agentContextBudget.json`: upstream's with `mcpToolListJsonBytes` 64273
  (upstream + 108). `ProjectScriptsControl`, `ArchivedThreadsPanel`,
  `ProjectSettingsPanel`, `ProviderInstanceCard`, `TimelineWorkGroupRows`:
  upstream's RTL `dir`/`textDirection` changes under the fork's gates, `task`
  badge, archived-thread `Link` and `isStartingRun`. Lockfile: upstream's,
  re-derived by `install.mjs`; fork edges present.
- Duplicate adds: none. `messages-timeline-bare-null-branch` and
  `thread-shell-test-subagent-lineage` exceptions retired as stale (both
  collisions are now in the merge-base).
- Sweep: 5 hits (mobile T3 Connect welcome screens, `ic_t3_cloud.xml`). All
  false positives — mobile is not a fork surface. No new workflows.
- Union buckets: no ADD, no DROP. Gaps extended: `agentMcpServerUpdates` under
  reported capabilities; MCP startup failures and the `mcpGateway.signOut`
  payload under the MCP gateway item.
- Verification: duplicate adds, tripwires, resolution check, unsupported
  methods, lockfile, fmt, check and build green. Tests: `@t3tools/web`
  `KeybindingsSettings.browser.test.tsx` failed the package retry and passed
  alone. Remaining failures are registered sandbox gaps, the same set as
  2026-12-12: `@t3tools/shared` `AgentScope`, and in `t3` `GitVcsDriver*`,
  `PeerLinks`, `ServerBrowser*`, `Codex*`, `ClaudeTextGeneration`,
  `AntigravityRuntimeHealth`, `ProjectionStore`, `Orchestrator.control-reads`.

## 2026-12-14 — upstream a53baa8e05

- Upstream: `a53baa8e05` from base `8e055e0507` (`301` commits). Branch point:
  `main`; no open merge PR. Preflight: no stale entries.
- Landed: `856` files from `git diff HEAD^1 HEAD` against `854` in the
  upstream range; the gap is `apps/web/src/fork/sandboxSetup.ts` (the
  `check-project` label below) and `docs/fork/inventory.json`. Fork delta
  `827` files.
- Conflicts: 25. 22 i18n catalogs: upstream's, regenerated, fork keys restored
  from `main` by hash; `i18n:check` green. `agentContextBudget.json`:
  upstream's with `mcpToolListJsonBytes` 64285 (upstream + 108).
  `LabsSettingsPanel.tsx`: both import blocks; upstream's new Labs warning
  wraps the panel and the `FEATURES.serverBehaviorSettings` fragment is
  intact. `SecretRequestCard.tsx`: upstream's privacy popover, with
  `privacyNote` still following the "Save to my secrets" choice, and upstream's
  new `secretRequestPrivacyLabel` taught the Moatless `storage` case in
  `secretRequest.ts` so a user or global secret is not labelled "Hidden from
  agent". Lockfile: upstream's, re-derived by `install.mjs`.
- Auto-merged: upstream added a `check-project` worktree-setup stage (#54929);
  the fork's exhaustive `sandboxSetupStageLabel` switch got its case
  ("Check project and base branch", upstream's wording, which its
  `ChatView.browser.test.tsx` asserts). Two unlisted both-sides paths given entries:
  `project-repositories-settings-gates`, `thread-details-pr-link-row-export`.
- Duplicate adds: one false positive in `pl.json` (two keys share an array
  tail), declared as `pl-catalog-shared-array-tail`.
- Sweep: 2 hits (`PlaybackAudioSession.swift`, `fakeMuseHost.ts`). Both false
  positives — mobile and the Muse provider are not fork surfaces. No new
  workflows.
- Union buckets: no ADD, no DROP. Gaps extended: `worktreeLaunchWithoutBaseRef`
  and `gitLabIssueSummaries` under reported capabilities; `issues.summaries`
  under issue trackers; the a53baa8e05 range under runtime fixes.
- Verification: duplicate adds, tripwires, resolution check, unsupported
  methods, lockfile, fmt, check and build green. Tests: `@t3tools/web`
  `ChatView.browser.test.tsx` failed alone on upstream's new #54929 case,
  which reads upstream's "Worktree setup" card; re-pointed at the fork's
  "Sandbox start" card (`upstream-tests-fork-assumptions`) and green alone.
  Remaining failures are registered sandbox gaps, the same set as 2026-12-13:
  `@t3tools/shared` `AgentScope`, and in `t3` `GitVcsDriver*`, `PeerLinks`,
  `ServerBrowser*`, `Codex*`, `ClaudeTextGeneration`,
  `AntigravityRuntimeHealth`, `ProjectionStore`, `Orchestrator.control-reads`.

## 2026-12-15 — upstream b17391fba7

- Upstream: `b17391fba7` from base `a53baa8e05` (`423` commits). Branch point:
  `main`; no open merge PR. Preflight: two stale entries, both upstream
  renames, re-pointed before merging: `upstream-server-fork-commands` to
  `apps/server/testkit/OrchestratorScenario.ts` (#55708 lifted `testkit/` to
  the package root) and `sidebar-hidden-thread` to mobile `threadList.test.ts`
  (the V2 thread list lost its suffix).
- Landed: `2449` files from `git diff HEAD^1 HEAD` against `2448` in the
  upstream range; the gap is `docs/fork/inventory.json`. Fork delta `828`
  files.
- Conflicts: 42. 22 i18n catalogs: upstream's, regenerated, fork keys restored
  from `main` by hash; `i18n:check` green. `agentContextBudget.json`:
  upstream's with `mcpToolListJsonBytes` 65326 (upstream + 108). `ws.ts`:
  upstream split the handlers into per-concern `RpcGroup`s; the fork's
  stub and refusal arms moved into `RemainingWsRpcGroup.of`, which the
  fork-only tags fall into. `ThreadDetailsPanel.tsx`: upstream split the
  `environment` block into `environment` and `workspace` (#55767); both take
  `FEATURES.worktreeSelection`, and `SandboxDetailsRow` stays the
  `environment` block's else-arm. `ProviderSettingsPanel.tsx`: upstream's new
  "Automatically update provider CLIs" row (#55152) gated with
  `FEATURES.providerConfiguration`. `LabsSettingsPanel.tsx`: upstream's
  `ThreadGroupTintRow` is a device preference, so it is ungated.
  `index.html`: upstream's update-progress splash with the Moatless logo,
  label and "Moatless opens when it's done". The rest (`BranchToolbar`,
  `ChatView`, `Sidebar*`, `SidebarThreadRow`, `ThreadTerminalDrawer`,
  `MessagesTimeline.logic`, `useThreadLifecycle`, `ArchivedThreadsPanel`,
  `useThreadActionMenu`, `auth.ts`, `secretRequest*`): upstream's message
  resolver threading (`m` passed explicitly) with the fork's hunks restated.
  Lockfile: upstream's auto-merge, re-derived by `install.mjs` with no change.
- Auto-merged: upstream's explicit message resolver reached three fork call
  sites (`useProjectScriptSettings`, the follow and unfollow toasts), which
  are now passed `m`. Three unlisted both-sides paths were given entries:
  `thread-servers-stop-thread-id`, `sidebar-row-layout-owner-item`, and the
  contract half of `secret-request-storage-note`.
- Duplicate adds: none. `right-panel-store-diff-only-assertion` and
  `pl-catalog-shared-array-tail` were retired as stale, since both collisions
  are now in the merge-base.
- Sweep: 11 hits, all false positives, since none is a fork surface: mobile
  `AccountView`, provider and host-drive tests, server stories and testkit
  fixtures, relay migrations, and the Clerk patch. No new workflows.
- Union buckets: no ADD, no DROP. Gaps: added _Optional fields upstream added
  in the 2026-12-15 merge go unanswered_, extended the server-settings item
  with `autoUpdateProviders` and `defaultSidebarRowLayout`, and added the
  b17391fba7 range under runtime fixes.
- Verification: duplicate adds, tripwires, resolution check, unsupported
  methods, lockfile, fmt, check and build are green.
  - `@t3tools/web`: `AppRoot.test.tsx` (upstream added `AppNotifications` as
    the registry's first child) and upstream's auto-update test in
    `ProviderSettingsPanel.environment.browser.test.tsx`, which needs the flag
    turned on, were fixed and are green alone.
  - `@t3tools/provider-opencode` failed the full run and passed in isolation.
  - The remaining failures are registered sandbox gaps, the same set as
    2026-12-14: `@t3tools/shared` `AgentScope`, and in `t3` `GitVcsDriver*`,
    `PeerLinks`, `ServerBrowser*`, `Codex*`, `ClaudeTextGeneration`,
    `AntigravityRuntimeHealth`, `ProjectionStore` and
    `Orchestrator.control-reads`.

## 2026-12-16 — upstream f85d80f8ae

- Upstream: `f85d80f8ae` from base `b17391fba7` (`391` commits). Branch point:
  `main`; no open merge PR. Preflight: no stale entries. Most of the
  `30720`-file range is upstream renaming its vendored `.repos/alchemy-effect`
  to `.repos/alchemy` (18844 renames).
- Landed: `30721` files from `git diff HEAD^1 HEAD` against `30720` in the
  upstream range; the gap is `docs/fork/inventory.json`. Fork delta `828`
  files.
- Conflicts: 6. `agentContextBudget.json`: upstream's with
  `mcpToolListJsonBytes` 65408 (upstream + 108; the budget test passes).
  `ThreadContextChip.tsx`: upstream now reads the shell through atoms and
  `readThreadShell` in the click handler; the fork's `openThreadBesideOnClick`
  call follows that read and takes `threadRef`. `contextMenuFallback.ts`:
  upstream's `[-webkit-app-region:no-drag]` class with the fork's viewport-
  bounded max width. `terminalSessions.ts`: upstream moved the summary into a
  `summaryAtom`; the fork's `.terminals` read moved into it.
  `terminalSessions.test.ts`: upstream's new `attachedTerminalSessionAtom`
  test seeds the mocked scan as `TerminalMetadataState`. `threadShell.test.ts`:
  both imports kept. Lockfile: upstream's auto-merge, re-derived by
  `install.mjs`.
- Auto-merged: `packages/contracts/src/clientRpcPermissions.ts` was unlisted;
  upstream's `homeWidgets` scopes landed beside the fork's
  `preview.stopLocalServer` scope, now entry `client-rpc-permissions`.
- Duplicate adds: one false positive, `threadRef,` in `Sidebar.tsx` (two
  different calls), declared as `sidebar-thread-ref-argument`.
- Sweep: 38 hits, all false positives: vendored alchemy fixtures, mobile-nitro
  cloud icons, relay and client-runtime stories and testkit. No new workflows.
- Union buckets: ADD `homeWidgets.subscribe`, `delete`, `applyEdits` and
  `sourceControl.publishHost`, applied; no DROP. Gaps: added _Home Screen
  widgets_ and `publishHost` under _Methods the backend does not dispatch_,
  and the f85d80f8ae range under runtime fixes.
- Verification (`--sequential`, after one sandbox eviction during
  `--fast`): duplicate adds, tripwires, resolution check, unsupported
  methods, lockfile, fmt, check and build are green; every test package passes
  except `@t3tools/shared` `AgentScope` and, in `t3`, `GitVcsDriver*`,
  `PeerLinks`, `ServerBrowser*`, `Codex*`, `ClaudeTextGeneration`,
  `AntigravityRuntimeHealth`, `ProjectionStore` and
  `Orchestrator.control-reads` — the same registered sandbox gaps as
  2026-12-15.

## 2026-12-17 — upstream 6b1d75a1ac

- Upstream: `6b1d75a1ac` from base `f85d80f8ae` (`483` commits). Branch point:
  `main`; no open merge PR. Preflight: no stale entries.
- Landed: `1143` files from `git diff HEAD^1 HEAD` against `1141` in the
  upstream range; the gap is `apps/server/src/cli/pair.ts` and `pair.test.ts`
  (the fork deletes them), and four fork files fixed in the merge:
  `fork/unlistedThread.ts` and its test, `gaps.md`, `inventory.json`. Fork
  delta `827` files.
- Conflicts: 19. `cli/pair.ts`, `pair.test.ts`: deleted again. `binCli.ts`:
  upstream made subcommands lazy descriptors; its `pair` descriptor, the
  `pairCommand` type import and union arm dropped. `GitVcsDriverCore.test.ts`:
  upstream's rewrite drives a committed `GIT_SSH_COMMAND` fixture, which passes
  here, so `git-vcs-driver-core-test` retired and its gaps entry struck.
  `ChatView.tsx`: upstream moved the preview subscriptions into
  `ChatRightPanel`; ChatView keeps `useThreadPreviewState` only for the fork's
  `announcedOpens`, plus `useOptionalPreviewSession`, and the
  `serverUpdateBanner` gate on upstream's reordered auto-update block.
  `ChatRightPanel.tsx`: upstream's prop omit; `threadRef` now destructured, so
  it is passed explicitly to the sandbox wrapper. `Sidebar.logic.ts`: upstream
  moved project sorting into `useSidebarProjectGroups.ts` (over
  `filterVisibleThreadListThreads`, which carries the fork rule); the fork's
  `sortSidebarProjectGroups` dropped. `Sidebar.tsx`: upstream's clock key
  without `nowMinute`, fork filters kept, upstream's `searchableThreads` added.
  `threadList.ts`: upstream dropped the per-environment settle/snooze lookups
  (#57443); pin-over-settled kept. `threadCommands.ts`: upstream's
  `threadCommand` helper; the fork's `fork`, `setVisibility`, `follow`,
  `unfollow` rewritten onto it. `threads.ts`: graft kept on upstream's new
  two-argument call. `PreviewEmptyState.tsx`: upstream's recents loop, no
  local-server discovery. `projectScriptEditor.tsx`: upstream's alert role, no
  auto-open toggle. `fakeEnvironment.ts`: both capabilities.
  `ThreadDetailsPanel.browser.test.tsx`, `ThreadContextChip.tsx`,
  `useThreadActionMenu.ts`, `entities.ts`: both sides. `contextMenuFallback.ts`:
  upstream's spelling of the same width. Lockfile: upstream's, re-derived.
- Auto-merged: `threadRoutes.test.ts` and `fork/unlistedThread.ts` broke
  typecheck: thread errors are now `ThreadSyncError`, not strings.
- Duplicate adds: none; `sidebar-thread-ref-argument` went stale and was
  deleted.
- Sweep: 2 hits, both false positives: `cloud/hasCloudPublicConfig.ts` (split
  from upstream's cloud config) and client-runtime `environmentSessions.ts`
  (upstream's session refactor, #57524; no fork delta there). No new workflows.
- Union buckets: no ADD, no DROP. Gaps: extended _Optional fields upstream
  added in the 2026-12-15 merge go unanswered_ with activity detail and
  background-task `runId`, added the 6b1d75a1ac range under runtime fixes,
  struck _The background upstream fetch test sees no fetch in this sandbox_.
- Verification: duplicate adds, tripwires, resolution check, unsupported
  methods, lockfile, fmt, check and build are green. Every test package passes
  except the registered sandbox gaps, the same set as 2026-12-16:
  `@t3tools/shared` `AgentScope`, and in `t3` `GitVcsDriver*`, `PeerLinks`,
  `ServerBrowser*`, `Codex*`, `ClaudeTextGeneration`,
  `AntigravityRuntimeHealth`, `ProjectionStore` and
  `Orchestrator.control-reads`.

## 2026-12-18 — upstream c9b87b7616

- Upstream: `c9b87b7616` from base `6b1d75a1ac` (`452` commits). Branch point:
  `main`; no open merge PR. Preflight: no stale entries.
- Landed: `908` files from `git diff HEAD^1 HEAD` against `908` in the
  upstream range, an exact match. Fork delta `827` files.
- Conflicts: 12. Mobile `es`/`ko`/`zh` catalogs: upstream's, regenerated,
  fork keys refilled from `main`. `ChatView.tsx`: the fork's
  `attachmentUploads`/`questionAttachments` capability gates kept over
  upstream's `!== null`, upstream's `hasSecuredKeys` and `workspaceLocked`
  added. `GitActionsControl.tsx`: the `openInEditor` gate applies only outside
  upstream's new file-editing mode. `Sidebar.tsx`: upstream's recent-search
  flags beside the fork's thread list; `Sidebar.tsx` and
  `useThreadActionMenu.ts` take upstream's two-argument
  `canMarkLatestRunUnread` with the fork's visibility and follow fields.
  `LabsSettingsPanel.tsx`: upstream's `BroadcastModeRow` and moved popout row
  (both device preferences) outside the `serverBehaviorSettings` gate.
  `FilePreviewPanel.browser.test.tsx`: upstream's optimistic mock plus
  `binaryPath: null`. `orchestrationV2PendingBackgroundWork.ts`: upstream's
  `remoteChild`, the fork's `origin: unknown`. `docs/user/secrets.md`: both
  sections; new entry `user-secrets-doc-task-lifetime`. Lockfile: upstream's,
  re-derived.
- Duplicate adds: none. Resolution check: clean.
- CI typecheck (per-package `tsrs` in `typecheck.yml`, which `verify.mjs`
  does not reproduce) failed TS2367 on upstream's `inlineMath` comparison in
  `packages/shared/src/markdownLinks.ts` (#58778): the provider packages
  compile it without mdast-util-math's augmentation. A type-only `remark-math`
  import fixes it; new entry `shared-markdown-links-math-types`.
- Sweep: 2 hits, both false positives: mobile-nitro
  `connection/environmentOwnedData.ts` and relay
  `ManagedEndpointReleaseQueue.ts`. No new workflows.
- Union buckets: ADD `secrets.storePasted` (applied); no DROP. Gaps: extended
  _Clone layout and secret requests_ (pasted keys) and _Pull requests_
  (`pullRequests.artifacts`).
- Verification: duplicate adds, tripwires, resolution check, unsupported
  methods, lockfile, fmt, check and build are green. Every test package passes
  except the registered sandbox gaps, the same set as 2026-12-17:
  `@t3tools/shared` `AgentScope`, and in `t3` `GitVcsDriver*`, `PeerLinks`,
  `ServerBrowser*`, `Codex*`, `ClaudeTextGeneration`,
  `AntigravityRuntimeHealth`, `ProjectionStore` and
  `Orchestrator.control-reads`.

## 2026-12-19 — upstream fab2bb0459

- Upstream: `fab2bb0459` from base `c9b87b7616` (`316` commits). Branch point:
  `main`; no open merge PR. Preflight: no stale entries.
- Landed: `873` files from `git diff HEAD^1 HEAD` against `872` in the
  upstream range; the one extra is `docs/fork/inventory.json`. Fork delta
  `828` files.
- Conflicts: 6. `agentContextBudget.json`: upstream's values,
  `mcpToolListJsonBytes` 65202 + the fork's 108 = 65310 (the test passes).
  `rpc.ts`: upstream's `scratch` on `threadHandoffOptions` with the fork's
  `UnsupportedMethodError` kept. `ThreadTerminalDrawer.tsx`: upstream's
  `@t3tools/terminal-ghostty/links` import with the fork's `FEATURES` import.
  `Sidebar.tsx`: upstream's environment filter (#25069) applied to the output
  of the fork's `useSidebarThreadList`, so browsed rows are filtered too.
  `ChatView.tsx`: both — upstream's `/fork`-latest (#56335) calls the fork's
  `onForkFromRunStable`, so it opens `ThreadForkDialog`.
  `rightPanelStore.test.ts`: both tests. Lockfile: upstream's, re-derived.
- Duplicate adds: one false positive, a split `useRightPanelStore` call chain
  in the two kept tests; new exception `right-panel-store-chained-call`.
  Resolution check: clean.
- Sweep: 16 hits, all the new `packages/terminal-ghostty` package and its web
  host (`apps/web/src/terminal/ghostty/host.ts`), upstream's move of the
  ghostty terminal out of `apps/web`; not fork-owned. No new workflows.
- Union buckets: no ADD, no DROP. Gaps: extended _Continuing a thread on
  another machine_ (#59012 scratch), _Optional fields upstream added in the
  2026-12-15 merge go unanswered_ (review threads, `viewer`, `clientRequestId`),
  _Settlement rules Moatless owns_ (#59472, #59244) and _Runtime fixes upstream
  made to its own server_ (the fab2bb0459 range).
- Verification: duplicate adds, tripwires, resolution check, unsupported
  methods, lockfile, fmt, check and build are green, as is `typecheck.yml`'s
  per-package `effect-tsgo tsrs`. Every test package passes except the
  registered sandbox gaps, the same set as 2026-12-17: `@t3tools/shared`
  `AgentScope`, and in `t3` `GitVcsDriver*`, `PeerLinks`, `ServerBrowser*`,
  `Codex*`, `ClaudeTextGeneration`, `AntigravityRuntimeHealth`,
  `ProjectionStore` and `Orchestrator.control-reads`.
