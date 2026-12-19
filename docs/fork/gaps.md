# Fork gaps

What is not done, on both sides of the seam this fork sits on: what the Moatless
backend does not serve yet, and what this repository owes independently of it.

This is the third of the three fork documents and the only forward-looking one.
[The inventory](./inventory.json) records what the fork decided and
which deltas a merge must carry through; [the tracker](./upstream-merge-log.md)
records what a particular merge did. Neither has a place for _this is wrong and
nobody has fixed it_, so it kept ending up in commit messages and PR bodies
where the next person does not look.

It is a register, not a log: no dated sections, nothing appends. An entry is
edited where it sits and struck when it closes. How to write one is in the
[`fork-upstream-merge`](../../.agents/skills/fork-upstream-merge/SKILL.md)
skill, which reconciles this file against every merge.

## How a gap closes

Every Moatless gap below is held open on this side by something concrete — a
`FEATURES` flag, an `UnsupportedMethodError` union entry, a fork-only component.
Closing the backend half is not the end of the work: **the last commit of a
backend feature is the one that deletes what was standing in for it here.** A
flag left at `true` gates nothing and costs a merge conflict every time upstream
touches the code around it; a union entry for a method the backend now serves
declares a refusal that can never fire.

So each entry names its check. When the check passes, the gap and its
placeholder leave the tree in the same commit.

## Marking a package this register already explains

An entry about a workspace package whose test suite is expected to be red can
carry two more slots, and `verify.mjs` prints `known gap: <heading>` on that
package's failure line when it does:

- **Package:** the workspace package name, exactly as `package.json` spells it.
- **Open while:** one command, in backticks, that **exits nonzero while this gap
  is open**. That polarity is the whole contract of the slot.

The command is what makes the marker safe. Matching a failing package against
the heading above it would keep printing "known gap" long after the gap closed,
which excuses the next real regression in the same package — so the marker is
gated on something runnable that stops failing when the gap does.

Neither existing slot can hold that command. **Check:** means "what to run to
see the state" and its polarity varies between entries; **Closes when:** is
prose about backend state. Both keep their meanings.

An entry with neither slot is not consulted and its failure reads exactly as it
would with no register at all, so backfilling is incremental rather than a
precondition. The marker is a label on a red step, not an excuse: a known gap
still fails the run.

## Moatless

### Capabilities are reported, but not the ones the newer surfaces need

Upstream has a per-surface capability record on the wire —
`ExecutionEnvironmentCapabilities`, growing one boolean per thread-lifecycle
surface as upstream adds them.

Moatless does populate it: the descriptor reports `connectionProbe`,
`threadSettlement`, `threadSnooze`, `threadPullRequests`, `freshContext` and
`repositoryIdentity: false`, so a client
can tell it apart from a server that refuses settlement or snooze. What it does
not report is most of the booleans added since that handshake was written —
`serverSelfUpdate`,
`serverSelfUpdateProgress` and `agentActivityPublishing` (upstream,
2026-08-16), `questionAttachments` (upstream, 2026-09-08),
`projectSettingsOverrides` (upstream, 2026-09-09) and
`requiredWorktreeBootstrap`, `storageCleanup` and `projectWorktreeCleanup`
(upstream, 2026-09-18) and
`threadAutoSettlementScope` and `settledWorktreeCleanup` (upstream,
2026-10-15) and `projectOrganization` and
`oneTimeSchedules` (upstream, 2026-11-02: project pin and archive #26154,
one-shot scheduled tasks #28104) and `voiceTranscription`,
`secretRequestReferences` and `scheduledTaskThreadModes` (upstream, 2026-11-06:
dictation on a chosen environment #30625, secret-provider answers to a secret request #31670, scheduled task
thread modes #30326) and `vcsBranchStatus`, `fastWorktreeCheckout` and
`cloudVoiceTranscription` (upstream, 2026-11-09: sidebar branch labels without
a full git status #32947, cached-checkout worktrees on macOS #32927, cloud
dictation #31769) and
`serverUpdateStaging` (upstream, 2026-11-15: "Update everything" stages a
server update with `server.updateServer`'s `stageOnly` while providers
install, #35346; absent, the client skips staging) and `peerLinkPairingCodes`
(upstream, 2026-11-17: automatic pairing codes bound to peer links, #37825;
absent, `peerPairingCode.ts` mints no code) and `previewTunnelSetting`
(upstream, 2026-11-20: a switch for the preview tunnel with
`settings.enablePreviewTunnel`, #39415; absent, `ConnectionsSettings.tsx`
shows no switch) and `htmlPreviewTheme` (upstream, 2026-12-02: rendered
HTML previews follow the app theme through `subscribeHtmlPreviewTheme`, #45877;
absent, `useHtmlRenderTheme.ts` never subscribes) and `threadWorkspaceMoves`
(upstream, 2026-12-03: "Move to project…" and the missing-workspace recovery
call `threads.moveWorkspace`, #47234; absent, `canMoveThreadWorkspaceAtom` is
false and neither the menu item nor `MissingWorkspaceWarning`'s actions show) and
`environmentName`, `wsAckWindow` and `alwaysOn` (upstream, 2026-12-07: rename an
environment from Settings, #49799; count-windowed WebSocket Acks, #48440;
machines that are often offline are not waited on, #49772; absent, the rename
field does not show, Acks stay per-frame, and the environment is treated as
unmeasured) and `sessionKeyPairing` and `runScopedThreadWait`
(upstream, 2026-12-09: pairing codes bound to a DPoP session key over T3
Connect, #51174; `t3_thread_wait` naming the waited run's own answer, #50798;
absent, pairing falls back to a bearer, and waits keep the older result rule) and
`agentMcpServerUpdates` (upstream, 2026-12-13: turning one agent MCP server off
on `/settings/tools` writes `setAgentMcpServerOff` rather than the whole list,
#54291; absent, `ToolsSettingsPanel.tsx` writes the whole list) and
`worktreeLaunchWithoutBaseRef` and `gitLabIssueSummaries` (upstream,
2026-12-14: a worktree launch starts before Git status answers, #54929; linked
GitLab issue badges read `issues.summaries` in one batch, #54539; absent, the
send waits for Git status as before, and no summary is requested) — so
each of those
surfaces is
decided by the record's decoding default (absent → unsupported) rather than by a
statement from the deployment. That is correct for the ones the backend does not
implement and stale the day it does.

The last two are the first pair where an absent capability hides a whole page
rather than one control, and they are worth knowing about because they are the
reason that page needed no fork gate. #11598 added automatic storage cleanup —
worktree and transcript retention rules, per machine and per project — with a
`/settings/storage` page and a server-side sweeper
(`apps/server/src/storageCleanup.ts`). `StorageSettings.tsx` reads
`capabilities.storageCleanup` and `capabilities.projectWorktreeCleanup` itself
and returns a `SettingsScopeNotice` when either is absent, so on Moatless the
nav item is present and the page explains that the connected environment does
not support cleanup. That is upstream's own mechanism reaching the outcome a
`FEATURES` flag would have bought, which is why `/settings/storage` is
deliberately absent from `FEATURE_BY_SETTINGS_PATH` — adding a flag there would
duplicate a decision the wire already makes, and would have to be deleted again
the day the capability is reported.

`projectSettingsOverrides` is the one to know about, because it is the first of
these the client degrades around rather than hides. Upstream's scoped-settings
work (#11176 for the wire, #10639 for the UI) made every scopable server setting
editable at a project scope by writing a patch into
`ServerSettings.projectSettingsOverrides`. The whole settings UI ships and the
scope selects render; what the absent capability changes is which environments a
write fans out to. `scopedSettingsWrites` in
`apps/web/src/components/settings/scopedSettings.ts` skips any environment whose
handshake does not report the boolean, and `ProjectActionsSettings.tsx` filters
the same way for a project's actions — an older server ignores the override
record, so a project edit there would report success and vanish. On Moatless
every environment is skipped at a project scope, which means the write never
leaves the client: a person edits a project override, gets no error (not even the
`server.updateSettings` refusal the environment scope would produce), and the
inherited value stays. A silent no-op is worse than a hidden control or an honest
refusal, and it is why reporting this one boolean matters more than the others
above — reported `true`, the same UI starts working with no client change.

`questionAttachments` is the newest and the cheapest to close: it gates only
whether a user may attach files to an answer to an agent's async question
(`apps/web/src/questionAttachments.ts`, read at `ChatView.tsx`'s
`attachmentEnvironmentConfig`, and `QuestionAttachments.tsx` on mobile). Absent,
the answer composer drops its attach control and the text-only answer path is
unchanged, so nothing breaks — a user simply cannot send a screenshot back to a
question that asked for one.

The `FEATURES` constant is a separate mechanism, not a stand-in for this record.
The record mostly grows booleans for thread-lifecycle surfaces; the surfaces
`FEATURES` gates — `turnDiffs`, `diagnostics`, `openInEditor` and the
rest — have no boolean in it. Those stay a build-time constant because there is
nothing on the wire that would carry them.

Two have since crossed over. `workspaceScripts` is a capability on this record
that decides a surface, not a thread-lifecycle rule: it says the deployment can
run a project's script itself, and the control that runs one follows it rather
than a flag. The edit half followed the same road: whether a project's scripts
can be edited varies per workspace at runtime — a git-synced workspace owns them
in `.moatless/workspaces.json` and is read-only, a manual one is writable — so it
rides a per-project `scriptsEditable` field on the wire, not a build flag, and
`projectScriptEditing` left `FEATURES` when that field arrived. That is the
inventory's _prefer upstream's capability where one exists and delete the
matching flag_ played out twice over. Reach for a capability over a flag whenever
the answer varies by deployment; keep the flag when it cannot.

- **Closes when:** the backend reports each new thread-lifecycle boolean it comes
  to implement. Check by deriving the set rather than reading the list above:
  `git grep -oE '^  [a-zA-Z]+: Schema.optionalKey' packages/contracts/src/environment.ts`
  against what `crates/t3code/src/rpc/config.rs` actually sends.
- **Then here:** for a boolean that gates a `FEATURES` flag (pinning is the near
  one — see _Settlement rules Moatless owns_), delete the flag and its gates when
  the backend reports it true. `threadPullRequests` is the worked example: the
  backend fills `thread.pullRequests` from the Task's bindings and reports the
  boolean, so every pull-request surface is upstream's.

### Upstream stopped reading the capabilities Moatless leaves absent

Upstream's #26238 ("delete 18k lines of code that nothing reaches") replaced
most `capabilities.X === true` checks in the clients with `serverConfig !==
null`: every protocol-2 server is assumed to support them. Moatless advertises
most (`threadSettlement`, `threadSnooze`, `threadPinning`, `pullRequests`,
`threadPullRequests`, title regeneration), so those surfaces are unchanged.
Three it did not advertise now run unconditionally:

- **`inlineMessageContext`** — the composer always sends a turn's context
  (terminal, review comment, thread, environment chips) as a separate field;
  the client's legacy path that serialized it into the text is gone. Moatless
  now folds `context` into the text itself, in the same legacy form
  (`crates/t3code/src/message_context.rs`), and advertises the capability.
  Against a Moatless older than that change a chip is dropped with no error.
- **`projectCloneTracking`** — adding a project by URL calls
  `startProjectClone` / `projectClones`, which Moatless does not dispatch.
  Moatless lists `projectManagement` unsupported, which removes the palette's
  Add project action and, through `commandPaletteBus.ts`, every
  `open: "add-project"` intent. The `projectClones` subscription still fails
  quietly to an empty list on each connect.
- **`attachmentUploads`** — the composer always takes the signed-upload path.
  Moatless reports it only when `SESSION_JWT_SECRET` is set; a deployment
  without one has no inline fallback left. `ChatView.tsx` keeps the fork's
  capability checks for uploads, file attachments and `questionAttachments`,
  but the send path no longer consults them.

- **Closes when:** every deployment sets `SESSION_JWT_SECRET`, and Moatless
  answers `projectClones` with an empty list.
- **Then here:** delete this entry, the capability checks `ChatView.tsx`
  still carries for `attachmentUploads` and `questionAttachments`, and the
  `attachmentUploads: true` line they need in `apps/web/test/fakeEnvironment.ts`.

### Moatless grants the new permission scopes only through their legacy parents

The 2026-10-07 merge split upstream's coarse scopes into granular ones
(#9786–#9791): `settings:write`, `providers:manage`, `environment:maintain`,
`preview:operate`, `diagnostics:read`, `terminal:read`, `source-control:write`,
`filesystem:read` and `filesystem:write`. A client now gates each surface on its
own scope through `sessionGrantsScope`. Moatless's `session_state`
(`crates/t3code/src/rpc/config.rs`) still sends only `scopes` from its coarse
`GRANTED_SCOPES`, with no `permissions` record. `sessionGrantsScope` then falls
back to `legacyParents` (#10298), and that fallback implies every new scope, so
nothing is gated off today. The exception is the terminal: Moatless lists
`terminal:read` itself and never `terminal:operate`, so every viewer follows
Script output read-only through `terminal.observe`. The cost is that Moatless
cannot grant less elsewhere: a viewer who may not write source control, or a
session that may not touch the filesystem, cannot be expressed.

What holds it open: nothing on this side; the client reads whatever the
session sends.

- **Closed by:** the backend sending a `permissions` record with explicit
  granular scopes; probe the `session_state` handler for `permissions`.
- **Then here:** re-run the web permission tests, which assume the granular
  scopes are present.

### Outside agents cannot sign in to an MCP server here

The 2026-10-07 merge lets an outside agent (Claude Code, Codex, ChatGPT) connect
to an environment's T3 MCP server over OAuth (#16336, #16718): a consent page at
`/connect-agent` (`apps/web/src/routes/connect-agent.tsx`,
`ConnectAgentSurface`), OAuth endpoints on upstream's server, and per-tool
caller declarations (#16335). Moatless serves no MCP endpoint and no OAuth
flow, so the consent page has nothing to authorize against. Its entry point,
"Copy MCP URL" in Connections settings, sits behind `FEATURES.connections`, so
the route is reachable only by a typed URL.

The 2026-11-10 merge added two more of the same family. "Use T3 Code in another
app (MCP)" (#33196, `apps/web/src/components/mcp/UseInAnotherAppDialog.tsx`)
walks a person through connecting an outside app to the server's MCP endpoint;
its palette action is mapped to `connections` in `FEATURE_BY_PALETTE_ACTION`,
and its settings button sits on the Connections page, gated by path. Approving
an agent sign-in through T3 Connect (#33600, #33632) adds `/approve-agent`
(`apps/web/src/routes/approve-agent.tsx`, `ApproveAgentSurface`), reachable from
an approval link upstream's cloud sends, which Moatless never does.

The 2026-11-21 merge added the reverse direction (#39921): when an agent's
own MCP server needs a sign-in, its warning notice carries `mcpSignIn`, and
`McpSignInAction.tsx` runs `provider.mcpSignIn.start` / `complete` (an OAuth
callback the person pastes back). Moatless never projects a notice with
`mcpSignIn`, so the action never renders, and both methods carry
`UnsupportedMethodError`. A sandbox agent's MCP credentials come from Moatless
secrets instead. Closes when the backend relays an MCP server's OAuth
challenge; delete the two union entries then.

- **Closed by:** the backend serving an MCP endpoint with an OAuth
  authorization server.
- **Until then:** gate `/connect-agent` and `/approve-agent` in `FEATURES`'
  path map if anyone is found reaching them. On closing, delete the
  `action:use-in-another-app` entry in `FEATURE_BY_PALETTE_ACTION`.

### Methods the backend does not dispatch

A minority of the contract's WebSocket methods declare `UnsupportedMethodError`.
Which ones, and whether that set still matches what Moatless dispatches, is
derived rather than remembered:

```bash
node .agents/skills/fork-upstream-merge/scripts/unsupported-methods.mjs
```

It reads both sides and reports in both directions — a method the backend has
started serving is a union entry to delete, not a no-op. The grouping below is
what a person loses, which is the part the derivation cannot tell you:

- **Orchestrator V2 diffs and the newer upstream families** — the 2026-10-06
  merge added `UnsupportedMethodError` to 30 methods, and 25 remain once the V2
  backend landed. Three are `orchestration.*` V2 reads (`getTurnDiff`,
  `getFullThreadDiff`, `getWorkflowScript`), plus
  `assets.persistChatAttachments`. The rest are whole upstream families Moatless
  has no counterpart for: `scheduledTasks.*` (held by the `scheduledTasks`
  flag, which also hides the thread details Automations panel) and `server.*AcpRegistry*`.
  The 2026-10-08 merge added **MCP apps** (#16236): `mcpApps.callTool`,
  `toolInfo`, `readResource` and `updateModelContext` let a tool call that
  returns an MCP app UI render and run inline in the transcript
  (`McpAppFrame.tsx`). The frame mounts only for a work-log item carrying an MCP
  app snapshot, which upstream's Codex adapter projects and Moatless never
  sends, so nothing renders and no fork gate was added; the four union entries
  are the only stand-in. Closes when Moatless projects MCP app snapshots and
  dispatches the family; delete the four union entries then.
  The 2026-10-12 merge added `orchestration.stopWorkflow` (#17826), which
  stops a Claude workflow's subagents without stopping their owner, from a Stop
  button in `ThreadRelationshipsControl.tsx`. The button shows only for a thread
  carrying workflow members, which upstream's Claude adapter projects; no fork
  gate was added, so if Moatless ever sends them the Stop button renders and
  its call is refused. Closes when Moatless dispatches it; delete the union
  entry then.
  The 2026-10-16 merge added `orchestration.subscribeCommandOutput` (#15094),
  which streams a running command's output into `CommandOutputPanel.tsx` in the
  item inspector instead of showing it only once the command ends. It mounts
  only for a server advertising `capabilities.commandOutputStreaming`, which a
  Moatless handshake omits, so a command's output appears whole when it
  finishes and the union entry is the only stand-in. Closes when Moatless
  streams command output and advertises the capability; delete the union entry
  then.
- **Linked environments and triage** — the 2026-10-28 merge added six;
  five still hold. `peerLinks.list`, `link`, `unlink` and `answerRequest` back
  upstream's linked environments (a server links to another and its agents work
  there); upstream took the Labs toggle out (#52140, 2026-12-11), so its
  `linked-environments` search item now points at the Connections page that
  `FEATURES.connections` hides, still mapped to `serverBehaviorSettings`, and
  the composer's environment chips have no links to name. `server.prepareTriage` drafts a triage thread for an issue
  from the command palette (`useStartTriage.ts`), offered only with
  `capabilities.triage`, which Moatless omits. The 2026-11-21 merge added six
  more to the family. `peerLinks.names`, `subscribeThread`, `threadHistoryPage`
  and `threadItem` read a linked environment's threads from this client (#39406,
  #39981) into the read-only `LinkedThreadPage` / `LinkedThreadPane`, and
  `pairClient` / `pairLink` mint a pairing credential through a link (#39439,
  #40036). They ride the peer capabilities `linkThreadStream`,
  `linkClientPairing` and `linkPairingForLink`, which Moatless omits. A linked
  thread opens only from a link `peerLinks.list` names, which is refused, and
  the new environments map (#39445) sits on the Connections page that
  `FEATURES.connections` hides. Closes when Moatless dispatches a family;
  delete its union entries and the two settings-search ids in
  `FEATURE_BY_SETTINGS_SEARCH_ID` then.
- **Continuing a thread on another machine, and the agent tool listing** —
  the 2026-11-30 merge added five. `threadHandoff.options`, `start`, `cancel`
  and `adopt` (#44775, #44774, #44773) move a thread to a linked environment
  from the thread menu, the command palette and the `HandoffRequestCard` an
  agent's request raises. The menu item needs `canMoveThreadsAtom`, which reads
  `offersLinkedEnvironments`, so against Moatless it is never offered; it joins
  the linked-environments family above. `tools.list` (#45175) lists the MCP
  servers and skills a thread's agent gets, through `serverEnvironment.toolsList`
  in client-runtime, which no web surface reads yet; the per-project
  `mcpServers` and `disabledSkills` settings it pairs with save to
  `server.updateSettings` and reach no Moatless provider session. Closes when
  Moatless dispatches a method; delete its union entry in
  `packages/contracts/src/rpc.ts` then. The 2026-12-06 merge gave it a reader:
  the Tools settings page, covered by the next item. The 2026-12-19 merge
  (#59012) lets a No project thread move too: `threadHandoff.options` answers
  `scratch`, the pending handoff carries `sentScratch`, and the MCP thread
  import takes `scratch` with `projectId` optional. Same family, same closing
  condition.
- **The MCP gateway and the Tools settings page** — the 2026-12-06 merge added
  six. `mcpGateway.servers`, `serverIcons`, `signIn.start`, `signIn.complete`
  and `signOut` (#47943) let a person sign in to an MCP server once on
  upstream's server (`apps/server/src/mcp/McpGateway.ts`, `McpClientOAuth.ts`)
  and hand it to every agent; `tools.agentMcpServers` (#47948) imports servers
  from an agent's own config into `/settings/tools`. Without them a person
  cannot manage MCP servers or skills from the web client; a sandbox agent's
  MCP servers come from Moatless secrets and configuration instead. What holds
  it open: all six union entries, the `mcp-gateway-beta` id in
  `FEATURE_BY_SETTINGS_SEARCH_ID`, the Labs `McpGatewayRow` inside the
  `FEATURES.serverBehaviorSettings` fragment, and upstream's own
  `useHasMcpGatewayEnvironment`, which hides `/settings/tools` while
  `settings.mcpGatewayEnabled` is not `true` — Moatless never sends it.
  Closes when Moatless dispatches the gateway family; delete the six union
  entries and the settings-search id then. The 2026-12-13 merge moved MCP
  startup failures from a chat notice to a Settings warning (#54291), fed by
  each provider's `mcpStartupFailures` on the server config
  (`mcpFailuresByEnvironmentAtom` in `apps/web/src/state/presentation.ts`), and
  changed `mcpGateway.signOut`'s payload to `McpGatewaySignOutInput`
  (`removingFrom`). Moatless sends no `mcpStartupFailures`, so a sandbox
  agent's failed MCP server is reported nowhere in the client.
- **Rendered HTML following the app theme** — the 2026-12-02 merge added
  `subscribeHtmlPreviewTheme` (#45877), a stream that pushes the app's light or
  dark theme into an HTML file rendered from the thread, so its CSS variables
  match. `useHtmlRenderTheme.ts` subscribes only when the environment reports
  `capabilities.htmlPreviewTheme`, which Moatless omits, so against Moatless a
  rendered page keeps its own theme and nothing calls the method. Closes when
  Moatless dispatches it and reports the capability; delete its union entry in
  `packages/contracts/src/rpc.ts` then.
- **GitHub sign-in through the T3 Code for GitHub app** — the 2026-10-29 merge
  added four (#26245, upstream marks it internal testing only).
  `sourceControl.signInStart`, `signInWait` and `signInCancel` run a device-flow
  sign-in the server finishes on its own, and `sourceControl.appAccess` reports
  which repositories the app can reach. Moatless holds GitHub credentials
  itself, so a refused sign-in leaves the person with the backend's own GitHub
  access and nothing worse. Nothing calls the family: the sign-in renders only
  for a provider whose discovery reports `appSignIn`, which Moatless's does not,
  and the app-access checks run only once that sign-in is stored. Upstream's
  other prompt to sign in, the add-project and publish dialogs' Setup Required,
  opens Source control, which `FEATURES.projectManagement` gates; the settings
  route sends it to Version control instead, where a GitHub account is
  connected (`unreachableSettingsPathRedirect` in `apps/web/src/fork/features.ts`).
  Closes when Moatless dispatches the family; delete the four union entries
  then. The redirect goes with `FEATURES.projectManagement`.
- **Branch commits, npm releases and stars** — the 2026-10-31 merge added
  three. `review.getBranchCommits` (#19941) fills the Diff pane's new Commits submenu,
  so on Moatless that submenu opens empty; working-tree and branch diffs are
  unaffected. `server.getNpmRelease` (#27847) answers the desktop update-track
  dialog, which a browser never reaches. `sourceControl.starred` (#27832) asks
  whether the server's GitHub account starred `pingdotgg/t3code`, and
  `sourceControl.star` (#29922, the 2026-11-04 merge) stars it from the toast
  in one click; both refused, the prompt never shows — see _Upstream's GitHub
  star prompt asks Moatless users to star T3 Code_ below. Closes when Moatless
  dispatches a method; delete its union entry then.
- **Editing server settings** — `server.updateSettings`, `upsertKeybinding`,
  `removeKeybinding`, `updateProvider`. Reading is served through
  `server.getConfig`, so Settings renders and nothing in it can be saved.
  `server.getSettings` itself is a declared stub since soaplabs/moatless#1565
  (no client here calls it), and carries a union entry from the 2026-11-22 merge.
  `server.updateSettings` is dispatched for one pair only: it saves a viewer's
  `hiddenThreadTags` / `hideTaggedThreads` (in `users.settings`) and refuses a
  patch naming any other key with `UnsupportedMethodError`, which is why its
  union entry stays. Holds open
  `serverAdministration` and `providerConfiguration`, and on General
  `defaultModelSetting` and `serverBehaviorSettings`. The default model is the
  cheap one to close: the client applies `defaultModelSelection` to a new draft
  itself, so storing that key per viewer and returning it in the server
  config's `settings` (and `server.getSettings`) is the whole backend change. The 2026-10-02 merge's
  one-click "update every machine" button (#14678, `ProviderUpdatesAction.tsx`)
  calls `updateProvider` and sits behind `providerConfiguration` too — it would
  render nothing anyway, because Moatless publishes no `versionAdvisory`. `server.getSettings`
  answers only the deployment's few settings and the viewer's tag hiding, so an ungated control does not merely fail to save — it shows a
  contract default as though it were the server's configuration. A project's
  scripts are the exception: the backend serves `projects.mutate`'s
  `project.update` for them — see _A script runs on the backend_ below. Everything upstream adds to
  `ServerSettings` inherits this: the
  2026-09-12 merge brought `defaultRuntimeMode` (upstream #11346, the permission
  mode a new thread starts in, decoding-defaulted to `full-access`) and the
  `projectSettingsOverrides` record (#11176, a per-project patch over seventeen
  scopable keys). Both read fine and neither can be saved, which is the same
  refusal one level deeper rather than a new gap — see _Capabilities are
  reported_ for the capability half. The 2026-12-12 merge added
  `backgroundCompactionEnabled` (#52992), the Labs page's Background compaction
  row; it sits inside the `FEATURES.serverBehaviorSettings` gate with
  `background-compaction-beta` in `FEATURE_BY_SETTINGS_SEARCH_ID`. The
  2026-12-15 merge added `autoUpdateProviders` (#55152), the Providers page's
  "Automatically update provider CLIs" row, now behind
  `FEATURES.providerConfiguration` beside the health-check row, with
  `providerConfigurationOnly` on its `provider-auto-update` search item; and the
  agent-set `defaultSidebarRowLayout` (#45791), which no client patch writes. The 2026-09-17 merge added upstream #12175,
  which turns every keybinding command into a searchable row pointing at
  `/settings/keybindings`; `settingsPathEnabled` keeps the page out of the
  sidebar and `settings.tsx`'s `beforeLoad` redirects a typed URL, but the rows
  still match in settings search and land on that redirect. Left upstream on
  purpose, the same way the six `snap-shot-*` rows are — see _Window capture_.
  The fix that closes both at once is a `settingsPathEnabled(item.to)` filter in
  `filterAvailableSettingsSearchItems`, which is a behaviour change to make
  outside a merge.
  The 2026-10-29 merge added `fallbackModelSelection` (#26164): the model a new
  thread starts on when the default model's provider is out of usage. Its
  "Fallback model" row on General sits behind `defaultModelSetting` beside the
  default model row, and with the key absent the composer never offers a
  fallback. Moatless would need both halves — the stored key and a usage limit
  the client can read — before the row is worth showing.
  The 2026-10-10 merge added **storage cleanup** to the Storage page:
  `server.getStorageCleanupReport` (a pushed report of what browser artifacts,
  logs and worktrees a sweep would reclaim) and `server.runStorageCleanup`.
  Both controls render only for a server advertising
  `capabilities.storageCleanup` / `storageCleanupRun`, which a Moatless
  handshake omits, so no fork gate was added and the two union entries are the
  only stand-in. The retention settings beside them save through
  `server.updateSettings` and inherit this bullet. Closes when Moatless sweeps
  its own sandboxes and advertises the capabilities; delete the two union
  entries then.
  The 2026-10-16 merge added `server.getDatabaseStorage` (#19436, #19437): a
  pushed count of the server's SQLite freed pages, behind
  `DatabaseStorageNotice.tsx` on the Storage page, which suggests `t3 doctor`
  once a gigabyte can be reclaimed. It renders only for a server advertising
  `capabilities.databaseStorage`, which a Moatless handshake omits, so the union
  entry is the only stand-in. Moatless has no T3 SQLite database to compact, so
  this is unlikely ever to close; delete the union entry if the backend ever
  answers it.
- **Diagnostics** — `server.getTraceDiagnostics`, `getProcessDiagnostics`,
  `getProcessResourceHistory`, `getResourceTelemetryHistory`, `signalProcess`,
  `retryResourceTelemetry`, `subscribeResourceTelemetry`. Holds open
  `diagnostics`. The 2026-10-12 merge added `server.checkOtlpEndpoint` (#12538),
  which tests an OpenTelemetry export endpoint from the Diagnostics page's new
  `TelemetryExportSettings` panel; the panel saves through
  `server.updateSettings` and the page is already behind `diagnostics`, so the
  union entry is the only new stand-in.
- **Project and repository management** — `project.create` / `project.delete`
  (commands, see below), `sourceControl.cloneRepository`, `lookupRepository`,
  `publishRepository`, `filesystem.browse`, `vcs.init`, `createRef`,
  `createWorktree`, `removeWorktree`, `pull`. Holds open `projectManagement`.
  Grown in the 2026-09-15 merge by **background repository cloning** (upstream
  #11762 web, #11774 mobile): `projectClone.start`, `.cancel`, `.retry` and the
  `subscribeProjectClones` push stream, which turn "add a project from a remote"
  into a tracked job — the project row appears immediately and the clone streams
  its progress into a toast (`ProjectCloneToastCoordinator.tsx`,
  `apps/web/src/state/projectClones.ts`) rather than blocking the palette.
  Nothing new is lost: the whole flow hangs off `action:add-project`, which
  `FEATURES.projectManagement` already drops, and the stream is additionally
  gated client-side on `capabilities.projectCloneTracking`, which a Moatless
  handshake omits — so the four union entries are the only stand-in, and they
  close with the rest of this bullet.
  The 2026-10-13 merge's prompt links (#18454, `/new` and
  `components/promptLinks/**`) inherit the same gate: a link naming a repository
  that is not a project offers "clone", which refuses with an "update T3 Code"
  message because the handshake omits `projectCloneTracking`. The rest of the
  link (pick a project, place the prompt in a draft) works against Moatless.
  The 2026-10-30 merge added **turning a No project thread into a project**
  (#26767): `projects.createFromThread` promotes such a thread's folder to a
  project, from a "Turn into project" item in the thread menu. The item needs
  `capabilities.threadProjectFromScratch`, which a Moatless handshake omits, so
  nothing is offered; the union entry is the only stand-in. A Moatless scratch
  project is a Workspace declared in git, so there is no folder to promote.
  The 2026-10-02 merge added **a new project from just a name** (#14527):
  `projects.createNew` makes a folder under `ServerConfig.newProjectsRoot` with a
  first commit and registers it as a project, offered from the command palette's
  top level and its Add project submenu. Both entries read `newProjectsRoot`
  first, which a Moatless `getConfig` omits, so nothing is offered; the union
  entry is the only stand-in. Closes when Moatless can create a repository from a
  name and reports a root; delete the union entry then.
  The 2026-12-16 merge added `sourceControl.publishHost` (#55987), which asks
  the checkout which host a provider without a fixed one (self-hosted GitLab)
  would publish to, so the publish dialog can show it. The dialog is reached
  only through `publishRepository`, already refused here, so nothing new is
  lost; the union entry is the only stand-in and closes with `publishRepository`.
- **Home Screen widgets** — the 2026-12-16 merge added `homeWidgets.subscribe`,
  `delete` and `applyEdits` (#56206, #56238, #56597): an agent makes a phone
  Home Screen widget through the server's `homeWidgets` MCP toolkit, and
  `apps/mobile-nitro` lists, edits and pins them (`HomeWidgetsScreen.tsx`,
  `HomeWidgetCard.tsx`, `src/widgets/**`). The web client has no widget
  surface, so a Moatless viewer loses nothing on web; on mobile the widgets
  screen's subscribe is refused. The three union entries are the only stand-in.
  Closes when Moatless stores agent-made widgets and dispatches the family;
  delete the three union entries then.
- **Choosing a worktree in the composer** — `FEATURES.worktreeSelection` keeps
  the composer out of `worktree` send mode, because a Moatless thread gets a
  sandbox rather than a worktree. The worktree setup progress stream that mode
  starts upstream (#11372, #11832) is served, as a sandbox's start; see
  `apps/web/src/fork/sandboxSetup.ts`.
  The 2026-09-18 merge widened what the flag holds back rather than what it
  refuses: #12179 lets one prompt start a thread per selected model, each in its
  own worktree, and the picker that chooses those models is the same
  `worktree` send-mode control the flag already gates, so on Moatless the
  multi-model fan-out is simply not offered. The same commit added a
  `requiredWorktreeBootstrap` capability for servers that reject a required
  worktree instead of falling back to the project checkout — absent here, and
  covered by _Capabilities are reported_ above. If Moatless ever runs several
  sandboxes from one prompt, this is the upstream surface to serve rather than
  a new one to design. The 2026-09-22 merge added a second inert control rather
  than a refusal: #12955 put a **Worktree submodules** row on the project
  settings page, writing a `worktreeSubmodules` setting that decides whether a
  new worktree runs `submodule update` recursively, one level, or not at all.
  Moatless cuts no worktree, so the setting governs nothing it does; the row is
  hidden at every scope behind `worktreeSelection`, with the Workspace and
  Start from origin rows beside it (inventory `settings-gates`). The clone-time half is
  worth serving on its own — see the submodule bullet under _Runtime fixes
  upstream made to its own server_.
- **Agent session import** — `agentSessions.scan` and `agentSessions.import`,
  new upstream in the 2026-09-06 merge. They back the Welcome page's Projects
  section (`ProjectsSection` in `apps/web/src/components/onboarding/WelcomePage.tsx`,
  which replaced the three-step wizard in the 2026-11-10 merge; state in
  `apps/web/src/state/agentSessions.ts`): scan walks the machine's
  Claude Code and Codex home directories for existing project directories, and
  import creates a T3 project from a chosen one and carries over its recent
  thread history. Neither is fork-gated by a capability, so the section's own
  error handling is what a Moatless user sees: the scan query resolves with an
  error, `ProjectsSection` renders "Could not check projects." with Retry, and
  a user who did have Claude Code or Codex projects on disk gets no offer to
  bring them, or their history, into T3. Holds open no named flag — the
  section just always falls through to its own error path.
  Closes when the backend dispatches both methods.
- **Per-turn diffs** — `orchestration.getTurnDiff`, `getFullThreadDiff`. The
  diff panel's working-tree and branch-range scopes work; "Latest turn" / "Turn"
  do not. Holds open `turnDiffs`.
- **Review guides** — `pullRequests.reviewGuide`, `generateReviewGuide`.
  Moatless removed its review-guide feature (moatless #1576) and now declares
  both refused, so the pull request panel's review guide fails. The shared
  `PullRequestRpcError` already carries `UnsupportedMethodError`. Closes when
  the backend serves them again; nothing to delete here.
- **Workflows and agent feedback** — the ten `workflows.*` methods and
  `agentFeedback.answerRequest`, new upstream in the 2026-11-24 merge (#38882,
  #38884, #35871; `workflows.about`, which lists runs by subject, in the
  2026-11-26 merge, #42517). Upstream's server runs multi-step workflows from files in its
  T3 home and lets agents file feedback reports; Moatless has neither runtime,
  and reports neither `workflowsEnabled` nor `capabilities.agentFeedback`, so
  no workflow surface or feedback card appears. The Labs page's Workflows row
  is behind `FEATURES.serverBehaviorSettings` (with its `workflows-beta` search
  id); the 2026-11-26 merge's Skipped runs kept row sits inside the same gate,
  with `workflow-skipped-runs` in `FEATURE_BY_SETTINGS_SEARCH_ID`. The Agent
  feedback row and its search item hide themselves on the absent
  capability. Holds open those eleven union
  entries in `packages/contracts/src/rpc.ts`. Closes when
  `unsupported-methods.mjs` reports them as DROP; delete the entries then.
- **Workflow scripts** — `orchestration.getWorkflowScript`, also new upstream.
  No client here calls it yet (the `workflowScript` query atom has no
  consumer), Moatless marks no message `workflowScript`, and the file it reads
  lives in the Task's Sandbox rather than on the server. Closes when a client
  calls it; Moatless records the condition in `docs/deferred-changes.md`.
- **Pull requests** — the `pullRequests.*` group is served except
  `routing`, `routingIdentity`, `filterOptions`, `filesViewed`,
  `setFilesViewed` and `reportState`. Moatless dispatches the reads (`list`,
  `listStats`, `summary`, `detail`, `preview`, `activity`, `checks`, `stack`,
  `changeBreakdown`, `linkedThreads`, `threadComments`, `diffFileContents`,
  `invalidate`), `subscribeRefreshes`, `subscribeLinkedThreadRefreshes`
  (advertised as `capabilities.linkedThreadRefreshes`),
  and the writes (`comment`, `replyToThread`, `setThreadResolution`,
  `submitReview`, `setReaction`, `update`, `updateComment`, `setLabels`,
  `labelCandidates`, `requestReviewers`, `reviewerCandidates`, and `runAction`
  for merge, auto-merge, ready/draft, close/reopen, update branch and delete
  branch). A write acts as the viewer's own GitHub credential; a viewer with
  none is told to connect one in Settings → Version control, and
  `viewerPermissions` offers only what GitHub lets that account do. `stack`
  answers no stack, and `runAction` refuses `revert` and `approve-workflows`.
  **Cross-account routing** (upstream #11367) means nothing when every write
  goes out as the viewer, and its settings UI mounts inside
  `ConnectionsSettings.tsx`, which `FEATURES.connections` hides. **Per-file
  viewed state** (upstream #7721) has no store on the backend, so the panel's
  viewed marks fail. **Merge queue state** (upstream #53898, 2026-12-12 merge)
  is optional `mergeQueue` on `PullRequestSummary` and `PullRequestDetail`;
  Moatless sends none, so a queued pull request shows as plainly open.
  `git grep -n mergeQueue /opt/moatless/workspace/moatless/crates/t3code` finding
  the field is the check; nothing to delete here. **Workflow artifacts**
  (upstream #56933, 2026-12-18 merge) are `pullRequests.artifacts`, which
  Moatless does not dispatch, so the artifacts list beside a pull request's
  changes fails to load. The served methods keep their `UnsupportedMethodError`
  member because the family shares `PullRequestRpcError` with the refused
  ones; the `pull-requests-*-shared-union` exceptions in `inventory.json`
  declare that, and retire together when the rest is served.
- **Usage rate refresh** — `server.refreshUsageRates` (#9146-era usage-pricing
  work, `apps/server/src/usage/usagePricing.ts`), which re-fetches provider price
  tables on the machine the server runs on. Reading is served — the backend
  dispatches `server.getUsageSummary`, honouring its `modelFilter`, so the
  `/usage` route and its charts render — and the refresh resolves to a refusal.
  Closes if Moatless ever prices usage from a fetched table rather than its
  compiled-in rates.
- **Reset credits on a provider's own account** — `provider.consumeResetCredit`
  is served for an account on the deployment's CLIProxyAPI hub: Moatless reads a
  Codex account's credits through the hub with each poll and redeems one there,
  as upstream's `apps/server/src/usage/cliproxyApi.ts` does. A Claude account's
  banked resets (#13118) are read only from a local Claude login upstream, which
  no Moatless provider has, so no Claude row carries `resetCredits` and the
  button never shows for one; an `instanceId` credit is refused with
  `ProviderSetupError`. Closes if the hub ever reports Claude resets.
- **Usage access consent** — upstream now asks before reading an agent's usage
  and sign-in (2026-11-29 merge): `usageAccess` on the provider instance
  config (`packages/contracts/src/providerInstance.ts`) and
  `UsageSummary.accessRequests` (`usage.ts`), shown by `UsageAccessDialog` and
  the provider card. Moatless reads no local provider accounts, emits no
  `accessRequests` and ignores `usageAccess`, so the prompt never appears —
  which is correct while the backend reads nothing on the user's machine.
  Nothing to delete here; revisit with _Provider setup_ below.
- **Host resource sampling** — `server.getHostResources`, new upstream in the
  2026-09-07 merge, which samples a machine's CPU and memory
  (`apps/server/src/resourceTelemetry/HostResources.ts`) so a client can route a
  draft to the least loaded of several. `useLoadBalancedEnvironment` only mounts
  for an unresolved automatic draft, so nothing polls until a user picks
  automatic routing; on Moatless the read fails, `chooseLoadBalancedEnvironment`
  selects nothing and the composer's control reads "Auto balance unavailable" —
  a correct answer, not a broken button. Needs no fork gate. Closes when the
  backend reports its sandbox host's CPU and memory, which is only worth doing
  if a deployment ever offers a choice of machines.
  The 2026-11-29 merge added disk (`diskFreeBytes`, `diskTotalBytes`) to the
  same read and a second, pushed form of it: host pressure (memory, disk, CPU,
  IO, with the heaviest agents named), sent as `hostPressureUpdated` on
  `server.subscribeConfig` to a subscriber that passes `hostPressure: true`
  (`packages/contracts/src/environment.ts`, `resourceTelemetry.ts`). The
  backend never sends it, so `SidebarHostPressureWarning`,
  `SidebarThreadHostPressure` and the thread details machine-load row stay
  empty rather than wrong; no gate. Closes when `crates/t3code` publishes
  `hostPressureUpdated` for the sandbox's cgroup and filesystem, gated on the
  opt-in the way `usage_limit_sources` is; `git grep hostPressure` in
  `crates/t3code` is the check.
- **Provider setup** — the redesigned provider editor's authenticate-and-install
  flow: `provider.auth.start` / `.respond` / `.complete` / `.cancel` / `.logout`
  / `.subscribe` and `provider.install.start` / `.cancel` / `.subscribe` /
  `.remove`, new upstream in the 2026-09-03 merge with the Google Antigravity ACP
  agent (#9348) and the provider-editor/models-list redesign (#8508). They drive
  a provider CLI login and a CLI install on the machine the server runs on;
  Moatless runs providers in its own sandboxes and serves none of them, so all
  ten share `ProviderSetupRpcError`, which now carries `UnsupportedMethodError`.
  `provider.auth.respond` arrived in the 2026-09-23 merge with #12983, which
  made a sign-in flow interactive — the server asks, the client answers through
  that method — and needed no union edit of its own because the method took the
  same error type as the other nine. The 2026-09-30 merge added four more on
  the same union with #14290's managed ChatGPT sign-in for Codex —
  `provider.chatgpt.reconnect-profile`, `.import-profile`, `.handoff.subscribe`
  and `provider.codex.auth-callback.subscribe` — which store a ChatGPT session
  on the server's own machine. The web editor shows that flow only for a Codex
  instance whose config says `setupMode: "managed"`, which Moatless never
  reports, so it stays dormant with no fork gate.
  The editor still reads and the models list renders; the auth and install
  actions inside it resolve to a refusal. Closes if Moatless ever manages
  provider credentials on the client's behalf.
- **Opening in an external editor** — `shell.openInEditor`. Holds open
  `FEATURES.openInEditor`, which covers every way in: the chat header's and a file
  preview's Open in pickers, a transcript path link's Open in action, its
  modifier-click and its reveal-in-a-file-manager sibling, a path clicked in
  terminal output, the commit dialog's changed-file rows, and the diff panel's
  editor fallback for a file opened without a thread ref.
  Unlikely ever to close: the browser is not on the machine
  the workspace is on, so this one is a candidate for deleting the surface
  rather than serving the method. Upstream answered the same problem on
  2026-08-16 for its own remote environments, by having the server return an
  SSH open target (`apps/server/src/environment/RemoteOpenTargets.ts`) that the
  _desktop_ shell hands to a local editor. That path needs an Electron shell, so
  it does not reach this fork's browser client — but the shape is the one to
  copy if the surface is ever kept rather than deleted. Upstream keeps fixing the
  launcher behind it — the 2026-09-13 merge gave Cursor `baseArgs: ["--classic"]`
  so a file open reaches the IDE rather than its Agents Window
  (`packages/contracts/src/editor.ts`, #11498) — which lands in the contract and
  in `apps/server`, neither of which changes anything here while the method is
  refused.
- **Codex feedback** — `provider.uploadFeedback`, new upstream in the
  2026-08-26 merge. Backs the `/feedback` slash command that posts a Codex
  session's transcript to OpenAI (`ChatView.tsx`'s `submitCodexFeedback`).
  Needs no fork gate: the command is Codex-specific and independent of any
  capability, so it always resolves to `UnsupportedMethodError` and the
  composer shows "Could not send feedback to OpenAI" — a correct answer, not a
  broken button. Closes if Moatless ever wants to relay this itself, which is
  unlikely: the feedback is addressed to OpenAI, not to the workspace.
- **The server-hosted browser** — `preview.adjust` and `preview.clearProfile`,
  new upstream in the 2026-10-07 merge. #15328 runs the preview browser on the
  environment server and streams it to any client
  (`apps/server/src/preview/`, `apps/web/src/browser/ServerBrowserSurface.tsx`),
  and removed the `previewAutomation.*` methods this bullet used to list. A
  client offers it only when the environment reports the `serverBrowser`
  capability, which Moatless does not, so the fork's web client keeps its
  frame runtime (`isPreviewSupportedInRuntime`) and these two methods are never
  sent. Agent control of the preview, which `previewAutomation` carried, now
  rides the server browser and closes with it. The 2026-10-09 merge added
  `preview.reportProfiles` (#16956): `BrowserProfileReporter` tells each
  environment which browser profiles the client holds, and sends it only to an
  environment reporting `serverBrowser`, so it is never sent here either.
- **The device hub** — `device.configure`, `device.list`, `device.testHost`,
  `device.open`, `device.close`, `device.shutdown`, `device.detail`,
  `device.action` and the `subscribeDeviceState` push stream, all new upstream in
  the 2026-09-11 merge (#10677, #10854, #10855, #10856). They run iOS simulators
  and Android emulators for a person and an agent to share: `apps/server/src/device/`
  drives them on the server's own machine (`LocalDeviceHost.ts`) or on another one
  over SSH (`SshDeviceHost.ts`), streams video and the accessibility tree, and
  exposes tap/type/screenshot to the agent through an MCP toolkit
  (`apps/server/src/mcp/toolkits/device/`). The client half is a `device`
  right-panel surface (`apps/web/src/components/device/`) and a Devices section
  on the Integrations settings page. **Nothing gates it on a capability**:
  upstream's `ChatView.tsx` passes `deviceAvailable={activeThreadRef !== null}`,
  so the launcher offers a Device row on every thread, and what a Moatless user
  reaches is the setup dialog rather than a broken panel —
  `subscribeDeviceState` never resolves, so the state stays the empty record,
  `onboardingCompleted` is false, and `addDeviceSurface` opens `DeviceSetup`;
  its "Enable the device hub" step calls `device.configure`, which resolves to
  the refusal the dialog then shows. `FEATURES.deviceHub` closes both ways in:
  the two `deviceAvailable` props drop the launcher row, and the
  `/settings/devices` entry in `FEATURE_BY_SETTINGS_PATH` hides the Devices
  page upstream split out of Integrations on 2026-10-27 (#25651), whose hosts
  save through `server.updateSettings` the backend does not dispatch either. Holds
  open the nine union entries and that flag. Closes when the backend runs a
  simulator host for a task, which is a real question and not a stub — the hub
  needs Xcode or the Android SDK on the host it drives, and its stream is a
  second connection beside the RPC one. #12877 grew the Devices section a manual
  update control — a tool version's detail row now offers the update the
  automatic maintenance pass would have made, carried as an `updateTool` input on
  `device.list` and a `supportsToolUpdate` boolean on `DeviceServiceState` — so
  the flag holds back one more control and nothing else changes. The
  2026-10-21 merge added EAS Simulator hosts (#21841–#21846): a third
  `DeviceHostSummary` kind beside local and SSH, an `easDeviceHosts` setting,
  and `device.easAccount`, which looks up the Expo account and its apps. That
  method is the tenth union entry, and the EAS hosts section sits on the same
  Devices page the flag already drops.
  The 2026-10-29 merge added Simlock pools (#25259, #26706): a fourth host kind
  that leases simulators from a shared pool, a `simlockDeviceHostsEnabled`
  server setting, and `device.simlockIdentity`, the eleventh union entry. The
  Labs page's `SimlockHostsRow` and its `simlock-hosts` search item are held by
  `serverBehaviorSettings`; the hosts editor sits on the Devices page.
- **Ignored files for "Add project to another machine"** — `projects.listIgnoredFiles`
  (#22180) lists the untracked, ignored files (`.env` and the like) the dialog
  offers to copy to the new machine. The dialog asks only when the source
  environment reports the `ignoredFileListing` capability, which Moatless does
  not send, so it degrades to copying tracked files and nothing more needs a
  gate. Holds open the one union entry. Closes when the backend dispatches the
  method and reports the capability; drop the union entry then.
- **Desktop and host lifecycle** — `server.updateServer`,
  `updateServerWithProgress`, `commitDesktopUpdate`, `getBackgroundPolicy`,
  `subscribeBackgroundPolicy`, `reportHostPowerState`, `cloud.installRelayClient`.
  These are upstream's self-hosted desktop
  product and are **not** fork targets — they are listed for completeness, not as
  work. Holds open `FEATURES.serverUpdateBanner` (2026-08-11), which drops the
  composer's "Server update available" banner and its `npx t3` command: the
  Moatless server does not implement `server.updateServer`, so the offer would
  point at a command that cannot run. Upstream reaches that banner by two routes
  since #10596, so the flag now carries two gates in `ChatView.tsx` — the
  single-machine condition and the `autoUpdateEnvironments` memo behind
  `useAutoBalanceUpdateBanner`. Count both when the flag is dropped.
- **Window capture** — the SnapShots settings page, new upstream in #8103. A
  global shortcut grabs the foreground window and hands the image, and
  optionally the window's accessibility text, to the composer. Every control
  drives `window.desktopBridge`, which a browser tab does not have, so this is
  upstream's desktop product and **not** a fork target. Upstream renders the
  page with an "unavailable" notice rather than hiding it, which is why a gate
  is needed at all: without one a hosted build lists a sidebar section and six
  searchable rows for a feature it can never run. Holds open `FEATURES.snapShots`
  and the `/settings/snap-shot` entry in `FEATURE_BY_SETTINGS_PATH`
  (`apps/web/src/fork/features.ts`). Closes when upstream marks the six
  `snap-shot-*` rows in `settingsSearch.ts` `desktopOnly: true`, the way it
  already marks its other desktop rows — check with
  `git grep -A6 'id: "snap-shot-' apps/web/src/components/settings/settingsSearch.ts`.
  Delete the flag and the path entry when it does.

- **Sharing a thread with a guest** — `guestShare.create`, new upstream in
  the 2026-10-25 merge (#24104), with the `thread.guest-share.*` and
  `thread.guest-message.*` commands and the `/api/guest/*` HTTP routes behind
  it. A guest link opens `/guest`, a chrome-less page that watches one thread
  live and sends messages the owner approves. The menu item shows only when
  `canShareWithGuestAtom` sees the `createGuestShare` grant and
  `guestSharingEnabled === true` in server settings, which Moatless never
  sends, so the union entry is the only stand-in. The Settings > Beta "Guest
  links" row sits behind `FEATURES.serverBehaviorSettings`, because its save
  is refused like any server setting (see _Editing server settings_). Closes
  when Moatless serves guest shares and that setting; delete the union entry
  and that gate then.
- **Subagent thread families** — `orchestration.getThreadFamily` and
  `getWorktreeThreadIds`, new upstream in the 2026-10-25 merge. Upstream's
  shell can leave idle subagents out (`omitIdleSubagents`) and serve each tree
  on demand. The client asks only when the server config says
  `shellThreadFamilies: true`, which Moatless omits, so it keeps reading every
  child from the shell. The fork's adopted-thread graft wraps upstream's family
  merge (`createAdoptedEnvironmentSnapshotAtom` in `apps/web/src/state/threads.ts`).
  Closes when Moatless serves both and advertises the capability; delete the two
  union entries then.
- **Older settled threads paged out of the shell** — `orchestration.getOlderSettledThreads`,
  new upstream in the 2026-10-26 merge (#24723). A cold connect can send
  `omitOlderSettled` and receive per-project `olderSettled` counts in place of
  the older settled rows, then page them on demand; thread search takes
  `olderSettledBefore` for the same rows. The client asks only when the server
  config says `shellOlderSettled: true` alongside `shellThreadFamilies`, which
  Moatless omits, so it keeps reading the full shell. Costs nothing visible; it
  is the 93% shell-size saving upstream measured. Closes when Moatless serves
  the method and advertises the capability; delete the union entry then.

- **Clone layout and secret requests** — the 2026-11-05 merge added the
  `ghqCloneLayout` server setting (#24904), a Threads settings row that clones
  into `<host>/<owner>/<repo>` folders. It sits inside the `projectManagement`
  section, and its search item is mapped to the same flag in
  `FEATURE_BY_SETTINGS_SEARCH_ID`, because Moatless neither saves server
  settings nor dispatches `sourceControl.cloneRepository`. The same merge added
  the `request_secret` orchestrator MCP tool (#30257), which asks the user for
  a secret through a card rather than chat. Moatless emits its own requests
  and answers `secrets.answerRequest`
  (`crates/t3code/src/rpc/dispatch/secrets.rs`), but reads only the
  single-value `{ type: "save", secret }` answer. The 2026-11-21 merge added
  multi-value cards (#31257): a request carrying `fields` is answered with
  `{ type: "save", values }`. Moatless never sends `fields`, so no card offers
  it, and it answers a `values` save with `SecretRequestError`
  `fields_mismatch`; it becomes a gap only when the backend wants several
  values in one card. The 2026-12-18 merge added `secrets.storePasted`
  (#57906): API keys pasted into the composer become chips that can be secured
  into a private server-side file the agent reads for about a day. Moatless
  does not dispatch it, and the composer offers it only under
  `config.pastedSecretFiles: true`, which Moatless omits, so a paste stays
  plain text. Holds open its union entry; closes when Moatless dispatches the
  method and sends the flag. #29803 extends MCP apps to Claude tool calls, and is covered by the
  MCP apps paragraph above. Closes per feature when the backend serves it; the
  flag mapping for `ghq-clone-layout` goes with `projectManagement`.
- **Branch labels and database reclaim** —
  three methods new upstream in the 2026-11-09 merge. `subscribeVcsBranch` and
  `vcs.refreshBranch` (#32947) stream only a checkout's branch name for sidebar
  labels; the client calls them only when `capabilities.vcsBranchStatus` is
  true and otherwise falls back to `subscribeVcsStatus`, so Moatless keeps the
  old path. `server.reclaimDatabaseSpace` (#32941)
  VACUUMs T3's SQLite database from the Storage page, which reads
  `getDatabaseStorage`, already refused. Closes per method when Moatless
  dispatches it; delete that union entry then.
- **Prompt suggestions after a Codex turn** — Moatless serves
  `orchestration.subscribePromptSuggestion` and saves `promptSuggestionsEnabled`,
  but only a Claude turn (subprocess transport) produces a suggestion. The
  Text generation row's copy promises Codex too, so a Codex user who turns it
  on gets an empty composer after every turn. Nothing here holds it open: the
  row is upstream's, ungated. Closes when the backend's deferred Codex
  `thread/sample` row (`docs/deferred-changes.md`, _Prompt suggestions_) lands;
  delete this entry then.
- **Text generators** — `server.listTextGeneratorModels`, new upstream in the
  2026-11-10 merge (#33147). It lets a model API (OpenAI-compatible endpoint,
  OpenRouter, Ollama, LM Studio) write thread titles, commit messages and
  transcript cleanup, configured in `TextGeneratorsSettings` on the Providers
  page and saved into `ServerSettings.textGenerators` via `server.updateSettings`.
  Moatless dispatches neither, so the block and its `text-generators` search
  item sit behind `FEATURES.providerConfiguration`; the pickers that list
  generator models (`useTextGenerationTargets` in `apps/web/src/textGenerators.ts`)
  just see no generators. Closes when Moatless serves both; drop the union
  entry and the `FEATURES.providerConfiguration &&` conjunct on the block then.
- **Secret checks and keep-awake** — `server.checkSecretSource`, new upstream in
  the 2026-11-13 merge (#31723), tests a secret reference from the provider
  settings form. `SecretSourceInput` offers the check only under
  `capabilities.secretSourceCheck: true`, which Moatless leaves absent, so the
  button never shows. The same merge added the `keepAwakeWhileAgentsWork`
  server setting (#34128), a Background activity row that stops the host
  sleeping; a cluster has no lid, and the row and its
  `keep-awake-while-agents-work` search item sit under
  `FEATURES.serverBehaviorSettings` with the rest of that section. Closes for
  the check when Moatless dispatches it; delete the union entry then.
- **Issue trackers** — the 2026-11-18 merge added the `issues.*` and
  `issueTrackers.*` families, thread issue links (`thread.issue.link`/`unlink`)
  and five tracker connections; the 2026-11-19 merge built linked-issue rows,
  badges, a project filter, linked threads and hover cards on them. Moatless
  serves Linear only (soaplabs/moatless#1552): a project's scope is its
  Workspace's Linear team, every call goes out as the Moatless Linear app, and
  `capabilities.issues` and `issueLinkedThreads` are true. Three methods stay
  refused: `issues.react` (`capabilities.reactions` is false), and
  `issueTrackers.connect` and `bindProject`, whose settings sit on the
  source-control page `FEATURES.projectManagement` already hides. A GitHub,
  GitLab, Azure DevOps or Forgejo issue is not served. So both error unions
  (`IssueRpcError`, `IssueTrackerRpcError`) keep `UnsupportedMethodError`,
  recorded as the `issues-*-shared-union` and `issue-trackers-list-shared-union`
  exceptions in the inventory. Closes when Moatless serves those three; delete
  the union entries and those exceptions then.
  The 2026-11-22 merge added a TanStack Source forge and tracker (#40207)
  behind upstream's server-side `featureFlags.tanstackSource` (#40594), which
  Moatless never reports, so nothing shows; it is one more tracker not served.
  The 2026-11-28 merge added Jira Cloud and Jira Service Management trackers
  (#38003, #39942): `credential.fields` on `issueTrackers.connect`, the
  `commentAudiences` and `assigneeSearch` capabilities, and
  `IssueDetailInput.refresh` / `IssueCandidatesInput.query`. Connecting stays
  refused and Moatless reports neither capability, so nothing new shows.
  The 2026-12-14 merge added `issues.summaries` (#54539), read only while
  `capabilities.gitLabIssueSummaries` is true; Moatless serves no GitLab issue,
  reports no such capability and dispatches no such method, and
  `IssueRpcError` already carries `UnsupportedMethodError`, so nothing calls it.
- **Typed run results** — the 2026-11-21 merge lets a turn declare an
  `outputSchema` and return a value the server checks against it (#38874):
  the agent submits it with the `run.output.submit` command, and the client
  projects `run.output-submitted` into the run's `output`. It is a command,
  not a method, so nothing here refuses it; Moatless neither accepts an
  `outputSchema` nor emits the event, so no run carries an `output`. Upstream
  uses it for the CLI and scheduled tasks; a Moatless Loop result would be the
  counterpart. Nothing to delete when it closes.

- **Multi-repository projects** — the 2026-11-22 merge lets a project track
  several repository folders (#35925). Moatless publishes `trackedFolders`
  for a Workspace placing several repositories and serves
  `workspace.listFolders` and `taskFolder` from its stored placements, so the
  Diff panel, thread details and revert dialog show per-repository scopes;
  a single-repository Task answers `taskFolder: null`. Still refused:
  `workspace.scanFolders` and `addTaskFolderRepository`, because a
  Workspace's repositories are configured in Moatless, not tracked from the
  client. `ProjectRepositoriesSettings.tsx` gates Add folder and the scan
  behind `FEATURES.projectManagement`. Closes when Moatless lets a person add
  a repository to a running Task; delete the two union entries then.

- **Runtime-mode limits and worktree layout commands** — the 2026-11-26 merge
  added `server.getProviderRuntimeModeLimits` (#43162), which the runtime-mode
  picker asks which modes a provider cannot run in a folder, and
  `workspace.layoutCommands` / `approveLayoutCommands` (#42386), which show a
  project's worktree setup commands and record a person's approval of their
  exact text before a New worktree send. Moatless dispatches neither. The
  picker reads a refused query as no limits, so every mode stays offered; the
  send path treats a refused read as nothing to approve and sends. Neither
  needed a gate. Closes when Moatless reports per-mode limits for a sandbox's
  provider, and models worktree setup commands it would run; delete the three
  union entries in `packages/contracts/src/rpc.ts` then.
- **Moving a thread's workspace** — the 2026-12-03 merge added
  `threads.moveWorkspace` (#47234): "Move to project…" in the thread menu, a
  folder pick in the command palette, and `MissingWorkspaceWarning`'s recovery
  when a thread's folder is gone. A Moatless thread's workspace is its
  sandbox, so the move has no counterpart. Every entry point is behind the
  absent `threadWorkspaceMoves` capability, so no gate was added. Closes when
  Moatless can rebind a task to another project and reports the capability;
  delete the union entry then.
- **The interactive terminal** — Moatless #1977 (2026-12-09) removed the
  `terminal.open`, `attach`, `write`, `resize`, `clear` and `close` handlers.
  It keeps them in its `DECLARED` table under `terminal:operate`, which it
  never grants, and serves `terminal.observe` instead. A person follows a
  Script's output read-only and cannot type into a sandbox shell; see the
  permission-scopes entry above for how the client learns that. The 2026-12-10
  merge gave the six methods union entries and dropped `terminal.observe`'s.
  Closes when Moatless dispatches an interactive terminal again; delete the six
  union entries then.

- **Check:** run `unsupported-methods.mjs` rather than reading this list. Where
  the two sides come from is _Deriving the unsupported set_ in the inventory.
- **Then here:** drop the union entry in `packages/contracts/src/rpc.ts` and, if
  the method was the last one behind a flag, the flag too.

### A turn arrives whole, so there is nothing for a streaming mode to govern

`FEATURES.assistantStreaming` is `false` because Moatless delivers each
assistant message once it is complete. Upstream's #11678 replaced the
`enableLegacyTokenStreaming` boolean with a three-way `responseStreamingMode`
(turn / paragraph / token) on `ServerSettings`, and the 2026-09-14 merge carried
the fork's gate onto the new row in `SettingsPanels.tsx`. Two reasons it is worth
more than a moved gate.

The setting itself is unsaveable anyway — `server.updateSettings` refuses — so
the gate is really about not showing a control for a distinction the backend does
not make. The same merge added `assistantStreamingOnly` to `settingsSearch.ts`,
because the gate on the row does not reach the command palette and a result for
it would land on General at a hash for a control that is not rendered. That is
the `snap-shot-*` problem above, one page over.

The interesting half is upstream's server change behind the middle mode
(#11062): `splitBufferedAssistantText` in
`apps/server/src/orchestration/Layers/ProviderRuntimeIngestion.ts` flushes the
buffered message at the last blank line or closing fence that is _not_ inside an
open code block, no more than once every 400 ms. That needs no token stream — it
is a buffer-and-split on the message the backend already builds, which makes it
the reachable middle ground between what Moatless does now and real streaming.
The client half merged inert and is ready for it: the fade-in is gated on
`data-streaming` and the smooth end-scroll on `isWorking`, so a whole-message
delivery simply never triggers them.

- **Closes when:** the backend delivers a turn in completed paragraphs and code
  blocks rather than all at once. Reproduce the split boundary faithfully — a
  naive split on `\n\n` breaks fenced blocks and tables, which is the bug
  upstream wrote that helper to avoid.
- **Then here:** delete `FEATURES.assistantStreaming` and the
  `assistantStreamingOnly` filter beside it. Saving the setting is a separate
  gap — see _Editing server settings_ above.

### The handshake now fails a connection whose environment id does not come back

Upstream's #8606 was its own dev-auth feature, which this fork does not adopt,
but it carried a client-side guard that applies here regardless. After
`initialSync`, `packages/client-runtime/src/rpc/session.ts` compares
`config.environment.environmentId` with the id the connection was registered
under and fails with a `ConnectionBlockedError` — "Connected environment X does
not match Y" — instead of proceeding. The same commit removed the
initial-config race in the `serverConfigEvents` stream.

So an id Moatless echoes differently from the one the client registered is now a
hard connection failure rather than a silent mismatch. This is a live risk, not
a missing feature: it is the kind of thing that passes every check in this
repository and fails on first contact with a deployment.

- **Closes when:** a real Moatless deployment has been connected to on this
  branch and the handshake is confirmed to echo, in its `subscribeServerConfig`
  descriptor, exactly the `environmentId` the client registered.
- **Then here:** nothing to delete. Strike the entry once that check has been
  run against a deployment.

### Moatless does not resume a split escape sequence

The 2026-11-26 merge gave observe input `supportsSnapshotSequenceState`,
answered with `historySequenceState` and `pendingControlSequence` on the
snapshot. Moatless sends no sequence state, so an escape sequence split across
a rejoin replays as upstream's older servers did. Moatless records this in its
`docs/deferred-changes.md`.

- **Closes when:** `git grep -n historySequenceState crates/t3code/src` in the
  Moatless repository shows the snapshot reporting it.
- **Then here:** nothing to delete; the client reads the sequence state
  already. Strike the entry.

### A script runs on the backend, and only the backend can edit one

`scripts.run` is the first method that runs the derivation _backwards_: the
Moatless backend dispatches it and upstream's own server does not. Every other
union entry in `rpc.ts` records something Moatless cannot serve; this one records
something **T3's server** cannot, because running a project's script means
hosting it in a sandbox terminal and publishing the port it serves, and a server
running threads on the local machine owns no sandbox to do it in. It answers
`UnsupportedMethodError` from `apps/server/src/ws.ts`, beside the
`sandboxStatus` stub.

That inversion is a trap for the next merge. `unsupported-methods.mjs` reads the
backend's dispatch and this contract, and knows nothing about which _server_
refuses: once the backend half is published, it will report `scripts.run` under
**DROP — the union entry can never fire**. Deleting it on that advice would strip
the only typed answer T3's own server has, and turn a clean refusal there into a
decode failure.

- **Keep the union entry** for as long as `apps/server` answers the method with
  `UnsupportedMethodError`, whatever the script says. This is the one documented
  exception to _drop what DROP lists_.
- **Closes when:** upstream's server grows a way to run a project's script off
  the local machine, or the method leaves the contract. Neither is near.

The **edit** half is now served, but conditionally. The backend serves
`projects.mutate` with a `project.update` carrying a `scripts` array and writes
it through to the Workspace run-config — but only for a workspace it owns.
Upstream's editors save a project's scripts with `server.updateSettings`
instead, so `ChatView` and `useProjectScriptSettings` send a project that
reports `scriptsEditable` through `project.update`; without those `Fork:` hunks
"Add project script" fails with "server.updateSettings is not available". A git-synced workspace
keeps its scripts in `.moatless/workspaces.json`, so the backend refuses the
write and projects the scripts read-only. That "can this viewer edit these
scripts" answer varies per workspace at runtime, so it rides the wire as a
`scriptsEditable` field on the project (true for a manual workspace, false for a
git-synced one) rather than a build flag. `ProjectScriptsControl` and the project
settings page hide Add/Edit/Delete when it is false; `projectScriptEditing` is
gone from `FEATURES`. Running a script stays ungated — a read-only workspace can
still run what it declares.

The editor drops upstream's free-text "Preview URL" for a numeric **Port**: a
script in a remote sandbox has no localhost to point at, so the host publishes
the port and returns the real external URL when the script runs (see
`scripts.run` above). The port persists on the script's `port`; `previewUrl` /
`autoOpenPreview` stay on the contract for wire-compatibility but the fork's UI
no longer writes a URL.

The 2026-09-15 merge added upstream's first such field, and it was carried: a
setup script can now be marked to finish before the agent's first turn starts
(#11832). It rides as `waitForSetup` in the editor's form and maps to
`async: false` on the script (`apps/web/src/projectScripts.ts`), so the flag is
written through `project.update` today and does nothing until the backend
honours it — see _Runtime fixes upstream made to its own server_ below.

The 2026-10-07 merge brought a second such field, #16290's `runOnSettle`, and
the 2026-11-07 merge its pair, #31857's `stopOnSettle`. Both are carried: the
backend stores them on a Workspace script (`ScriptConfig`) and acts on a
person's settle, so `projectScriptEditor.tsx` renders upstream's two switches.
A settle stops the marked running scripts and, in a sandbox no other member
shares, runs the `runOnSettle` one before the sandbox is released. The
reaper's automatic settle runs nothing.

- **Closed by:** the backend serving `project.update` for a project's scripts
  and reporting `scriptsEditable` per project.
- **Watch on merge:** if upstream's editor grows a field the fork's port-only
  form dropped, decide per field whether to carry it; the port is the fork's, the
  URL is upstream's.

A thread can also declare scripts of its own, which is the second method running
the derivation backwards. A Moatless agent that brings up a dev server registers
it for that task alone, stored beside the thread's state rather than on its
project, so no project listing can show it. `scripts.listForThread` answers with
every script one thread can run — its project's, with the thread's own merged
over them — and the header's Run control lists that. `apps/server` refuses the
method, as it does `scripts.run`, so the same "keep the union entry" rule
applies. The read is gated on the `taskScripts` capability and falls back to the
project's own scripts whenever it is absent, in flight or failed. Editing stays
on `project.update`, which writes a project's list and cannot reach a
thread's script, so the control offers no Edit on a task-scoped row.

- **Closed by:** nothing outstanding on the client. Declaring and removing a
  thread's script is the backend's `moat tasks scripts` CLI and its HTTP route;
  no UI writes one.
- **Watch on merge:** upstream has no per-thread script, so a merge that changes
  how `ProjectScriptsControl` receives its rows has to keep the merged list
  reaching it.

Two more fork fields ride on scripts. A chat code block's **Run** (#13060) sends
`scripts.run` with `command`, which the backend types into a new terminal of its
own (the `inline` option in `useChatTerminalActions.ts`). The Servers panel
subscribes `subscribeDiscoveredLocalServers` with `threadId`, and the backend
lists that thread's running scripts with a port; `preview.stopLocalServer`
carries the same `threadId` and ends the script's session. A port no script
declares is not listed.

- **Watch on merge:** upstream's code-block Run and port discovery are
  environment-wide; a merge that reshapes either has to keep `inline` and the
  thread scope reaching the wire.

### A subtask is a Moatless concept, and only T3's own server refuses it

`subtasks.list` runs the derivation backwards for the same reason `scripts.run`
does, so it carries the same trap and the same standing instruction.

A Moatless thread has two kinds of child. A **subagent** is folded out of the
thread's own activities and is upstream's concept too. A **subtask** is a Task
another Task created, or a fork of one — a thread in its own right, with a route
to open it — and upstream has no task tree at all. So the backend dispatches the
method and `apps/server` answers `UnsupportedMethodError` unconditionally, beside
the `sandboxStatus` / `scriptsRun` stubs.

- **Keep the union entry** for as long as `apps/server` answers the method with
  `UnsupportedMethodError`, whatever `unsupported-methods.mjs` reports it under.
  The second documented exception to _drop what DROP lists_.
- **Closes when:** upstream grows a thread tree, or the method leaves the
  contract. Neither is near.

`artifacts.setVisibility` is the same case: an Artifact is a page a Moatless
task publishes, Moatless dispatches the method, and `apps/server` refuses it.
Keep its union entry; the exception is `artifacts-set-visibility-upstream-refusal`
in `inventory.json`.

The client half is fork-only and self-gating rather than flagged: the section is
absent when the read comes back with a typed refusal, so a build pointed at
upstream's server shows the agents panel exactly as upstream does.

### Go to definition needs a language server, which only a Moatless sandbox runs

`projects.goToDefinition` is answered by a language server the sandbox starts
from the Workspace's `languageServers`, so the backend dispatches it and
`apps/server` answers `UnsupportedMethodError` unconditionally.

- **Keep the union entry** for as long as `apps/server` refuses the method,
  whatever `unsupported-methods.mjs` reports it under.
- **Closes when:** upstream grows code intelligence in its file viewer, or the
  method leaves the contract.

Only TypeScript and JavaScript answer for now. Moatless leaves Rust out because
the agent's own rust-analyzer already uses most of the sandbox's memory.

### A thread outside the listing is a Moatless idea, so upstream's server refuses it

`threads.getShell` runs the derivation backwards for the same reason
`subtasks.list` does, so it carries the same trap and the same instruction.

Upstream's client learns which threads exist from `orchestration.subscribeShell`
and nowhere else, and that is exact for `apps/server`: the listing is every
thread it has. A Moatless listing is the **open** work you **follow**, so three
ordinary things fall outside it — a closed thread (which lives in
`getArchivedShellSnapshot`), a thread someone else follows that you may read,
and a subtask you have not written to. Each opens by URL and arrives with a
transcript and no listing row, which is a title, a project and an archived
badge the client cannot show.

So the method answers with the listing's own row for one thread by id, and
`apps/server` answers `UnsupportedMethodError` unconditionally, beside the
`sandboxStatus` / `scriptsRun` / `subtasksList` stubs.

- **Keep the union entry** for as long as `apps/server` answers the method with
  `UnsupportedMethodError`, whatever `unsupported-methods.mjs` reports it under.
  The third documented exception to _drop what DROP lists_.
- **Closes when:** upstream's listing stops being the whole set of threads, or
  the method leaves the contract. Neither is near.

The client half is fork-only and degrades rather than breaking: with no row the
thread still renders from its subscription, which is what upstream's server
leaves it doing.

### Listing somebody else's threads has no upstream meaning

`threads.browse` runs the derivation backwards for the same reason
`threads.getShell` does, so it carries the same trap and the same instruction.

Upstream has one person per server and one listing, so "whose thread is this"
is not a question its client can ask. Moatless has users, roles and tags, and an
administrator who has to see what a deployment is doing cannot get there from a
listing scoped to their own follows. So the method answers a browse — by owner,
by tag, or both, optionally including closed work — with the listing's own rows
under the reader's ordinary read rules, and `apps/server` answers
`UnsupportedMethodError` unconditionally, beside the `sandboxStatus` /
`scriptsRun` / `subtasksList` / `threadsGetShell` stubs.

- **Keep the union entry** for as long as `apps/server` answers the method with
  `UnsupportedMethodError`, whatever `unsupported-methods.mjs` reports it under.
  The fourth documented exception to _drop what DROP lists_.
- **Closes when:** upstream's client grows a notion of another person's threads,
  or the method leaves the contract. Neither is near.

The client half is fork-only and gated on the `threadBrowse` capability as well
as on the viewer being an administrator, so a build pointed at upstream's server
offers the owner and tag selects to nobody and the sidebar filter is the closed
toggle alone.

### A thread the listing does not carry used to redirect home

Two upstream rules meet badly against Moatless, and this is written down because
the second one looks correct in isolation and will be re-derived otherwise.

`resolveThreadRouteRenderState` treats "bootstrap done, no shell row, no detail"
as `missing`, and the route navigates to `/`. Upstream is right: absence from a
listing that holds every thread is proof the thread is gone. Here it is not
proof of anything, and because a thread's detail subscription only starts when
its route mounts, the first frame always looks like that — so every unlisted
thread bounced home before it could load. The fork adds
`serverThreadAwaitingFirstAnswer`, optional and defaulting to the old rule, so
`missing` needs the environment to have actually answered.

Its counterpart is `apps/web/src/fork/adoptedThreadShells.ts`, which grafts a
fetched row into the snapshot the shell atoms read. Two consequences to keep:
the graft is decided against the **listing's** snapshot and never the grafted
one, or a supplied row reads as present and stops being supplied; and the
sidebar's own `archivedAt === null` filter is what keeps an adopted closed
thread out of it — relaxing that filter is all "include closed threads" in the
sidebar filter does — so nothing here needs to know about archiving.

### A command cannot be refused

`orchestration.dispatchCommand` is one dispatched method carrying a union of 30
command types — 28 upstream's, 2 fork-only. Recount rather than trust that
number:

```bash
sed -n '/^const DispatchableClientOrchestrationCommand/,/^]);/p' \
  packages/contracts/src/orchestration.ts | grep -c 'Command,$'
```

The union itself is in `packages/contracts/src/orchestration.ts` — `thread.create`, `thread.archive`,
`thread.delete`, `project.create`, `thread.pin`, `thread.settle`,
`thread.snooze` and their inverses. The backend dispatches the method, so
`UnsupportedMethodError` cannot say anything about the commands inside it: a
client that sends `thread.delete` to a backend that does not implement it gets a
generic runtime failure, after the user has already asked for the deletion.

The union grows every merge, and each new type inherits the same silence. The
2026-09-07 merge added two: `thread.active.reorder`, which persists a manual
order for the active thread list (upstream #9729), and
`thread.user-input.dismiss`, which drops an async question without answering it
(upstream #10431). Both are ordinary controls the client renders unconditionally
— a sidebar drag and a Dismiss button — and both fail generically on a backend
that does not implement them.

This is the reason `checkpointFileRestore` is a build flag and not a typed
refusal, and it will be the reason for the next one too. Moatless serves
`thread.delete`, so deletion carries no gate.

- **Closes when:** either the backend reports which command types it accepts, or
  the contract splits the union into methods that can each be refused. The first
  is cheaper and fits the capability record above.
- **Then here:** delete `checkpointFileRestore`, and the
  `projectManagement` gates that cover `project.create` / `project.delete`.

### Subagents do not carry the identity the Agents surface folds on

Upstream's 2026-08-06 merge added the Agents surface (`#5219`): a right panel,
a chat spawn CTA, and a background-liveness banner, all folded from the thread's
`task.*` activities by `foldSubagentActivities`. That fold keys its roster by
`payload.taskId` and admits only rows stamped `payload.agentKind: "agent"` — an
unstamped row is background work that stays in the work log. Moatless already
reported a subagent call as a task rather than a tool, but carried neither
field, so the panel rendered "No agents yet" on every thread and the chat showed
no spawn row.

A backend change stamps both on the subagent row — `taskId` from the call's
`tool_use_id` (which the subagent's own Messages already carry as `parent_uuid`),
`agentKind: "agent"`, plus `role`, `title`, and `typedUsage` summed over
`task_message_usage`. It does not reach `backgroundLiveness` on the thread shell,
so the composer's background banner stays absent until the backend computes that
too.

- **Closes when:** the stamping change is deployed. Then the panel folds a real
  roster and the spawn CTA anchors in the chat.
- **Then here:** nothing to delete — the Agents surface is unconditionally shown
  (no `FEATURES` gate), so there is no placeholder, only an empty panel that
  fills once the fields arrive.

The 2026-12-10 merge added upstream's Subagents right-panel surface (#49751,
`ThreadSubagentsPanel.tsx`). `ChatView.tsx` offers it only while the thread has
projected subagents, pending subagent tasks, a `runningSubagentCount` on its
shell, or descendant subagent shells. It was not checked which of these
Moatless sends. If it sends none, the tab never appears; nothing is broken.
No gate was added. Whether the tab appears on a Moatless thread that ran a
subagent is the check, and there is nothing to delete when it does.

### Settlement rules Moatless owns

As of the 2026-09-02 merge, settlement is fully server-side: upstream removed the
client-side `effectiveSettled` computation (inactivity age, `autoSettleAfterDays`,
`autoSettleOnMerge`, and the branch-matched change-request read) and the client
now renders `thread.settledOverride === "settled"` straight from the server. This
closed the old _A pull request is not the thread's own_ gap outright — the client
no longer settles on any PR, so the `prThreadSettling` flag and its two gates were
deleted in the same merge. Moatless sets `settledOverride` on explicit user
settle/unsettle and clears it on new activity. Its one automatic rule is
inactivity: the reaper settles an unpinned follow idle past
`settle_after_hours` (moatless #1232, `crates/tasks/src/task/settle_dao.rs`).
It reads no pull request, so a stranger's PR cannot file a live thread under
Settled. Upstream's server since the 2026-12-02 merge settles a snoozed thread
when its own pull request merges (#46857, `apps/server`); Moatless does not, so
a snoozed thread whose PR merged stays snoozed until the person or the
inactivity reaper settles it. Worth reproducing only together with a rule that
ties a PR to the thread that opened it.

One fork delta remains, in client-runtime's `partitionThreadList`
(`state/threadList.ts`, moved out of `Sidebar.tsx` by upstream in the 2026-12-06
merge): **a pinned thread never
classifies as settled** — the pin check runs before the `settledOverride` check,
reversing upstream's order, so the pin is a sort order and not a settlement input.

Same shape as the two capabilities beside it: `threadSnooze` suppresses settling
for a period, `threadSettlement` is the explicit user override. Upstream treats
all three as one lifecycle and Moatless implements the explicit override.

A decider rule Moatless would still benefit from reproducing arrived on
2026-08-16 in `apps/server/src/orchestration/decider.ts`: settling a snoozed
thread takes effect at once rather than waiting for the wake time.

Two more arrived in the 2026-09-17 merge, both about _when_ the settlement is
recorded rather than what it decides:

- **A linked pull request should settle its thread at once.** #12161 gave
  `ThreadSettlementReactor` a per-thread sweep and drives it from the
  `thread.pull-request-linked` and `thread.pull-request-synced` events, so a
  thread whose PR merged settles on the event instead of waiting for the next
  periodic sweep (`apps/server/src/orchestration/ThreadSettlementReactor.ts`,
  with the propagation half in `PullRequestSyncReactor.ts` and
  `PullRequestService.ts`). Moatless settles only on an explicit override
  today, so the applicable part is the shape: a settlement decision belongs on
  the event that changed the answer, not on a timer.
- **A cancelled setup should record its settlement before it rolls back.**
  #12176 made the cancellation path in `apps/server/src/ws.ts` uninterruptible
  around the record-and-rollback, because the interrupt that cancels a worktree
  setup otherwise eats the settlement and leaves the thread mid-setup. Moatless
  cancels its own sandbox setup, where the same interrupt lands in the same
  place.

The 2026-09-25 merge added a per-thread auto-settle switch (#11846): a
`thread.auto-settle.set` command, a `thread.auto-settle-set` event carrying
`autoSettleDisabledAt`, and a row-menu item gated on the `threadAutoSettleOptOut`
capability. Moatless reports the capability and stores the switch per viewer
(moatless #1301), and its inactivity sweep skips an opted-out, pinned or
snoozed follow, and one woken within the idle window. It emits no
`thread.auto-settle-set` frame: the change reaches a client as a shell row.

The 2026-10-07 merge added two more for the pull-request half:

- **A thread settles as soon as a client sees its PR merge.** #16761 settles
  on the client's observation of the merge rather than waiting for the
  server's own poll (`apps/server/src/orchestration/ThreadSettlementReactor.ts`).
- **A settled thread stops polling its pull requests.** #16762 drops settled
  threads from the PR refresh set, so their polling stops costing requests.
  Moatless polls linked PRs itself and would save the same work.

The 2026-10-09 merge added two more:

- **A thread settles as soon as branch status sees its PR merge.** #17148
  settles from the branch-status read rather than waiting for the PR sweep
  (`apps/server/src/orchestration/ThreadSettlementReactor.ts`).
- **An agent can settle its own thread when its turn ends.** #17145 lets the
  orchestrator MCP toolkit record a settlement that takes effect at turn end.
  Moatless agents have no settle tool today.

The 2026-10-10 merge added one more: **a snoozed thread's inactivity clock
restarts when it wakes** (#16674), so a thread that slept past the auto-settle
window is not settled the moment it wakes
(`apps/server/src/orchestration/ThreadSettlementReactor.ts`).

The 2026-10-15 merge added three more, all behind capabilities Moatless leaves
absent, so their settings rows stay hidden:

- **Inactivity does not settle a thread with a pull request.** #14642 adds the
  `sidebarAutoSettleKeepPullRequests` setting, read by the inactivity rule and
  shown when `threadAutoSettlementScope` is reported. Merge and close still
  settle.
- **A settled thread's worktree is removed after a retention period.** #15208
  adds `worktreeSettledAfterDays` and its sweep, shown in Storage settings when
  `settledWorktreeCleanup` is reported; #19418 stops the sweeps running back to
  back. Moatless has sandboxes rather than worktrees, but the same "reclaim a
  settled thread's workspace" rule applies.
- **A settled or idle-released thread stops reading as Waiting.** #19355.

The 2026-11-09 merge added one more: **inactive threads auto-settle after 7
days by default**, up from 3 (#32325, `sidebarAutoSettleAfterDays`). If
Moatless's inactivity rule has its own default, it is worth matching.

The 2026-12-19 merge added two more: **a dedicated review thread settles when
its pull request merges** (#59472), and **relinking a pull request refreshes
its state on a settled thread** (#59244). Both hang off the review-thread link
Moatless does not store (see _Optional fields upstream added in the 2026-12-15
merge go unanswered_).

- **Closes when:** the backend's settlement decision reads pin and snooze state,
  settles a snoozed thread immediately, settles on the pull-request event rather
  than on the next sweep, and records a cancelled setup's settlement before
  rolling it back.
- **Then here:** nothing to delete — this one is behaviour to reproduce, not a
  placeholder to remove.

### Optional fields upstream added in the 2026-12-15 merge go unanswered

Upstream extended its contracts with optional fields that Moatless neither
reads nor sends. None of them breaks the client, because each degrades to the
old behaviour when absent, but each feature stays off against Moatless.

- **Project delete safety** (#56181): a forced `project.delete` carries
  `expectedThreadIds` and `snapshotSequence`, so the server can refuse when a
  thread joined after the confirm. Moatless ignores both, so a forced delete
  still takes the late thread with it.
- **Long-turn history paging**: `acceptHistoryGap` / `historyGapCursor` on the
  V2 snapshot. Without them a long turn arrives whole, as it does now.
- **Project icon override** (`icon: ProjectIconOverride` on project create and
  update): Moatless stores no icon, so the picker's choice does not persist.
- **`homeDirectory` on the environment descriptor** (#55954, #56103): the client
  needs it to resolve `~/` file links. Without it, those links stay unresolved.
- **Message `mediaSizes`**: image placeholders render without reserved size.
- **Activity detail (2026-12-17 merge)**: a `description` on a command
  turn item (#57448), a file-change item's own `operation` telling a create
  from an edit (#57460), and the split input and output of an MCP command
  (#57453). Without them the rows read as before: the raw command, every file
  change an edit.
- **`runId` on a pending background task** (#57515): which run started it.
  Moatless's `pending_background_tasks` projection
  (`crates/t3code/src/projection/v2_lifecycle.rs`) sends none, so the row
  names no run.
- **Pull request review threads (2026-12-19 merge)**: `thread.create` takes
  `reviewPullRequest`, a `ThreadPullRequestLink` carries `reviewTarget` (#59472),
  and `thread.meta.update`'s continuation gains a `{ messageId, resumeRunId }`
  variant (#59111). Without them a review thread is an ordinary thread.
- **Per-account source control (2026-12-19 merge)**: `PullRequestListEntry`
  carries `viewer` and `PullRequestRoutingIdentityInput` takes `repository`
  (#21581 to #21583). Moatless sends the per-host `viewers` only, so a host with
  two accounts reads as one.
- **`clientRequestId` on the orchestrator MCP thread list (2026-12-19 merge)**
  (#57518): finds a launched thread by request id. Moatless's translated MCP
  surface ignores it, so the agent finds the thread by listing as before.

**Package:** none. No stand-in holds these open: there is no flag and no union
entry, because the fields are optional and the client falls back on its own.
**Closes when:** `git grep -n 'expectedThreadIds\|historyGap\|homeDirectory\|IconOverride\|mediaSizes\|commandInput\|runId\|reviewPullRequest\|reviewTarget\|resumeRunId\|clientRequestId' /opt/moatless/workspace/moatless/crates/t3code/src`
finds each one handled. Strike a bullet as its field lands; there is nothing in
this repository to delete.

### Orchestrator V2 is served by translation, and only in part

Upstream's `de3439142` (#2829) made the client V2-only, and the 2026-10-06
merge took it. `crates/t3code` serves V2 since `soaplabs/moatless#1068`, but
only to a deployment that sets `T3_UI_RPC_ORCHESTRATION_PROTOCOL_VERSION=2`; any
other backend still advertises V1, and this client renders nothing against it.
V2 there is a translation over the V1 state, not a V2 store: every thread
subscription item is a whole `snapshot`, and `dispatchCommand` rewrites each
command onto a V1 one or refuses it.

- **Costs:** a person cannot defer a start, fork from a checkpoint, answer an
  approval, or merge back: each is a typed refusal from `dispatchCommand`.
  Deferred starts and checkpoint forks are unreachable from this client,
  Moatless produces no approvals, and merge-back is behind `FEATURES.mergeBack`,
  so none of the four is a button a person can press today. Restart, steering
  and every turn item kind are served since `soaplabs/moatless#1071`.
- **Holds it open here:** nothing in this repository. The client sends the
  commands and the backend refuses them, so the refusal reason is what a person
  sees.
- **Closes when:** `crates/t3code/src/v2_commands.rs` has no `refused(` arm
  but its catch-all, and the deployment serves V2.
- **Check:** `grep -c 'refused(' crates/t3code/src/v2_commands.rs` in
  soaplabs/moatless prints `2`, the catch-all and the helper itself (`6` on
  `b656cf6`), and the deployment's
  `curl -s <backend>/.well-known/t3/environment | jq .orchestrationProtocolVersion`
  prints `2`.
- **Then here:** strike this entry.

The 2026-10-15 merge added an HTTP read the backend does not route,
`GET /api/orchestration/threads/:threadId/transcript` (#15210,
`packages/client-runtime/src/state/threadTranscriptHttp.ts`). The composer
calls it only for a thread dropped from _another_ environment, which a
single-environment Moatless deployment cannot produce, so it holds nothing open
here; it becomes owed the day a client connects two Moatless environments.

### Native child work needs backend data

Upstream's native child-work read (`orchestration.getNativeChildWork`,
`packages/contracts/src/rpc.ts`) is not dispatched by Moatless. Expanding a
provider-native child's deferred work cannot fetch its history. Its
`UnsupportedMethodError` union member is the stand-in here. Close this part when
`unsupported-methods.mjs` derives a DROP for that method and a native-child
expansion succeeds; remove the union member then.

### Upstream's wire-compaction opt-ins go unanswered

Upstream's `[NBR]` series (2026-12-07 merge) made the clients ask for smaller
payloads, every one of them opt-in. Moatless answers `compactShell` and
`compactIds` on shell reads (moatless#1901), zstd with ETag/304 (moatless#1902),
and `acceptCompactTurnItems`, `acceptDedupedBodies` and `acceptCompactIds` on
thread reads. It ignores `acceptShellDeltas` (`thread.patched`, #48467),
`sparseResult` with `settingsDefaultsDigest` on `server.updateSettings`
(#48486), `compactItemBodies` (#48506), `acceptPrunedOffWindowMessages`
(#48472), `afterSequence`/`sessionGeneration` incremental terminal attach
(#48490), `scoped` PR refresh events (#48507) and `?ackWindow=` batched Acks
(#48440), and answers each with the full payload, which every decoder accepts.

Wire-only text deltas (`acceptTextDeltas`, #48441) have nothing to carry:
Moatless stores an agent's text whole, so every item it projects is
`streaming: false`, and `applyTextDelta` applies only to a streaming one. What
costs bytes on an open thread is the whole projection re-sent on every move;
Moatless records that as "An open V2 thread is sent its whole projection on
every move" in its `docs/deferred-changes.md`.

- **Costs:** nothing breaks. A Moatless client pays the full wire size for each
  ignored flag.
- **Held open here by:** nothing but the decoders' fallback. The fork's shell
  fields (`visibility`, `ownerName`, `childCount`, `scriptsEditable`) are `keep`
  in `THREAD_SHELL_WIRE_POLICY` and `PROJECT_SHELL_WIRE_POLICY`; Moatless's
  `projection/shell_wire.rs` mirrors both policies, so a rule changed here must
  change there too.
- **Closes when:** `crates/t3code` honours a flag. Check with
  `git grep -n 'acceptShellDeltas\|sparseResult\|compactItemBodies\|ackWindow' /opt/moatless/workspace/moatless/crates/t3code/src`.
- **Then here:** nothing to delete; strike the flag from this entry.

### Read aloud's server voices are not served

Upstream's read aloud (#35910, 2026-12-07 merge) speaks replies with
`system` (the browser's own `speechSynthesis`), `local` models, or `xai`,
`openrouter` and `elevenlabs` voices. Every provider but `system` goes through
`/api/voice/synthesis/*` and `/api/voice/cloud/openrouter/*`
(`packages/contracts/src/environmentHttp.ts`), which Moatless does not route.
The default is `off`.

- **Costs:** `system` works. Settings still offer the local and cloud voices,
  and their requests reach routes Moatless does not serve, so they cannot play.
- **Held open here by:** nothing — no `FEATURES` flag gates the choices.
- **Closes when:** the backend routes `/api/voice/synthesis`. Check with
  `git grep -n 'voice/synthesis' /opt/moatless/workspace/moatless/crates`.
- **Then here:** nothing to delete; strike this entry.

### Runtime fixes upstream made to its own server

Upstream server fixes the fork cannot use, because Moatless owns the surface
itself. None is a placeholder here — there is nothing in this repository holding
them open — so they are recorded only so the next person to touch the Moatless
runtime knows the answer was already worked out upstream.

- **The fab2bb0459 range (2026-12-19 merge): PR watches, worktrees, delegation.**
  A PR watch wakes when CI finishes without a host event (#59386). Worktrees
  still used by another thread are kept (#59129), a move a restart left behind
  resumes once its thread is unarchived (#59868), and forks still read omitted
  history after the source thread is deleted (#59874). Delegated completion
  wakes that fail before prompt delivery are retried (#59705), and a delegated
  reviewer can verify fixes in the same thread (#54356). Interval edits survive
  an interrupted run and Run now (#59520, #59680), daily workflow schedules keep
  their weekdays (#59510), and a slow shard-lock refresh no longer restarts a
  workflow step (#59385). Negative reported costs are rejected (#59702),
  switching providers on a long thread no longer runs out of memory (#59133),
  Codex input keeps other threads' messages and delegated reports out (#59220,
  #59203, #59238), and ACP hides echoed prompts (#59740). Branches named like
  Git status markers auto-pull (#59239), `followRemoteHEAD` opt-outs are
  honoured (#51625), and a GitLab 404 reads as not found (#59879).
- **The 6b1d75a1ac range (2026-12-17 merge): PR watches, worktrees, rewinds.**
  A PR watch keeps waiting while a push still shows the previous commit
  (#57390), Stop tells the agent next turn that it ended its PR watches
  (#57713), and a branch cut from a non-default base no longer shows the base's
  PR (#58090). Worktrees stay protected after a failed settle dequeue (#58128),
  `/compact` no longer recreates a removed worktree (#57791), storage cleanup
  keeps worktrees whose branch ref is missing (#58037), and a stalled HTTPS
  fetch no longer fails worktree preparation (#57500). Deleting a thread ends
  its running provider turn (#57898); Edit from here stales every discarded
  checkpoint (#57404); rewinding past `/clear` no longer resumes its session
  (#57398); an interval task interrupted by a restart keeps its cadence
  (#57121). Codex compacts in the background from 85% of the window (#57632),
  failed Claude compaction copies are removed (#58158), usage-limit resumes stay
  behind the user's instructions in handoffs (#55083), and rollback backups are
  kept (#57965).
- **The f85d80f8ae range (2026-12-16 merge): delegation, schedules, groups.**
  A linked task's blocking question wakes its parent (#57006), a delegated task
  waits for its child's wake after a background Agent ends (#57071), a task
  delegated over a link names the thread that sent it (#56853), and subagent
  children no longer copy the parent's issue links (#56571). Recurring interval
  tasks keep their cadence after a late run (#57025), and a scheduled task reads
  Running until its run's turn ends (#56811). A thread added to a snoozed group
  snoozes (#57013), and settling a group's oldest thread keeps the Active group
  in place (#57044). Stop on a thread with many finished remote tasks is fast
  (#57057); side chats bound their parent-history reads (#56877) and keep it
  across provider switches and forks (#56485); thread titles give up after 45 s
  when the title provider hangs (#56665). Agent-made PR stacks merge in one
  call (#57042), and pages a terminal command opens show in the thread's
  browser (#44437).
- **The b17391fba7 range (2026-12-15 merge): schedules, settle scripts, deletes.**
  A restart no longer runs tomorrow's scheduled task today (#56229), far-future
  interval tasks stay out of the due queue (#56116), worktree runs keep every
  tracked repository (#56099, #56075), and the previous scheduled answer stays
  in context (#55986). A covered settle script is not retried on every thread
  change (#56037), waits for the last open thread in a shared worktree (#55841),
  and no longer runs in the folder its thread moved to (#56077). Late answers to
  closed workflow questions are discarded (#56254). Claude turns start without
  an MCP server that never finishes connecting (#56283); background compaction
  honours opt-outs (#56224, #55950, #55955); a thread move keeps the last
  exchange beside large subagent reports (#55962); sending to a long thread
  skips completed runs (#56022); and Pi and ACP agents gain prompt suggestions
  (#55495, #55704, #56045).
- **The a53baa8e05 range (2026-12-14 merge): schedules, steers, PR watches.**
  A scheduled check that returns no reply settles rather than staying open
  (#53006), scheduled tasks keep their weekday across DST (#54891), and a
  restart no longer skips an interval run it never sent (#54716). Claude reads
  steers while commands keep running (#54965), and a failed or force-stopped
  run that leaves a steer unanswered no longer blocks the thread's messages
  (#54923). A PR watch no longer wakes the agent about a head it already pushed
  over (#55184). Deleted threads leave no checkpoint rows (#55134), restart
  recovery keeps threads open while it is pending and says when it skips one
  (#55326, #55328), and deleting a large project no longer starves agent starts
  elsewhere (#55190).
- **The e709e40122 range (2026-12-10 merge): runs, worktrees, delivery.**
  Scheduled tasks compact while the prompt cache is warm when the next run
  would miss it (#51064). An agent learns that a turn T3 stopped on a server
  error was not stopped by the user (#52267); a move that fails no longer reads
  as accepted (#52241); `t3_thread_send` no longer steers into a thread blocked
  on a question (#52085); a delegated result the provider queued but never read
  is re-delivered (#51994), and queued wake notifications follow delivery order
  (#52020). Cancelling an older queued remote follow-up stops only that run
  (#52180). Archiving or deleting a shared thread resolves its waiting guest
  requests (#52028). Deleting a thread keeps a worktree a linked project folder
  still uses (#52116), worktree deletion no longer stalls file I/O (#52154),
  worktree checkout no longer hangs on large diffs (#51904), recurring tasks no
  longer run out of worktree branch names (#51889), and the orphan worktree scan
  uses an index (#40239). Turn-fold candidate lookup stops scanning full thread
  history (#52035), and a slow update download reconnects (#52014).
- **The 5c30b614e7 range (2026-12-09 merge): runs, cleanup, attachments.**
  External MCP clients can force-stop a stuck run (#50935), a background wait
  that needs the user shows Input rather than Working (#51045), and workflow
  `runs()` pages past 500 (#51185); a workflow without a payload no longer
  unregisters every workflow (#51573). Deleting a long thread no longer reads
  its whole history (#51612), and provider event-log flushes no longer block
  protocol reads (#51606). Worktree cleanup removes branches landed by rebase or
  cherry-pick (#51445) and detached review worktrees once their PR merges
  (#51541); deleting a thread keeps a worktree another thread uses (#50790); a
  stalled thread move no longer holds up other moves (#50652). Remote
  follow-ups report the answer of their own turn (#50787, #50798, #50973), and a
  removed queued follow-up reports cancelled (#50791). Rolling back a Claude
  thread forgets auto-memory notes from removed turns (#51298), every provider
  gets T3's browser guidance (#31540), and an ACP agent names the HTTP MCP
  servers it skipped (#47724). Scheduled tasks for a thread that moved machine
  turn off instead of failing forever (#50959).
- **The d6af543d8f range (2026-12-08 merge): idle, moves, search, providers.**
  Claude `CronCreate` and `/loop` jobs keep an idle thread's process alive
  (#50903), and idle Pi threads stay open to refresh the prompt cache
  (#50837). A thread move keeps unstaged edits to force-added files (#50859),
  merged-worktree cleanup runs approved teardown for nested layouts (#50792),
  and a hook-rejected first commit leaves nothing staged (#50993). A stalled VCS
  status subscriber no longer retains every missed change (#50772). Whole-word
  regex search finds words past 100 partial hits (#51005, #50549), and CP949
  files decode in the preview and diff (#50555, #50673). Follow-ups in a
  fresh-session schedule's thread continue the latest run (#50749), a
  subagent's finished background command is no longer listed as running
  (#50390), and linked-thread writes use the link's access (#50907). Steering
  Pi mid-thought keeps the answer it finished (#51019), and Codex keeps `/goal`
  after a failed check (#50937). Upstream also gzips browser trace uploads when
  `server.observability.browserTraceUpload` says the server decompresses
  (#50503); Moatless omits the field, so the client keeps the uncompressed
  legacy policy.
- **The d384a3040f range (2026-12-07 merge): thread moves, search, workflows.**
  Moving a thread keeps the index, refuses uncommitted tracked edits, checks
  only small blobs for LFS pointers, and retries cleanly (#50135, #50112,
  #49963, #49970, #49982). Content and message search find non-ASCII capitals,
  phrases past the line preview and glob stars (#50329, #50293, #50252,
  #50292, #50321). A workflow run cancelled mid-start never runs, one cut off
  before it starts resumes after a restart, and linked turns are collected past
  fifty newer turns (#50075, #49972, #49962). Remote follow-ups queue as
  pending (#50237), PR watch results reach a running goal (#50303), refreshing
  PRs rereads the host (#50052), PR triggers no longer miss work behind a quiet
  repository (#49973), idle session release spares running dev servers
  (#50037), Claude recovers a missing conversation after idling (#50227),
  follow-ups during automatic compaction steer into the turn (#50129), live
  question answers with an unknown id are refused (#50333), steering dismisses
  pending secret requests (#49724), and cancelled ACP turns stop their tools
  (#49863). The opt-in wire compaction from the same range is _Upstream's
  wire-compaction opt-ins go unanswered_.
- **The b1f4a74ce7 range (2026-12-06 merge): settlement, stop, schedules, git.**
  An unsettle in the same turn cancels a pending self-settle (#49379), a settle
  action queued at restart or while terminals close still runs (#48910,
  #49061), and a thread on a reused branch with a new PR no longer
  auto-settles (#49347); a PR watch reports a pass once per head (#49395).
  Idle cleanup no longer kills background work after four hours (#49438), idle
  resumable sessions are released after two minutes (#49083), Stop no longer
  waits behind a held steer (#49180), and force stop finishes when the target
  run settles (#49486). A restart no longer consumes a one-time scheduled task
  that never sent (#49223), and an interrupted fixed-time task keeps its slot
  (#49417). Git: passive status reads are isolated (#49270), background
  fetches are bounded (#49648), branch switches are refused while a thread
  works (#49294), a rejected commit keeps what was staged (#48959, #49028),
  and earlier turn diffs no longer show later edits (#49246). Delegated tasks
  are listed by the id `task_status` takes (#49240), and detached Claude agent
  jobs are stopped when the CLI exits (#49350).
- **The 28a4a03a51 range (2026-12-04 merge): forks, schedules, workflows.**
  A fork of a moved thread no longer inherits the move (#48498), and fork and
  merge-back wait for the latest checkpoint (#48049). Fixed-time scheduled
  tasks no longer skip an on-time slot after downtime (#48502). A repeated
  workflow signal answers "already delivered" (#48534), and signal waits accept
  an infinite timeout (#47973). A mid-turn skill mention is queued rather than
  steering the turn (#48547). Claude turns that keep retrying are not failed
  after 10 minutes (#48013), and a late launcher reply no longer kills running
  Claude agents (#48240). PR tool failures carry a `SourceControlFailureReason`
  (#47725; optional, Moatless may omit it), and filesystem and browse paths
  keep edge whitespace (`NonBlankString`, #47982). Voice gains a manual model
  unload (`POST /api/voice/models/unload`, `modelLoadState`, #41501); without
  `modelLoadState` the Voice settings row reads "status unavailable" and its
  button stays disabled. Perf: no empty transaction per streamed snapshot
  (#48545), no re-snapshot of untouched repositories (#48231), and no run
  history scan when finding a scheduled turn (#48256).
- **The 3067c49847 range (2026-12-03 merge): worktrees, PR checkouts, perf.**
  Worktree recovery finishes after a stopped turn (#47694), and a retried turn
  or failed checkout hook reruns worktree setup (#47681, #47679, #47685).
  Commits stop when another checkout switches branches mid-commit (#47617,
  #47526, #47438), and reused PR worktrees stay on the recorded head (#47596,
  #47528, #47799). Scheduled runs resume watching their turn after a restart
  (#47732) and do not fire twice when the clock steps back (#47722); Codex
  resumes and forks keep the selected reasoning effort (#47811). Perf: shell
  snapshot and enrichment queries (#47780), workflow questions in one query
  (#47734), bounded history reads before queued sends (#47544), event-log
  pruning (#47862), and task-folder lookups off the event-write queue (#46480).
- **The fc5ddf3d3c range (2026-12-02 merge): lifecycle, workflows, PRs.**
  Deleting a thread deletes its subagent threads (#45963), and a late session
  release no longer marks its replacement stopped (#43062). Workflow deadlines
  hold across agent restarts (#46465), workflow agent stops retry after a
  cancellation (#46376), and a linked workflow uses the restarted turn's result
  (#46351). Daemons a Codex thread starts end with its app-server (#47123),
  launched commands die with the server (#45965), and a queued fresh-context
  or output-schema send restores a missing worktree first (#47169). PR watches
  call CI done when a failure arrives after the other checks (#46399) and do
  not wake moved threads (#46571); `pull_request_create` no longer reports a
  failure after it pushed (#46231) and `pull_request_read` shows the commit
  just pushed (#46224). Thread search is accent-insensitive and emoji-safe
  (#47091, #47027, #47109), and a far-back match opens as a `detached` history
  page (#46285; Moatless serves it).
- **The c16ad0ce17 range (2026-11-30 merge): search, worktrees, runtime.**
  Thread search lists every older settled match (#44741), skips link
  addresses (#45499, #45271, #45354) and finds non-ASCII whole words (#45582).
  A new worktree's index swap no longer locks out Git (#42260), a task folder
  that loses a branch race leaves the winner's checkout alone (#45618), and a
  worktree thread in a plain folder runs in the folder (#44799, #45560).
  Repeated thread actions no longer stay pending (#45565), cancelling a queued
  follow-up cancels only its own run (#45414), evicted terminals leave
  connected clients (#45506), and switching providers no longer waits on the
  old one's background work (#45373). `pull_request_create` adds labels
  (#45533), Forgejo auto-merges once checks pass (#38773), and GitLab reads and
  retries CI jobs (#45027).
- **The 85d855bd82 range (2026-11-28 merge): settlement, delegation, titles
  and read paths.** Settle scripts run one at a time, and forks or side chats
  sharing a worktree skip the settle script (#44363, #44491). A successful
  settle script's terminal is closed (#44351). Settling a delivered delegated
  child archives it (#44615), and the selection menu counts only threads that
  settle would settle (#44143). A partially deleted worktree stays removable
  (#44406). Delegated completions wake the thread's own session (#44637), and
  `task_cancel` also cancels queued follow-ups (#44560). A thread stays Working
  until a late background subagent finishes (#44453), and a child a Monitor
  woke is not cut off (#43899). A message sent before a launch binds its
  worktree no longer strands the run (#44133). A blank `t3_thread_launch`
  starts no turn (#44467). Titles stop at the first line break (#44597,
  #44481), and a title the provider refused is not retried (#44057). Idle
  threads detach from shared provider sessions (#44020). `/compact` skips a
  session missing the thread's history (#44295), and context handoffs honour
  token caps (#43868). PR sweeps share thread reads (#44369, #44341), and
  filtered turn-item reads stop walking the whole thread (#43981, #43549).
  Workspace rescans after a turn are limited (#43969), and checkpoints skip
  nested untracked checkouts (#43744). A PR watch wakes on a new passing check
  when the repository has no required checks (#42787). Review each against
  `crates/`, and remove the item when an equivalent backend test passes.

- **The 3ed650f999 range (2026-11-26 merge) — deletion, settlement, worktrees
  and checkpoints.** Deleting a thread removes its history, and a startup purge
  clears threads deleted before the upgrade (#42119, #42814). A message steered
  in after a self-settle request keeps the thread open (#42092); a scheduled
  task posting into a snoozed thread leaves it snoozed (#43139); a run paused
  while a wake arrives stays paused (#42673). A thread folder's removal keeps
  a checkout that gained work while the command waited (#42432), and a checkout
  a side chat shares survives setup cancellation (#43230). Delegated worktree
  children start every repository from the parent's branch (#42546, #42261).
  Forks, merge-back and MCP app context respect `/clear` (#42114, #30044).
  Agents below full access ask before a push runs repository hooks (#42535),
  carried as `pushHooks` on the approval request. Checkpoint capture runs fewer
  git commands and reuses a per-thread index (#42473, #42476); local VCS status
  skips refreshes for unrelated ref changes (#43027). Issue, PR and tracker
  HTTP errors moved from 502 to 503. Review each against `crates/`, and remove
  the item when an equivalent backend test passes.

- **The e9c952495c range (2026-11-24 merge) — run ends, stops, delegation,
  deleted threads and transport.** A run finishes when the provider turn ends
  rather than after checkpoint capture (#41362); an accepted Stop no longer
  ends the run as completed (#41685), and cancellations survive capture
  (#31349). Settling no longer ends background work the agent waits on
  (#31449); queued messages stay visible when a restart cancels their run
  (#41307); a declined steer of a delegated completion still wakes the parent
  (#41521), and a stopped parent is told which delegated tasks the Stop
  interrupted (#34499). Snapshot, transcript and resume reads on a deleted
  thread report it missing (#41866, #41874). Inactive threads with an open PR
  branch are kept (#41116); cleanup removes merged subagent worktrees (#41694).
  Idle provider sessions free memory after two minutes (#41174). API bodies
  default to a 1 MiB limit (#41747), early requests get a 503 rather than
  hanging (#41627), and an idle `/ws` behind a proxy no longer drops every 60s
  (#40932). Checkpoint capture no longer walks every reflog (#41177), and T3's
  own git commands do not start auto maintenance (#41200). Review each against
  `crates/`, and remove the item when an equivalent backend test passes.

- **The c7a9fba06 range (2026-11-22 merge) — settlement, queueing,
  delegation and git.** A stop-on-settle action no longer blocks automatic
  settlement (#40489); a merge does not settle an unlinked thread sitting on
  another thread's PR branch (#40564); a skipped settle script logs that its
  worktree is gone (#40627). A shared checkout refuses ref switches while a
  thread works in it (#38271). A missed steer keeps its queue position
  (#40622), a slash command sent mid-turn waits rather than steering (#40316),
  a queued message with no model takes the thread's current pick (#40373), and
  queued messages stop waiting out timed-out checkpoints in a shared folder
  (#40411). `t3_thread_wait` stops polling a first run or an async question
  (#40633, #40604, #40137), and a delegated result reaches its parent when the
  first update fails (#37225). Threads are told when a provider exit kills
  their background work (#40170). A branch rename whose ref moved under a
  locked config counts as done (#40361), a Conventional Commits repository
  gets a Conventional Commit PR title (#40571), and about twenty commits cut
  git process calls in status and ref reads (`GitVcsDriverCore.ts`,
  `GitManager.ts`; e.g. #40533, #40450, #40305). Signed URLs are redacted in
  logs and traces (#40133). Review each against `crates/`, and remove the item
  when an equivalent backend test passes.

- **The bac0508e0 range (2026-11-21 merge) — settlement, delegation, PR
  tools and clones.** A thread does not auto-settle while one of its terminals
  runs a subprocess (#39835). Idle threads compact while a delegated task runs
  (#39766), a delegated task's result keeps the hook's stop reason after
  progress (#37859), child results reach a running Claude turn (#39528), and a
  released provider session ends its tool-call nodes (#39734). Launches whose
  caller goes away still start (#36499). PR watches wake the agent when checks
  finish after a failure (#39596) and say a merge or close wakes it (#39739);
  `watch_pull_request` on a merged PR reports it (#39899); `pull_request_read`
  returns a compact summary by default (#39901); `pull_request_create` pushes
  an unpushed branch (#39903) and opens a draft as a draft (#39772, #39817);
  `pull_request_merge` accepts an abbreviated head SHA (#39906). Cloning a Git
  LFS repository reports progress instead of looking stalled (#39963). Proxied
  usage limits follow the hub's model routing and show on the thread card
  (#30778). Storage cleanup runs a full git status only on removable worktrees
  (#35721), and forge CLIs are not re-probed for plain-git remotes (#40053). A
  slow disk no longer freezes the service while it logs (#39857). Codex threads
  recover after an encrypted-history rejection (#36643). Review each against
  `crates/`, and remove the item when an equivalent backend test passes.

- **The db51b6719f range (2026-11-20 merge) — delegation, side chats,
  compaction, terminals, VCS and preview.** A message from another agent, a
  scheduled task or MCP carries a sender note for the model, skipped when the
  text starts with a command (#39306). Background subagents can delegate after
  the parent turn ends (#38869), delegated wakes name the child thread
  (#39297), self-settle survives a cancelled wake (#39221), and a compacting
  subagent no longer adds a task to its parent (#39455). Archiving a thread
  archives its side chats (#32213). Messages queued behind `/compact` keep send
  order (#39417). Runs no longer stay preparing after a full disk (#28029), and
  threads stay Working during background waits (#38638). Closing a terminal
  stops its background jobs (#34444). The HEAD watch no longer spawns Git in a
  removed worktree (#39294), checkpoints capture workspaces with unreadable
  files (#38862), and VCS status snapshots are bounded (#35631). A linked
  workspace file is previewed only when its target is previewable (#39491),
  signed preview URLs stay out of HTTP logs (#39464), and secret names cannot
  escape the secrets directory (#39483). Pull request watches gain
  `until: "checks" | "merged"` (#38926), which rides the unserved
  `threadPullRequestWatch` capability. Review each against `crates/`, and
  remove the item when an equivalent backend test passes.

- **The d06eaff2f4 range (2026-11-19 merge) — steering, sessions, VCS and
  attachments.** Accepted steers replay after the target turn ends (#38831),
  and steering a running turn carries MCP app model context (#38554). A
  message after a fresh session no longer returns to a pre-clear session that
  background work woke (#38824), and a Resume that carries a context handoff
  asks the agent to continue (#38847). Subagents from earlier turns keep their
  model after history loads (#38724), and a resumed Claude subagent keeps its
  earlier result (#34663). A fork renamed before its first message keeps that
  name (#38683). Provider commits are batched without blocking unrelated
  writes (#38544), and Git status path lookups are batched (#38707). SSH host
  aliases no longer split a repository into separate groups (#38852), and the
  Changes base follows the remote that a recorded base branch tracks (#38543).
  Servers on one machine no longer update a shared provider CLI at once
  (#38849), and managed runtimes prune old versions (#38740). Running a paused
  one-time task by hand no longer deletes it (#38463). RTF, notebook and Mac
  Roman attachment text is extracted more faithfully (#38598, #38605, #38612,
  #38645). Review each against the matching code in `crates/`, and remove the
  item when an equivalent backend test passes.

- **The d7373c44fe range (2026-11-17 merge) — Claude and ACP sessions,
  delegated work, PR watches and settlement.** A Claude request with no answer
  fails after 10 minutes (#37728), a Claude session gone on resume starts fresh
  (#37610), `/clear` resets the context meter (#29961), and background tasks
  survive a failed turn on a live process (#31840). Idle ACP child output no
  longer leaks into root history (#37556), pending ACP tools end when their
  prompt fails (#37537), and history replay keeps whitespace (#37505). A
  `thread_send` follow-up waits only on its own runs' background work (#37793),
  and a child's question no longer waits behind another coordinator's lock
  (#37470). PR watches wake when CI passes before the first sweep (#37741), and
  failing PR link reads back off (#31969). Settlement cleanup skips deleted
  threads (#37833); `t3_thread_launch` refuses an explicit branch that already
  exists (#31279); MCP retries enforce authorization (#37822); checkpoint
  capture stops rehashing unchanged untracked files (#37482); a hung branch name
  no longer holds a new thread in setup (#37538). Review each against the
  matching code in `crates/`, and remove the item when an equivalent backend
  test passes.

- **The 05ccd6bfb5 range (2026-11-16 merge) — run recovery, wake locking,
  terminals, search and VCS.** Work a dead provider process was running no
  longer stays Running (#37325), an ACP agent's open tool call ends when its
  process dies (#37377), and restarts keep prompts the provider never accepted
  (#34413). One busy thread's lock or a stuck wake no longer stalls other
  threads, and a delegated child re-offers only its own parent's wake (#37417,
  #37416, #37399). Terminal output within 2 ms is batched (#37060), and closed
  terminal kills finish before shutdown (#37113). A big first file search no
  longer freezes the server (#37451), and content search recovers from a slow
  first index (#33138). A timed-out branch-totals diff is not rerun until HEAD
  moves (#37455), and a pushed commit no longer reports failure when the final
  status read fails (#32705). Migration `096_RepairStaleTitleRegeneration`
  repairs stale title markers in upstream's projection store (#37364). Review
  each against the matching code in `crates/`, and remove the item when an
  equivalent backend test passes.

- **The bedc8658c3 range (2026-11-13 merge) — watched PRs, turn control,
  scheduled tasks, worktrees and thread tools.** Watched pull requests react to
  check-suite and merge-queue events, baseline existing checks when a watch
  starts, and release the thread hold once checks finish (#35709, #33543,
  #33214, #34884, #35109). Stop/Force-stop races and steer acceptance are fixed
  (#31038, #34912, #34597). A missed fixed-time scheduled slot shows as failed,
  and a recurring task queues one occurrence (#34815, #23609). Commit refuses
  while conflict markers remain and finishes a merge resolved to the current
  tree (#35132, #35778); symlinked worktree spellings count as one checkout
  (#25735). `t3_thread_read` returns the newest items within agent context
  (#33428), and `t3_thread_list`/`t3_thread_launch` report a missing project
  (#29187, #29109). Forks whose source session is gone start fresh (#27729), and
  one unresponsive provider no longer stalls every effect (#35027). Review each
  against the matching Moatless runtime code; remove the item when equivalent
  backend tests pass.

- **Provider recovery and VCS behavior from the 61c3794c32 range need parity review.**
  Imported Claude sessions resume on their first turn (#23219); nested subagent
  completion persists across turns (#23561); delegated children retain replies
  after parent settlement (#23456); settled-parent children do not auto-resume
  after usage limits (#27951); Stop ends a run whose provider already finished
  (#28520). These prevent lost work and stuck Running states. Review the matching
  provider/lifecycle code in Moatless against upstream's `apps/server/src/provider`
  and `orchestration-v2` tests. VCS parity candidates are locale-preserving hooks
  (#27778), forge CLI calls off the checkpoint/start critical path (#28431), and
  cleanup of branches left by failed worktree creation (#28373), under
  `apps/server/src/vcs`. Source-control secret-provider tokens (#27756), Kiro ACP
  (#14693), and Antigravity 1.4.5 failure/subagent handling (#28629) require
  backend integrations, not client switches. Nothing here substitutes for these
  behaviors; remove each item after equivalent backend tests pass, rather than
  retaining an upstream server implementation as evidence of Moatless support.
- **A completed turn should get a full idle window before its provider session
  is reaped.** Upstream's `ProviderSessionReaper` now measures idle time from the
  later of the binding's last-seen timestamp and the thread's session
  `updatedAt`, so a turn that ran longer than the idle timeout is not reaped the
  moment it settles (`apps/server/src/provider/Layers/ProviderSessionReaper.ts`,
  #10689). Relevant to Moatless exactly if it reaps provider CLI sessions on an
  idle timer of its own; a reap mid-flight or immediately after a long turn is
  the symptom.
- **Event replay should release each page as it is consumed.** Upstream replaced
  a recursive `Stream.flatMap` chain — which retained every page it had already
  yielded for the life of the stream — with `Stream.paginate`
  (`apps/server/src/persistence/Layers/OrchestrationEventStore.ts`, #10777). The
  failure mode is memory growth proportional to a thread's whole event history,
  which only shows up on long threads.

Three more arrived in the 2026-09-12 merge:

- **A message sent during context compaction should be queued, not dropped.**
  Upstream's `ProviderCommandReactor` holds a user message that arrives while a
  thread is compacting and replays it when compaction finishes
  (`apps/server/src/orchestration/Layers/ProviderCommandReactor.ts`, #11107). The
  fork has the client half of the same problem already solved — #11103 preserves
  the composer draft across a compaction — so on Moatless the text is not lost
  from the editor, but a message actually sent mid-compaction is the backend's
  problem to hold.
- **A review diff should detect renames.** Upstream's diff builder reports a
  renamed file as one rename rather than a delete and an add
  (`apps/server/src/vcs/GitVcsDriverCore.ts`, #8086). Moatless builds its own
  review diffs, so a rename shows there as two entries until it does the same.
- **A qualified provider model id should survive selection and generation.**
  Upstream stopped dropping the qualifier from Codex's fully-qualified model ids
  when carrying a selection into text generation
  (`apps/server/src/provider/ModelManifest.ts` and
  `src/textGeneration/CodexTextGeneration.ts`, #9921). Relevant to Moatless
  wherever it passes a model selection to a provider CLI by id.

Three more arrived in the 2026-09-13 merge:

- **Listing pull requests should read the projects it was asked about, not every
  project there is.** Upstream's `listWorkspaceProjects` fetched the whole shell
  snapshot and then filtered it; it now asks the projection for the one project,
  or for the listed ids, and scans nothing else
  (`apps/server/src/pullRequest/PullRequestService.ts` and
  `persistence/Layers/ProjectionSnapshotQuery.ts`, #11299). Moatless dispatches
  `pullRequests.summary` for a single thread, so the cost lands on it the same
  way the moment the summary is derived from a list.
- **Usage should read each provider account's own history directory.** Upstream's
  `UsageService` resolves an account's home from its home setting or its
  `CODEX_HOME` / `CLAUDE_CONFIG_DIR` / `GROK_HOME` environment variable, counts
  disabled accounts, and de-duplicates accounts that share a directory
  (`apps/server/src/usage/UsageService.ts`, #11485). Moatless serves
  `server.getUsageSummary` itself, so an account with a custom home reports zero
  there — or double — until it resolves homes the same way.
- **Forgejo and Gitea remotes should be first-class source control.** Upstream
  recognises both hosts and drives them with the `fj` and `tea` CLIs across
  remote identity, pull-request creation and PR sync
  (`apps/server/src/git/GitManager.ts`,
  `project/RepositoryIdentityResolver.ts`,
  `orchestration/PullRequestSyncReactor.ts`, #11436). Moatless owns git and pull
  requests, so a Forgejo or Gitea project is an unrecognised host there
  regardless of what the client can render.

Three more arrived in the 2026-09-14 merge:

- **A thread should not fail to create because a worktree could not be made.**
  Upstream now preflights whether the project cwd is a git repository at all and
  whether the resolved base ref names a real commit, falling back to the project
  checkout instead of failing thread creation (`isRepository` and `hasCommit` in
  `apps/server/src/git/GitWorkflowService.ts`, the preflight in
  `bootstrapProgram`, #6208). Largely moot today — `FEATURES.worktreeSelection`
  is off because Moatless runs each task in its own sandbox and never sets
  `worktreePath` — and recorded because the shape is the one to copy if worktrees
  ever arrive: preflight and degrade, never fail the thread.
- **Work that outlives a tool call should still emit a task lifecycle.**
  Upstream's Grok adapter derives task started/updated/completed runtime events
  from `ToolCallUpdated` payloads for long-running monitors and background
  shells (`apps/server/src/provider/acp/XAiBackgroundTasks.ts`,
  `provider/Layers/GrokAdapter.ts`, #9139). Moatless runs its own agents rather
  than upstream's ACP adapters, so none of the code is reusable — but the
  contract-level behaviour is: the client already knows how to render a task's
  lifecycle, so a Moatless task that spawns a background shell or a watcher
  lights that surface up for free by emitting the same events.
- **A transport-error pattern should not swallow the agent's own diagnostics.**
  Upstream's `transportError` regex gained a `(?!\[internal\])` so a
  `RetriableError: [internal] …` is no longer replaced with a generic "Something
  went wrong communicating with the server"
  (`apps/server/src/provider/acp/CursorTransportFailure.ts`, #11365).
  Cursor-specific and not a fork target; the generalisable part is the failure
  mode. Wherever Moatless normalises sandbox or agent errors into
  transport-versus-agent buckets, an over-broad transport pattern erases exactly
  the diagnostic a person needed.

Seven more arrived in the 2026-09-15 merge:

- **A generated thread title should describe what the user asked for.** Upstream
  reworked title generation so the title is derived from user intent and
  regenerated only when intent actually changes, with a decider
  (`decider.titleRegeneration.test.ts`), a projection field, and a scripted
  evaluation harness over recorded cases
  (`apps/server/scripts/evaluate-thread-titles.ts`,
  `orchestration/Layers/ProviderCommandReactor.ts`, #10720). Moatless titles its
  own threads, so this is the whole behaviour to copy, not a patch — including
  the harness, which is the part that makes "is the title good" answerable
  rather than argued.
- **A title's links should be resolved by the provider that owns them.**
  Upstream moved issue- and PR-reference resolution out of title generation and
  behind `SourceControlProvider`, with GitHub and GitLab implementations
  (`apps/server/src/sourceControl/`, #11844, tidied by #11847). Moatless owns
  source control, so a `#123` in a title stays unresolved text there until it
  does the same lookup.
- **A setup script should be able to block the agent.** #11832's `async: false`
  lets a project setup script finish before the agent's first turn starts.
  The fork already carries the client half — the editor's "Wait for it to finish
  before the agent starts" toggle and the `waitForSetup` → `async: false`
  mapping in `apps/web/src/projectScripts.ts` — so the flag reaches the backend
  on `project.update` today and means nothing until Moatless honours it.
  See _A script runs on the backend_ above.
- **A setup script should not wait on a color probe nobody will answer.**
  Upstream sets `NO_COLOR=1` / `FORCE_COLOR=0` for a setup script, because it
  runs before any terminal client has attached to answer the probe and the
  script otherwise stalls (`apps/server/src/project/ProjectSetupScriptRunner.ts`,
  #11843). Moatless runs scripts in a sandbox terminal with the same
  nobody-is-attached window, so this is a one-line fix with a hang behind it.
- **A config subscription should not refresh providers.** Upstream dropped a
  provider refresh that ran on every `subscribeConfig` (`apps/server/src/ws.ts`,
  #11811). Relevant wherever Moatless does work on subscribe rather than on
  change: every reconnecting client paid for it.
- **Terminal output should not cost a round trip per chunk.** Upstream added a
  send window over `terminal.attach` and `subscribeTerminalEvents` — up to 8
  pending chunks or 64 KiB in flight before it waits for an ack
  (`apps/server/src/terminal/OutputProtocol.ts`, #11407). Moatless serves both
  methods, so a chatty build in a sandbox terminal is latency-bound there in
  exactly the way this fixes.
- **A tight list should stream one item at a time.** Upstream's runtime
  ingestion no longer emits a tight markdown list as one block in paragraph mode
  (`orchestration/Layers/ProviderRuntimeIngestion.ts`, #11833). Moatless builds
  its own assistant stream; see also _A turn arrives whole_ above, which is the
  larger version of the same gap.

Eight more arrived in the 2026-09-16 merge:

- **A rewind should not assume the history is the length it was.** Upstream's
  Claude adapter kept rewind working when a fork changes how many entries the
  transcript holds (`apps/server/src/provider/Layers/ClaudeAdapter.ts`, #11954).
  Moatless forks threads and drives the same CLI, so the same length assumption
  is worth looking for there — the symptom is rewind quietly unavailable on a
  forked thread.
- **A checkpoint capture should reuse the index git already stat'd.** Upstream's
  capture reuses Git index metadata instead of re-walking the tree
  (`apps/server/src/vcs/GitVcsDriver.ts`, #10792). Moatless records its own
  checkpoints and the cost this removes grows with repository size.
- **A fetch and checkout should not redo work it already has.** #11633 reworked
  that path in `apps/server/src/vcs/GitVcsDriverCore.ts`. Moatless cuts no
  worktree, but it clones and checks a repository out into every sandbox, which
  is the same work under another name and is on the critical path of starting a
  task.
- **Git process bursts should be bounded.** Upstream caps concurrent git
  processes at eight with a semaphore, and deliberately exempts the operations
  that are allowed to run long — anything with a raised timeout — so a slow
  checkout cannot sit on a permit (`vcs/GitVcsDriverCore.ts`, #11405). The
  symptom is a server that stops answering its socket while a diff fans out. The
  exemption is the part that is easy to leave out and the part that matters.
- **A preview host should be released when nobody answers the request holding
  it.** Upstream's `PreviewAutomationBroker` releases after an unanswered
  request rather than holding to timeout (`apps/server/src/mcp/`, #11381).
  Moatless hands out preview hosts per task, where a leaked one is held for the
  life of the sandbox.
- **A missing provider executable should name the setting that fixes it.**
  Upstream's Codex provider explains how to configure the binary instead of
  reporting a spawn failure (`provider/Layers/CodexProvider.ts`, #11345).
  Moatless spawns provider CLIs inside a sandbox, where "not found" is both more
  likely and harder for the reader to act on.
- **A provider health check should clean up what it unpacked.** Upstream's
  Antigravity driver stopped leaving a PyInstaller `_MEI` extraction folder
  behind on every check (`provider/Drivers/AntigravityDriver.ts`, #12008). Any
  health check that runs a packed binary on a timer does this; on a sandbox disk
  it fills it.
- **GitHub reads should stay inside the account's quota.** Upstream added a
  GraphQL budget, a rate-limit gate and a read cache across its source-control
  and pull-request providers (`sourceControl/githubGraphQlBudget.ts`,
  `sourceControl/SourceControlRateLimit.ts`,
  `pullRequest/PullRequestReadCache.ts`, #11888). Most of the surfaces this
  feeds are decided out here, but Moatless does its own GitHub reads behind
  `pullRequests.summary` and the task binding, so the budgeting half applies.

Four more arrived in the 2026-09-17 merge, all on the checkpoint path:

- **A large sparse checkout should stay on the fast checkpoint path.** #12154
  streams `git ls-files --full-name --sparse -z -v` under a 4 KiB output cap
  instead of buffering the whole listing, probes once whether this git knows
  `add --sparse`, and pins `sparse.expectFilesOutsideOfPatterns=false` on the
  index commands (`apps/server/src/vcs/GitVcsDriver.ts`, `VcsProcess.ts`,
  `processRunner.ts`). Without it a sparse checkout large enough to blow the
  output limit silently drops to the slow path on every checkpoint. Moatless
  checks repositories out into sandboxes and records its own checkpoints.
- **A checkpoint should be flushed before it is published.** #10944 writes the
  objects and refs to disk before the checkpoint is announced
  (`apps/server/src/vcs/GitVcsDriver.ts`), so a reader that acts on the
  announcement cannot find a ref pointing at an object that is not there yet.
  The failure is a race, so it is rare, unreproducible and permanent when it
  lands.
- **A ready checkpoint should survive a later placeholder.** #8432 stopped a
  placeholder that arrives after the real checkpoint from overwriting it
  (`apps/server/src/orchestration/Layers/ProjectionPipeline.ts`). The symptom is
  a checkpoint that reverts to pending and never comes back, which reads as
  losing the restore point rather than as an ordering bug.
- **A VCS wait should not hold a turn open.** #11970 took the VCS wait off the
  turn-completion path (`orchestration/Layers/ProviderRuntimeIngestion.ts` and
  `orchestration/decider.ts`), so a slow git call between the provider's last
  event and the turn being marked done no longer keeps the turn live. Moatless
  decides turn completion itself and runs git in a sandbox, where that call is
  slower than upstream's.

Eight more arrived in the 2026-09-18 merge, five of them on the checkpoint and
usage paths the previous merge already opened:

- **A file rewind should be refused when the workspace is shared.** #12306 made
  `CheckpointReactor` reject a file-restoring rewind whose cwd is shared with
  another thread or with a nested repository owner, because a checkpoint holds
  the whole checkout and restoring one erases a sibling's uncommitted work
  (`apps/server/src/orchestration/Layers/CheckpointReactor.ts`). Moatless gives
  each task its own sandbox, so the sharing case is rarer — but a workspace with
  nested repositories has the same parent-and-nested overlap inside one task, and
  that half applies directly. The client half of this landed here as a merge
  conflict: upstream added `activeWorktreePath !== null` to the "Revert files
  too" button, which now sits alongside `FEATURES.checkpointFileRestore`.
- **A checkpoint should still be captured when the baseline lookup fails.**
  #12307 stopped `CheckpointReactor` from skipping capture entirely when it
  cannot resolve a baseline, which is the case that silently leaves a turn with
  no restore point at all.
- **A file-search refresh should not run inside checkpoint processing.** #12308
  moved the refresh out of the checkpoint path, where it extended every capture
  by an index walk.
- **A checkpoint should survive an empty nested repository.** #12181 taught the
  capture path that git cannot stage an embedded repository until it has a
  commit, discovering those only after staging fails so an ordinary checkpoint
  pays no extra scan — and cleared a stale private index lock left behind by a
  forced process termination (`apps/server/src/vcs/GitVcsDriver.ts`). Moatless
  checks repositories out into sandboxes where forced termination is the normal
  end of a task, so the lock half is the one to copy first.
- **A provider event log should be bounded before it is serialized.** #12305
  gave `EventNdjsonLogger` a traversal bound and made it log decoded frames
  rather than a second copy of every token delta, with failing accessors
  contained so they cannot escape into provider processing
  (`apps/server/src/provider/Layers/EventNdjsonLogger.ts`). Any backend that
  writes a provider event log to disk grows it proportionally to tokens streamed
  until it does this.
- **Usage totals should survive transcript cleanup.** #12304 keeps canonical
  paths and source fingerprints stable across a root cleanup, so a moved
  transcript is not counted twice and saved totals are not lost
  (`apps/server/src/usage/UsageService.ts`). #10315 is the shared half: when two
  summaries claim one fingerprint the most recently read one wins and the rest
  have that provider's buckets dropped, with environment ids breaking ties so the
  winner is stable (`packages/shared/src/usageMerge.ts`). Moatless serves
  `server.getUsageSummary` itself, so both apply — see also the usage bullet in
  the 2026-09-13 group, which is the same surface.
- **Codex image attachments should be passed by path.** #11050 stopped inlining
  images as base64 into the turn/start request, so the request no longer scales
  with attachment size, and restricted the inlining to images because anything
  else reaches the agent through the path line in the prompt
  (`apps/server/src/provider/Layers/CodexAdapter.ts`). Moatless drives provider
  CLIs with its own adapters and a sandbox adds a hop, so an oversized request is
  more expensive there, not less.
- **Storage should be reclaimed on a schedule the deployment sets.** #11598's
  `apps/server/src/storageCleanup.ts` sweeps worktrees and transcripts against
  retention rules held per machine and per project, with a workspace lease so two
  servers cannot sweep the same directory
  (`apps/server/src/workspace/workspaceLease.ts`). The settings surface and its
  two capabilities are covered by _Capabilities are reported_ above; this bullet
  is the sweeper behind it, which is the part Moatless would have to build. A
  sandbox per task bounds the worktree half, but transcripts outlive the sandbox.

Nine more arrived in the 2026-09-19 merge:

- **A pull request diff too large to hold should not be cached.** #12523 caps a
  cached diff at 512 KiB of patch text, counting UTF-16 storage, and invalidates
  an oversized entry the cache is already holding
  (`apps/server/src/pullRequest/PullRequestService.ts`). Moatless derives
  `pullRequests.summary` itself, and a diff cache with a capacity but no size
  bound is how one enormous pull request pins memory for the life of the process.
- **A checkpoint's git commands should be retried when the failure is a lock or
  a vanished file.** #11665 classifies `…lock: file exists` and
  `no such file or directory` stderr as transient, carries the verdict as a
  `retryable` field on `VcsProcessExitError` (`packages/contracts/src/vcs.ts`),
  and retries the checkpoint-capture operation twice at 75 ms while keeping the
  private index and recovery's outer deadline
  (`apps/server/src/vcs/VcsProcess.ts`). The race is an agent writing files while
  a checkpoint is captured, which a sandbox makes more likely rather than less.
- **A failed settings write should put the secrets back.** #12487 turned the
  secret writes behind `serverSettings` into a change list applied around the
  settings file, with a rollback over the writes already made, so a persistence
  failure no longer leaves a provider key removed or overwritten with nothing to
  restore it from (`apps/server/src/serverSettings.ts`). Moatless stores provider
  credentials itself, and this failure is silent until the provider is next used.
- **A fetch failure should be explained without echoing the remote.** #12485 maps
  four recognised stderr shapes — authentication, unreachable host, missing
  repository, locked ref — onto fixed sentences and leaves anything unrecognised
  as the generic message, because fetch stderr can carry credentials from the
  remote URL (`fetchFailureDetail` in `apps/server/src/vcs/GitVcsDriverCore.ts`).
  Both halves are the point: a persisted error is exactly what a token leaks into.
- **A branch switch should not be readable as a path checkout.** #10574 appends
  `--` to `git checkout <ref>`, so a selection whose ref no longer exists cannot
  be taken as a pathspec and restore files over local edits
  (`apps/server/src/vcs/GitVcsDriverCore.ts`). One argument, with losing
  uncommitted work behind it.
- **Rate limits from a tolerated read should still be recorded.** #12486 keeps
  the Bitbucket rate-limit headers from optional pull-request reads instead of
  discarding the accounting along with the error
  (`pullRequest/BitbucketPullRequestProvider.ts`, `sourceControl/BitbucketApi.ts`).
  Bitbucket is not a fork target; the shape is — wherever Moatless swallows an
  optional host read, the budget was spent whether or not the caller wanted the
  answer.
- **An evicted preview host should be able to register again.** #12535 completes
  the RPC stream on eviction rather than shutting the queue down, so a desktop
  that was merely slow to answer can re-register, and serializes the
  live-generation check with the offer so a route cannot outlive its generation
  (`apps/server/src/mcp/PreviewAutomationBroker.ts`). This is the follow-up to
  the preview-host bullet in the 2026-09-16 group. The client half landed here,
  in `packages/client-runtime/src/rpc/client.ts`.
- **A server should export log records, not only traces and metrics.** #12493
  adds an `otlpLogsUrl` and lifts the shared `otlpResource` out so all three
  signals report one service identity (`apps/server/src/config.ts`,
  `observability/Layers/Observability.ts`). The fork already exports client spans
  to a Moatless collector; this is the server-side half, and the shared resource
  is what makes the three joinable at the collector. #12657 then split the export
  settings per signal (`packages/shared/src/observability.ts`,
  `apps/server/src/config.ts`), so traces, metrics and logs each carry their own
  endpoint and headers — which is what lets one signal go to a different
  collector, or be turned off, without the other two following it.
- **Pull request reads should be batched rather than fanned out.** #11825 reworked
  the GitHub provider so a preview costs far fewer requests, with a measurement
  script to prove it (`apps/server/scripts/measure-pr-preview.ts`,
  `pullRequest/GitHubPullRequestCli.ts`, `pullRequest/gitHubPullRequestJson.ts`).
  Sits beside the GitHub budgeting bullet in the 2026-09-16 group: most of the
  surface is decided out here, but Moatless does its own GitHub reads behind
  `pullRequests.summary`.

Four more arrived in the 2026-09-20 merge:

- **An agent that dies during session start should report its own stderr.**
  #12625 buffers the ACP child's stderr and, when `cursor-agent` exits before the
  session handshake completes, raises the captured text instead of the generic
  session-start failure (`apps/server/src/provider/acp/AcpStderr.ts`,
  `provider/Layers/CursorAdapter.ts`). Moatless launches its own agent processes
  in a sandbox, so the same failure — a bad credential, a missing binary, a
  refused network — reaches a person as "could not start the session" with the
  one line that explained it discarded.
- **An empty provider home should resolve to the default, not to a fresh one.**
  #12624 treats a Claude account whose `homePath` is set but empty as `~/.claude`
  rather than an unset home, so the account shares session continuation with the
  default rather than starting its own transcript directory
  (`apps/server/src/provider/Drivers/ClaudeDriver.ts`). Moatless resolves
  provider homes itself; the symptom is a resumed thread that has forgotten
  everything, on an account that merely had a blank field.
- **A provider permission prompt should be approvable, not just displayed.**
  #7861 adds a `permission` provider-request kind and a `permission_approval`
  canonical request type (`packages/contracts/src/orchestration.ts`,
  `providerRuntime.ts`) and has the Codex adapter raise app permission requests
  through the ordinary approval path
  (`apps/server/src/provider/Layers/CodexProvider.ts`). Both contract members
  landed in this merge, so the client and mobile halves are already here;
  Moatless has to emit the request for the surface to light up, and until it does
  a Codex permission prompt stalls the turn with nothing to answer it.
- **An editor installed outside `PATH` should still be launchable.** #12439 falls
  back from `isCommandAvailable` to the platform's install locations — macOS
  `Applications` bundles, JetBrains Toolbox scripts, Windows program directories
  — before declaring an editor absent (`packages/shared/src/editor.ts`,
  `apps/server/src/process/externalLauncher.ts`). Moot while
  `FEATURES.openInEditor` is off, and recorded because it is the detection
  Moatless would need the day it dispatches `shell.openInEditor`: a GUI editor is
  normally not on the `PATH` of the process asking about it.

Two more arrived in the 2026-09-21 merge:

- **A raised attachment count should not raise the image budget.** #12620 lifts
  the per-message cap from 8 attachments to 100 and adds an 80 MiB aggregate
  image budget beside the existing 10 MiB per-image one, derived once in
  `getProviderAttachmentLimitError` (`packages/contracts/src/orchestration.ts`)
  and applied twice by the server — before decoding, and again as each data URL
  is decoded, so a client whose declared `sizeBytes` is wrong is still caught
  (`apps/server/src/orchestration/Normalizer.ts`). The contract half landed in
  this merge, so the composer here already offers the higher count while the
  aggregate check stays on the server side: Moatless normalizes turns itself,
  and without it a hundred images at the per-image limit is a gigabyte of base64
  bound for a sandbox.
- **Tearing a host down and reclaiming its tooling should be idempotent.**
  #12807 treats shutting down an iOS simulator that is already off as success
  rather than a failure, and #12819 prunes obsolete managed tool versions while
  keeping the current, previous, active and half-installed ones
  (`apps/server/src/device/deviceToolMaintenance.ts`). Moot while
  `FEATURES.deviceHub` is off and none of the `device.*` methods are dispatched,
  and recorded because Moatless tears down sandboxes and installs managed
  tooling on its own schedule: a teardown that errors on an already-stopped
  resource strands the record it was meant to clear, and a reclaim with no
  liveness check deletes the version something is running from.

One more arrived in the 2026-09-22 merge:

- **A repository should say how deep its submodules are cloned.** Upstream reads
  a `worktreeSubmodules` preference — `recursive`, `top-level` or `none` — from
  the project's `t3.json` and the resolved settings, and `GitVcsDriverCore`
  passes it through to the `submodule update` it runs on a new worktree
  (`apps/server/src/vcs/GitVcsDriverCore.ts` and
  `packages/contracts/src/t3ProjectFile.ts`, #12953/#12955). Moatless clones and
  checks a repository out
  into every sandbox, which is where the same preference would apply, and it is
  on the critical path of starting a task: a monorepo with heavy nested
  submodules pays for all of them on every sandbox unless the repository can
  say `top-level` or `none`. The default is `recursive`, so honouring the
  setting is the only change — nothing breaks while it is ignored, it is just
  slower than the repository asked for.

Six more arrived in the 2026-09-23 merge, four of them GitHub-quota work:

- **A provider CLI's version should be checked against a compatibility range.**
  Upstream's `providerCompatibility.ts` reads a per-driver policy off the model
  manifest — a `t3CodeRange`, a recommended version and a list of version ranges
  each carrying `supported` / `unsupported` / `broken` — and attaches a
  `compatibilityAdvisory` to the `ServerProvider` it publishes, which the
  composer renders above the input (#13130). Moatless installs the provider CLIs
  in its own sandboxes and reports them, so it is the side that knows the
  version; without an advisory a user on a broken CLI sees only the failure it
  produces.
- **An explicit provider refresh should bypass the server's own caches.**
  Upstream splits `server.refreshProviders` by its existing `refreshModels`
  flag: a user-initiated refresh force-refreshes the model manifest and the
  provider version cache, while workspace discovery and the background status
  poll keep their timers (`apps/server/src/ws.ts`, #13109). The flag is already
  on the contract, so on Moatless the distinction is served or not served
  entirely in the backend: a Refresh button that returns the same cached answer
  is the symptom.
- **A fresh provider refresh should rescan skills and plugins.** Upstream's
  command palette gained "Restart agent session" (#14542): it stops the
  thread's session and calls `server.refreshProviders` with a new `fresh` flag,
  which makes `apps/server` rescan workspace skills and plugins before the next
  turn starts one. Moatless serves `refreshProviders` and the action is
  ungated, so the session restart works and the rescan is whatever Moatless
  already does; a newly added skill still missing after a restart is the symptom.
- **Background GitHub polling should batch its pull-request reads.** Upstream
  folds its per-PR `gh` calls into batched GraphQL queries, about 74% fewer
  calls (`apps/server/src/sourceControl/GitHubCli.ts`,
  `GitHubSourceControlProvider.ts`, #14673), and adds an optional
  `PullRequestSummary.stack` the client renders only when present. Relevant to
  Moatless exactly if it polls GitHub per PR on a timer.
- **A Claude subagent with its own model should report that model.** Upstream's
  `ClaudeAdapter.ts` stopped attributing a subagent's turns to the parent's model
  (#14540). The same misattribution is likely wherever Moatless reads Claude
  subagent events.
- **A GitHub pull-request probe should not ask for an owner-qualified head.**
  `gh pr list --head` filters on the bare ref name and answers an `owner:branch`
  selector with nothing while still spending a GraphQL call, so upstream drops
  the qualified selectors on GitHub and widens the remaining probe to 100 —
  GitHub prices `first:100` like `first:1` — leaving the owner check to the
  match it already does (`apps/server/src/git/GitManager.ts`, #13200).
- **A background PR sweep should read summaries in one batched request.**
  Upstream batches `gh pr view` reads behind a 10ms request window and a GraphQL
  query built per batch, and widened the sync reactor's concurrency from 8 to 25
  so a sweep's reads land in the same window
  (`apps/server/src/pullRequest/GitHubPullRequestCli.ts` and
  `orchestration/PullRequestSyncReactor.ts`, #13198).
- **A settlement sweep should not re-query a PR it would not settle anyway.**
  Upstream computes `wouldSettle` — does any thread in the group actually settle
  under its project's `sidebarAutoSettleAfterDays` / `sidebarAutoSettleOnMerge`
  — before paying for the uncached re-query that guards the reused-branch race,
  so a resumed thread with settle-on-merge off stops hitting the host every
  minute (`apps/server/src/orchestration/ThreadSettlementReactor.ts`, #13189).
- **A pull request's diff should start at the merge base.** Upstream's
  `readRangeContext` moved its diff stat and patch from `base..HEAD` to
  `base...HEAD` while leaving the commit log two-dot, so a PR description
  written after the base branch advanced describes the branch's own changes
  rather than everything it is behind
  (`apps/server/src/vcs/GitVcsDriverCore.ts`, #13170). Moatless derives its own
  PR diffs, and this is a one-character fix on each command.

Two more arrived in the 2026-09-24 merge:

- **A restart should not replay agent alerts for work that finished before it.**
  Upstream's `AgentAwarenessRelay` records when it started and publishes a
  `completed` or `failed` thread only if that thread's latest turn finished
  after that time (`apps/server/src/relay/AgentAwarenessRelay.ts`, #13340).
  This applies to Moatless only if it pushes turn-finished alerts itself. The
  symptom is a burst of stale "finished" notifications after every backend
  restart.
- **A provider version with a vendor-specific suffix should still match its
  range.** #13328 strips Cursor's build-hash suffix and Antigravity's
  `agy_acp_server_` prefix before matching a version against its range, and it
  restores the ranges for every harness in `model-manifest.json`
  (`apps/server/src/provider/providerCompatibility.ts`). This extends the
  compatibility-advisory bullet above: without the normalisation, those CLIs
  always read as an unknown version.

Three more arrived in the 2026-09-25 merge:

- **A review diff read through a copied index should keep racily clean edits.**
  Upstream copies the index into a temp file for its review preview and then
  rounds the copy's mtime down below the original's, because a copy stamped
  newer than a same-second edit makes git trust the stat cache and report the
  edit as unchanged (`apps/server/src/vcs/GitVcsDriverCore.ts`, #12613). This
  applies wherever Moatless diffs against a scratch `GIT_INDEX_FILE`; the
  symptom is an agent's last edit missing from the review.
- **Codex 0.156 is the floor, with a regenerated app-server protocol.** #13481
  raised the Codex range in `model-manifest.json` and regenerated
  `packages/effect-codex-app-server`. Moatless drives Codex through its own SDK,
  so the version floor and protocol changes are its to track.
- **A Claude account's banked usage resets can be shown and redeemed.**
  #13118 reads and redeems banked resets
  (`apps/server/src/provider/Layers/claudeResetCredits.ts`, behind the
  coordinator renamed to `resetCreditCoordinator.ts`), and #12588/#12799 report
  a Grok account's email so its limits merge across environments. Moatless owns
  provider accounts, so the Usage page shows these only if the backend
  reproduces them.

Four more arrived in the 2026-09-26 merge:

- **Settling a thread should close its idle shells.** #13673 has the terminal
  manager close a settled thread's shells that are not running anything
  (`apps/server/src/terminal/Manager.ts`,
  `project/ProjectSetupScriptRunner.ts`). Moatless owns both the sandbox
  terminals and settlement, so a settled thread's shells stay open there.
- **Usage should read Cursor, OpenCode and Antigravity history.** #10409 adds
  `usage/cursorUsageReader.ts`, `opencodeUsageReader.ts` and
  `antigravityUsageReader.ts`; #13714 adds `cursorKeychainUsageEnabled`, a
  server setting the fork hides under `FEATURES.providerConfiguration` with the
  rest of `UsageProviderSettings`. Moatless serves `server.getUsageSummary`, so
  those providers report nothing until it reads them.
- **Newer Codex models should get the runtime instructions.** #13547 widened
  the model match in `provider/Drivers/CodexDriver.ts` and
  `RuntimeInstructions.ts`, which had silently stopped sending instructions to
  newer Codex models. Relevant wherever Moatless selects instructions by model.
- **Background server work should not scale with every thread or project.**
  #13689, #13691, #13704, #13720 and #13693 stop per-minute git reruns for every
  project, whole-list rebuilds on per-thread settlement, and PR sync scans of
  threads without a linked PR; #13684 checkpoints the SQLite WAL back down after
  large writes. The same shapes apply to the Moatless backend's sweeps.

Three more arrived in the 2026-09-27 merge:

- **A background git fetch should not start `git gc --auto`.** #13812 adds
  `--no-auto-gc` to the status poll's fetch
  (`apps/server/src/vcs/GitVcsDriverCore.ts`): on a repository with missing
  objects the auto gc fails on every fetch and leaves a full-size `tmp_pack_*`
  behind each time, filling the disk. Relevant wherever Moatless polls a
  sandbox checkout's remote.
- **Settlement and PR sweeps should read only threads that can still settle.**
  #13765 scopes `ProjectionSnapshotQuery` reads for `ThreadSettlementReactor`
  and `ThreadPullRequestReactor` to unsettled threads.
- **Idle servers should not wake per session.** #13774 stops the Connect relay
  and `ProviderSessionReaper` from waking on idle sessions
  (`relay/AgentAwarenessRelay.ts`, `provider/Layers/ProviderSessionReaper.ts`).

Four more arrived in the 2026-09-29 merge:

- **A Claude turn should be aborted before its session closes.** #13999 has
  `ClaudeAdapter` interrupt the running query before tearing the session down
  (`apps/server/src/provider/Layers/ClaudeAdapter.ts`), so a stop does not leave
  a turn running against a closed session.
- **Stopping an OpenCode turn interrupted before submission should not hang.**
  #12003 resolves the pending stop when no prompt was ever submitted
  (`apps/server/src/provider/Layers/OpenCodeAdapter.ts`).
- **Usage should survive an oversized transcript record.** #13650 streams
  transcript lines past the size cap and keeps their usage fields rather than
  dropping the record (`apps/server/src/usage/usageTranscriptReader.ts`).
  Moatless serves `server.getUsageSummary` itself, so it applies there.
- **The provider manifest moved.** #14198 marks OpenCode `>=2.0.0` broken and
  pins the recommended version to 1.14.19; #14152 adds `claude-sonnet-5-5`
  (Claude Code `>=2.1.284`) (`apps/server/src/provider/model-manifest.json`).
  Moatless installs and advertises its own provider CLIs and models.

Three more arrived in the 2026-09-30 merge:

- **A provider process that dies mid-turn should settle the turn as an error.**
  #10607 has `GrokAdapter` mark a session terminated on the ACP
  `ConnectionTerminated` event, settle the prompt in flight and report the exit
  as `error` rather than `graceful`, so the next send starts a fresh session
  instead of hanging on a dead one
  (`apps/server/src/provider/Layers/GrokAdapter.ts`). Moatless runs no Grok, but
  the same crash is possible for any provider CLI it drives.
- **A Codex Pro Max account should load.** #14304 adds the `promax` plan label
  and shorter copy for the `ultrafast` service tier
  (`apps/server/src/provider/Layers/CodexProvider.ts`); an unrecognised plan is
  what hid Ultrafast. #14311 regenerates the Codex app-server bindings for Codex
  0.159 and moves the model manifest with it.
- **OpenCode Go limits should merge per credential.** #14209 keys merged usage
  limits by the credential they came from (`packages/shared/src/usageLimits.ts`,
  `provider/Layers/openCodeUsageLimits.ts`), relevant where Moatless serves usage
  limits itself.

One more arrived in the 2026-10-01 merge:

- **A Claude result for a turn Claude started itself should not end the
  user's turn.** #14497 has `ClaudeAdapter` ignore a result whose echoed
  `user_message_uuids` do not include the active turn, or that carries a
  non-human `origin`, so a prompt queued behind a resumed session's background
  report or a peer wake-up keeps its turn open. Without it a `/compact` runs
  with no turn open and the thread is left busy
  (`apps/server/src/provider/Layers/ClaudeAdapter.ts`). Relevant to Moatless
  wherever it maps Claude SDK results to turn completion.

- **Closes when:** the Moatless backend's session reaper reads the later of the
  two timestamps, its thread/session event replay releases consumed pages, its
  compaction path queues in-flight user messages, its review diffs report
  renames, it passes qualified model ids through unmodified, its pull-request
  reads are scoped to the projects asked for, its usage scan follows each
  account's own home, it recognises Forgejo and Gitea remotes, it preflights and
  degrades rather than failing a thread whose worktree cannot be made, it emits
  task lifecycle events for work outliving a tool call, and its error
  normalisation preserves internal agent diagnostics, its titles are generated
  from user intent and resolve their own links, it honours `async: false` on a
  setup script and runs one without a color probe, it does no provider refresh
  on subscribe, it windows terminal output rather than acking per chunk, it
  streams tight list items one at a time, its rewind survives a history that
  changed length, its checkpoint capture reuses index metadata, its clone and
  checkout skip work already done, its git processes are bounded with the long
  operations exempt, it releases a preview host whose request went unanswered,
  it names the setting behind a missing provider executable, its health checks
  clean up what they unpack, its GitHub reads are budgeted and cached, a large
  sparse checkout stays on its fast checkpoint path, its checkpoints are flushed
  before they are published and survive a late placeholder, a VCS wait no
  longer holds a turn open, a file rewind is refused on a shared or nested-owner
  cwd, a checkpoint is captured when the baseline lookup fails and survives an
  empty nested repository, its file-search refresh is off the checkpoint path,
  its provider event log is bounded before serialization, its usage totals
  survive transcript cleanup and its shared scans resolve to the newest, it
  passes provider image attachments by path, it sweeps stale worktrees and
  transcripts against retention rules it reports a capability for, it neither
  caches nor keeps an oversized pull request diff, its checkpoint git commands
  are retried on a lock or a vanished file, a failed settings write rolls its
  secret changes back, a fetch failure is explained without echoing remote
  stderr, a branch switch cannot be read as a pathspec, rate limits survive a
  tolerated host read, an evicted preview host can register again, its log
  records are exported over OTLP under the same resource as its traces, its
  pull request reads are batched rather than fanned out, an agent that dies
  during session start surfaces its own stderr, an empty provider home resolves
  to the default rather than a fresh one, it emits `permission` provider
  requests for approval, its editor detection looks past `PATH`, its attachment
  budget bounds total image bytes rather than only the file count, its
  teardown and managed-tooling reclaim are safe to repeat, its sandbox
  checkout honours the repository's submodule depth preference, it publishes a
  compatibility advisory for the provider CLI version it installed, an explicit
  provider refresh bypasses its own caches, a restart does not replay agent
  alerts for work finished before it, its GitHub head probes drop the
  owner qualifier, its background pull-request summaries are read in one batched
  request, a settlement sweep re-queries only a pull request it would settle,
  its pull request diffs start at the merge base, its review index copy keeps
  racily clean edits, it tracks Codex 0.156's protocol, it surfaces banked
  resets and merged Grok limits, settling closes a thread's idle shells, its
  usage reads Cursor, OpenCode and Antigravity history, newer Codex models get
  its runtime instructions, and its background sweeps read only the threads and
  projects that changed, its status fetches skip auto gc, its settlement and PR
  sweeps read only settleable threads, idle sessions do not wake it, a Claude
  stop aborts the turn before closing the session, an OpenCode stop before
  submission resolves, usage survives oversized transcript records, and its
  provider manifest tracks OpenCode 2 as broken and offers Claude Sonnet 5.5,
  a crashed provider process settles its turn as an error, it loads Codex Pro
  Max accounts and tracks Codex 0.159, OpenCode Go limits merge per
  credential, and a Claude result for a Claude-initiated turn leaves the
  user's turn open, and a reconcile republishes only the events its own
  dispatch appended, so a second server on a shared state directory cannot
  start a duplicate provider turn (#13295). The 2026-10-08 merge adds: idle Codex
  threads are unloaded from the shared app-server (#16917), a refused Claude
  turn keeps its session (#16287), a Claude prompt does not hang on a uuid the
  session already holds (#16897), Claude 5-series models always run 1M context
  (#16908), a background Claude subagent's work shows while its parent is idle
  (#16486), worktrees are freed for terminal thread statuses and after squash
  merges (#15150, #14847) without deleting files hidden by
  `showUntrackedFiles=no` (#15834), replaying a command or opening a long thread
  no longer blocks the server (#17041, #17029), and the orchestrator MCP thread
  list reports and filters on snooze state (#16782). The 2026-10-09 merge adds:
  a message sent during a rollback no longer undoes it (#17079), held queued
  wakes no longer keep delegated tasks running (#17028), long thread message
  sync is paged faster (#17387), shell snapshots stop blocking other database
  reads while they decode (#17141), ACP tool updates stop persisting a snapshot
  per streamed chunk (#16682), agent browser tools stop bloating history and
  respect tab ownership (#16956), authenticated GitHub Enterprise hosts are
  recognised (#11059), and a session's lifetime is enforced (#17370).
  The 2026-10-10 merge adds: pulls and rebases during a turn no longer flood
  its changed-files list (#17161), a pull request can be opened from a dirty
  worktree (#15625), the Claude MCP token stays out of process arguments
  (#17408), a logged-out Claude CLI no longer reports as authenticated
  (#15459), passive terminal output keeps flowing (#17178), and a pending
  subagent question surfaces on its parent thread (#16634).
  The 2026-10-13 merge adds: a confirmed Claude subagent outcome settles that
  task and its child work (#18778, `thread.background-work.settle`'s new
  `subagent` target), Claude thinking before a tool call stays a collapsed
  Thought (#18887), Codex title and branch-name generation no longer starts the
  user's MCP servers (#17058), the event store resyncs a thread holding an event
  type from a newer build (#15937), a migration id clash stops startup instead
  of crash-looping (#15925), cached branch PR lookups start no git process
  (#17063), Forgejo, GitLab and Bitbucket PRs report their head commit (#18463,
  #18608, #18402), configured PR bases resolve to branch names (#18754), and a
  custom model entry with a built-in slug renames that built-in (#18840).
  The 2026-10-14 merge adds: a delegated task can run in its own worktree cut
  from the parent's commit (#19102, `isolation` on the orchestrator MCP
  `delegate_task` and `workspaceStrategy` on the child-launch command), a
  snoozed thread still takes queued automatic wakes (#19099), a failed thread's
  error lookup is indexed rather than scanning every tool item (#18628), SQLite
  stops fsyncing every commit and collects planner statistics on open (#19205,
  #18471), git file paths keep their whitespace (#12465), distinct CI checks
  with overlapping names stay distinct (#19162), Bitbucket review guides
  resolve short-hash heads (#18900), webhook templates avoid catastrophic
  backtracking (#19160), OpenCode timeouts no longer crash the error formatter
  (#12469), Pi loads T3 tool schemas for completion gateways and queues
  turn-start prompts behind native work (#18643, #18639), usage hubs with a
  host-less URL stay listed and one Antigravity account counts once (#11368,
  #19207), and Claude background text generation defaults to Haiku 5.5
  (#18781).
  The 2026-10-15 merge adds: a delegated task's pending question reaches the
  parent's wait as `hasPendingQuestion` on the orchestrator MCP task result
  (#18459, #19521, #19538), a pull request link is stored only when it changes
  and a merged PR is not re-read each turn (#19248, #19344), GitHub reviewers
  include requested teams (#19375), new worktrees survive a concurrent fetch
  (#19411), commit and title generation fall back to the custom model (#19386),
  Claude managed-mcp.json is honoured and a 403 no longer says to log in
  (#18706, #15872), Codex "Always allow this session" works and slow MCP
  servers no longer drop tools (#19635, #19368), CLIs behind mise wrappers no
  longer time out (#19340), cold usage scans stop stalling the server (#19446),
  and one database owner is enforced with exit code 78 (#16102).
  The 2026-10-16 merge adds: resumed Claude subagents keep updating their own
  thread and pick up a parent's renamed worktree branch (#20061, #20079),
  steering no longer ends running subagents (#19210), worktrees shared by
  subagents are cleaned up and orphaned managed worktrees are reported (#19748,
  #19749), superseded history is compacted in the background (#19435), a run
  whose provider stream ends without a terminal event fails instead of hanging
  (#19131), one malformed ACP session update no longer ends the session
  (#20015), a dropped HTTP/2 connection no longer crashes the server (#18378),
  PR refreshes are bounded by each tracker read (#19403), a branch can be deleted
  after its PR merges or closes (#19257), Cursor threads in Auto use Cursor's
  Auto-review (#19712), Grok health checks no longer start its updater (#18075),
  expanding a wide ignored folder no longer classifies every child (#20062), and
  OTLP exports name the machine and build (#19370).
  The 2026-10-17 merge adds: a follow-up sent while a `/compact` or `/logout`
  turn runs is queued behind it rather than steered into it — the client now
  sends `queue` when the active turn cannot take steering, so the backend has to
  accept a queued dispatch mid-compaction (#20184) — threads whose background
  subagent work a restart cut are woken to continue it (#19750), background
  subagents keep the T3 tools after their parent's turn ends and pending
  subagent work carries the owner's `providerInstanceId` (#19751), and a slow
  but healthy Codex is no longer reported Unavailable (#15945).
  The 2026-10-19 merge adds: a conversation message carries `workflowScript:
  true` when its body is a provider-native workflow script, which the timeline
  now renders as phases and agents instead of the raw script (#20857); an ended
  pull request watch reports `endedWatch` so watching again does not repeat news
  the thread already got (#21155); the orchestrator MCP thread list and read
  results carry `pullRequests` (#17454); `vcs.createWorktree` clients always send
  `path: null` and let the server place the worktree (not dispatched here, under
  `projectManagement`); `thread.create` is refused for an existing id (#19704);
  archiving cancels a preparing run (#20073); a parent Stop clears orphaned
  delegated follow-ups (#20310); and workflow members stream their thinking and
  tool calls into their own threads (#20786).
  The 2026-10-20 merge adds: an async question can carry `blocking: false` and
  leave its thread Working (#15430); a terminal resubscribe sends `resume: true`
  so the server does not reopen a closed shell (#18444); `git` diff and status
  results carry `rootPath`, the worktree root their paths are relative to;
  pull request links carry `repositoryWebUrl` (#21575); providers report
  `optionDescriptors` and `installedVersion` (#19519, #19567); slow terminal
  clients no longer queue unbounded output (#18429); file saves no longer
  follow a symlink out of the workspace (#18819); ACP native foreground work
  settles independently and child routing moves between runs (#21614–#21616);
  an empty inactive thread auto-settles (#15783); and new worktrees fetch their
  base branch's own tracked remote (#21032). Each field is optional, so the
  client degrades to its older behaviour until the backend sends it.
  The 2026-10-21 merge adds: `blockedOnThreadWait` marks a turn blocked only on
  another thread, which the client shows as Waiting (#21499, #21500); a stopped
  usage-limit thread no longer auto-resumes (`latestRunStopRequested`, #21114);
  a wake run settles when the provider never opens the wake turn (#19196);
  snooze survives a run's completion (#22202); queued shell updates coalesce
  for a slow socket client (#14859); bare repositories group with same-remote
  projects (#17340); `pullRequests.changeBreakdown` splits a pull request's
  lines into code, tests, generated and docs (#22189, #22255), and the client
  drops the split tooltip when the call fails, since the union already carries
  `UnsupportedMethodError`; and `ProjectReadFile` takes
  `allowMissing` and answers `exists` (#22180).
  The 2026-10-22 merge adds: a new turn stops an abandoned provider turn
  before it starts (#23169); Stop on a delegate always clears it (#22653) and a
  delegate finishes once its leftover work settles (#22709); runs record
  duration and outcome metrics (#22094); idle compaction runs `onReturn` or
  `beforeCacheExpires` per instance (`compactIdleThreads` is now an enum, #23037);
  approval requests can carry `reason` and `fullAccessOverride` (#22546); a
  rejected push reports `push_rejected_by_remote` or
  `push_rejected_non_fast_forward` (#22904); and a project clone can report
  `stalled` (#22780). Each field is optional, so the client shows its older
  generic text until the backend sends it.
  The 2026-10-23 merge adds: `compactIdleThreads` is a boolean on the wire
  again and the mode moved to `idleCompaction` (#23454), so a Moatless
  settings payload that sends the mode should send it there; a
  `threadTitleInstructions` server setting steers generated titles (#21882,
  hidden with `FEATURES.serverBehaviorSettings`); a pull request watch records
  `checksAwaitedSince` and wakes its thread when no check ever reports
  (#23863); shell snapshots on large databases no longer scan every thread
  (#23751); subagent transcript updates stay off the shell stream (#23783); a
  Codex parent resumes once its native children finish (#23840); a Claude agent
  stops when the server that started it dies (#23389); a clone retries over
  HTTPS when the SSH key is refused (#23170); Forgejo merges follow the
  repository's delete-branch setting (#23471); and assets carry a
  `fileRevision` that does not change when the URL is re-signed.
  The 2026-10-25 merge adds: an inactive thread with a persisted open pull
  request link settles; Working holds only background work the agent waits on;
  a deleted thread's worktree and subagents are cleaned up; Stop stops
  subagents again; an agent-started interrupt no longer reads as "by user";
  T3-initiated compactions are quiet and marked with `idleCompaction`, and a
  fork's first `/compact` compacts its inherited history; a pull request watch
  wakes when the remaining checks finish, skipped Forgejo jobs no longer keep
  it pending, and periodic discovery pauses with no foreground client;
  streaming text updates are coalesced;
  ACP idle-agent errors fail the turn and SIGTERM-ignoring terminals are
  killed; and agent-browser and Chrome no longer outlive their agent. Thread
  opens ranking is served (moatless #1302), and so are long-thread paging and
  wire compaction (moatless #1303: `/bounded`, `/history`, and the socket's
  `accept*` opt-ins, V2 only). The socket still re-sends the whole compacted
  projection on every move, and `command_execution` output is sent whole.
  The 2026-10-26 merge adds: a parent is notified when a delegated background
  run finishes, and agents are told to end the turn while delegates run;
  background compactions no longer flip a thread to Working; ended roots stop
  their provider turns; a thread settles right after a shell merge of an
  unlinked pull request, and links agents create from the shell are picked up;
  forked threads take titles from inherited history; superseded turn-item
  snapshots are compacted and committed events publish before writer
  cancellation; worktree setup survives a shell startup prompt; PDFs reach
  Claude as documents; `vcs.status` `localOnly`, asset `disposition:
  "attachment"`, `request_secret` file delivery and on-demand provider
  workspace snapshots (`workspaceSnapshotsOnDemand`) are optional fields the
  client tolerates when absent.
  The 2026-10-27 merge adds: a `/goal` set, clear, pause or resume stops the
  running turn, clears while working and is not echoed as a user message
  (#25426, `orchestration-v2/Orchestrator.ts`, `CommandPolicy.ts`, the Claude
  and Codex V2 adapters); a thread whose worktree was deleted recreates its
  checkout on the next message (#18359, `ProviderTurnStartService.ts`); a
  resumed Claude turn retries an MCP registration that stalled (#25372); and
  new-model badges expire after seven days (#25609, `ModelManifest.ts`).
  The 2026-10-28 merge adds: pending agent questions survive a server restart
  (867112cda0); a hung delegated-stop effect is time-bounded (36d4d711b7); a
  child delivery no longer reopens a completed or settled parent run
  (d033768ec7, 32bf48f428); handoff recovers an interrupted transfer
  (07242abff3); Claude and Codex retry and recovery fixes (531cee6f16,
  fe867b86c8, bc8d02ffd5, 8d94203c17, 740de0e642, b88da91397); OpenCode honours
  the runtime mode (b5af4608ca); parallel worktree creation serializes the
  `.git/config` lock (3b22620a5c); the GitHub token is sent only to its own host
  (80b7b0fd23, security); a Forgejo glob no longer hangs (a846084236);
  renumbered pull requests re-link (3a87681d95); Antigravity paths are contained
  to the workspace (82515785bb, security); MCP tool schemas are compacted
  (bc813670d9); the ACP session index is reused (3b2f958603); cgroup delegation
  for spawned runtimes (4b00290ef0); and terminal grid size syncs on attach
  (49a9e80e0b).
  The 2026-10-29 merge adds: a new thread falls back to another provider when
  the default one is out of usage (#26164), and provider usage refreshes the
  moment a turn hits its limit (#26234); a stale Codex usage limit is not
  replayed (#26331); a watched pull request that merges settles its thread at
  once (#26395 — Moatless reads no pull request for settlement, see
  _Settlement rules Moatless owns_, so this is a decision rather than a fix);
  long thread history loads in bounded pages (#26240); local git status
  publishes before the remote lookup (#21046); completed pull request sweep
  data is released (#25177); outside MCP clients get thread links they can
  open (#26642); agents list snoozed threads across projects in one call
  (#26442); Claude command approvals show the command (#20145) and ACP ID-only
  approvals keep the tracked command (#26647); Cursor subagent results no
  longer fail the parent (#26592); OpenCode subagents follow runtime mode
  changes (#26302); Codex shadow homes share thread writer locks (c4606e564d);
  and remote reconnect and command delays are shorter (#25754).
  The 2026-10-30 merge adds: Stop during a restart no longer leaves the thread
  stuck (#27141), and restart continuations retry failed starts and respect a
  parent's stop (#27222); held queues release agent and scheduled messages once
  the thread completes a run (#27221); `t3_thread_organize` rejects unknown
  arguments instead of archiving the caller (#26718); mark unread no longer
  revives a dismissed wake and works after compaction (#24080, #25286); agents
  yield CPU and memory to the server under pressure (#27176, #27239); commits
  no longer land on a branch switched mid-action (#24473); clone errors and
  traces no longer leak tokens or signed URLs (#24698, #24556); guest links no
  longer return file diffs (#26538, security); and idle servers, run
  preparation, sidebar shell loads and huge checkpoints are much cheaper
  (#27098, #27105, #27106, #27110).
  The 2026-10-31 merge adds: Stop always completes, and an agent that ignores
  it can be force stopped (#27252, `orchestration.forceStopThread`);
  subagents no longer inherit their parent's settlement protections (#26035,
  `provider-core/src/server/subagentProjection.ts`); agents wait on a deploy
  instead of ending the turn (#26681); launched threads step down to a runtime
  mode their provider offers (#26682); deleted worktree threads recover from a
  detached checkout (#26758); a task cancelled as its usage limit lands no
  longer resumes at the reset (#24634); turns no longer start on a provider
  instance being replaced (#24480); event ingestion that cannot write reports
  the database error (#26782); connection tickets stay out of request traces
  (#27904, security); and provider environment variables and Bitbucket/GitCafe
  credentials can come from a secret provider such as 1Password (#27115,
  #27746).
  The 2026-11-02 merge adds: a fork no longer inherits its source's pin,
  auto-settle or delegation state (#28378; already true in Moatless, where
  those are per-viewer follow columns); a worktree thread whose setup failed is flagged rather than
  run in the project checkout (`orchestrationV2WorktreePending`); scheduled
  tasks take a one-shot trigger and interrupted runs stop staying busy
  (#28104, #28474); usage applies a model filter server-side and counts each
  request once (#28952, #29001); and worktree creation spawns fewer git
  processes and lets slow submodule checkouts finish (#28582, #28482).
  Upstream's managed policy (#27197, `packages/contracts/src/managedPolicy.ts`)
  stays absent from Moatless's server config, so its locked-setting UI never
  renders; reproduce it only if an organisation policy is wanted.
  The 2026-11-05 merge adds: interrupting a completion wake keeps its sibling
  wakeups (#28204); usage-limit auto-resume messages are attributed to T3 Code
  (#29838); silent Antigravity ACP prompts time out (#30377); pending questions
  beyond the history page stay answerable (#26435, `threadHistoryPaging.ts`);
  deleted forks leave the projection (#29000); `vcs.reviewDiff` returns file
  metadata first and defers patches through the optional `metadataOnly`,
  `patchesDeferred` and `incomplete` fields (#30567), which the client
  tolerates being absent; a large server config frame is split into parts so a
  slow link does not drop the socket (#23758, `socketFrameParts.ts`); idle agent
  browser tabs free a slot at the 32-tab limit (#24186); and the T3 Connect
  tunnel restarts when Cloudflare drops it (#24946).
  The 2026-11-06 merge adds: a fresh-session send starts the provider without
  the thread's earlier context while keeping its history visible (#30323,
  `freshContext` on the Run); a pending input request can be snoozed (#20058,
  `ThreadSettlementService.ts`); threads follow their worktree's branch when it
  changes (#31599, `WorktreeBranchSync.ts`) and divergence refreshes after a
  merged branch ref moves (#31342); a stopped run no longer shrinks thread
  history to one row (#31266, `threadHistoryPaging.ts`); side chats inherit the
  parent's permissions (#31114); an unreadable saved source-control token no
  longer falls back to another account (#31646) and a settings save no longer
  re-reads it (#31226); `pullRequests.runAction` can reply with a summary
  (#25761); the reviewer list searches past the first page (#22489, `query` on
  `pullRequests.reviewerCandidates`); GitLab gains request-changes, label and
  source-branch actions (#30549, #30518, #30453, #30483); and Claude turns use
  the downloaded model catalog (#31717).
  The 2026-11-07 merge adds: a usage-limit auto-resume survives a server
  restart (#31292) and is not armed for subagents of archived or deleted
  parents (#30363); settling waits for automatic follow-ups (#31815); a command
  id reused for two threads at once succeeds for only one (#18385); a late
  checkpoint keeps the stopped run's baselines (#30830); tool output is
  coalesced before it fills the live buffer (#16317); thread titles survive an
  unavailable text-generation provider (#29607); PR generation stays focused on
  the change (#31819); a branch tracking another local branch no longer shows
  that branch's PR (#30563); and the headless browser closes after five idle
  minutes (#30306).
  The 2026-11-09 merge adds: an idle parent wakes for a delegated result that
  arrives after it settled (#32573); hidden (minimized) GitHub comments and
  reviews stay out of the PR view (#33134) and review-required holds until the
  required reviewers approve (#32395); `glab mr accept` and tea's `pull`/`m`
  count as shell merges (#32400, #32401); side chats start with the parent's
  permission mode and reasoning level (#32315); an agent asks for a sudo
  password through the private secret card (#27748) and a duplicate variable
  row no longer deletes a stored secret (#31337); html tools take a file path
  (#32833); saved preview screenshots keep full resolution (#28255); existing
  agent sessions pick up refreshed linking tools (#26737); Codex tool calls stop
  waiting on reasoning summaries (#31149); and worktree branch allocation is
  batched and cleanup scans skipped when nothing changed (#32934, #32933).
  The 2026-11-10 merge adds: background command results reach a running Codex
  goal (#33268) and Codex `/goal` creates the goal once (#33260); steering
  during a Claude compaction reports stopped, not failed (#33291); delegated
  Claude tasks report the model that ran (#27753); phones get the approval push
  when a subagent waits (#24079); MCP links carry thread titles (#33255) and
  requested WebMCP writes are allowed (#26570); a model picker that opens checks
  for new models and the CLI update that supports them (#33511, #33515);
  Cursor Origin joins the source-control providers
  (`packages/source-control-cursor-origin`, #33093); Pi gains Fast and
  Ultrafast service tiers (#33177); and Antigravity resolves model names from
  usage metadata, prices Gemini Flash effort variants and survives a stale
  Windows Crashpad pipe (#33661, #13809, #26374).
  The 2026-11-14 merge adds: the server config carries the host's clock
  (`serverTime`) so live working timers count against host timestamps despite
  client skew (#36420; absent, clients use their own clock); the thread list
  builds metadata only for the page it returns (#36434) and a thread visit
  stores only its read state (#36233); the auto-settle sweep stops rereading
  every idle branch (#36371); a new thread's first turn starts sooner
  (#35710); other sites can no longer frame the web app (#36395); a send to a
  thread whose worktree cannot be recreated fails instead of reporting started
  (#36251) and turns recreate a worktree folder that lost its checkout
  (#34894); queued scheduled deliveries follow the thread's current model
  (#34149); fetched upstream commits no longer show as agent changes (#36332)
  and turn diffs follow branch switches (#36343); delegated children wait for
  their awaited background work and subagents (#36411, #34958); and agents can
  restyle an environment theme with colors and CSS through new MCP theme tools
  (#35247), which reaches this client only once the backend reports
  `environmentThemes`.
  The 2026-11-18 merge adds the following. Settling a thread closes its waiting
  link cards, and a waiting child run marks its parent waiting. Delegated tasks
  keep their report when a later run ends without text or an awaited Monitor
  ends, and a background result still shows when the turn before fails.
  One-time scheduled tasks are removed after their turn. Claude gains a native
  fork of a running thread and one fresh-session retry after a startup or MCP
  timeout, and a provider switch sent mid-turn is queued. A Codex speed change
  made mid-turn reaches Codex. A refused usage read keeps the last good
  reading. Attachment text extraction covers DOCX, PPTX, RTF and ODF and
  truncates on a Unicode boundary. New worktrees can use sparse checkout
  (`worktreeSparsePatternsPath` in `t3.json`). Saved secrets reach only the
  destination they were saved for, and media streams close when a session is
  invalidated.
- **Then here:** nothing to delete — behaviour to reproduce, not a stand-in.
  Strike each bullet once it is confirmed in the backend, and the entry when the
  last one goes.

## This fork

### The fork's own strings are English in every locale

Upstream localized its web client in the 2026-11-13 merge (#31313, #33161–#33166):
`apps/web/src/i18n` with nine catalogs, a language switcher, and
`useGT`/`<T>`/`msg` in upstream's components. The fork's own surfaces — `/login`,
the sandbox and Artifact panels, gate notices, the version-control page — still
render plain English strings, so a person who picks German reads a mixed page.
Nothing on the backend is needed; `language` is a client setting. Holding it
open: every literal in `apps/web/src/fork/**` and the fork's `// Fork:` JSX.
Closes when `git grep -L "useGT\|<T>\|msg(" -- 'apps/web/src/fork/*.tsx'`
lists only files that render no text; nothing to delete then.

The 2026-11-18 merge brought upstream's `t3code/no-untranslated-copy` lint rule
and the `vp run i18n:check` CI step. The rule flagged 274 fork literals, so
`vite.config.ts` turns it off for the fork-only directories and the files
listed beside them (the `// Fork: the fork's own copy` override), and fork
copy stays out of the catalogs, which `i18n:check` compares against the
source. The cost is that new fork copy in those upstream files is not flagged
either. To shrink it: wrap a file's fork copy, run `vp run i18n:generate` in
`apps/web`, translate the new keys in every locale catalog, and delete the
path from the override. `vp lint` with the override removed is the check;
delete the override when it reports nothing.
The same merge regenerated the catalogs so `i18n:check` passes: that dropped
the keys of upstream copy the fork removed and added the fork's one catalogued
key, the "Version control" settings title, to every locale in English. That key
needs a real translation in each locale.

The 2026-12-02 merge brought General Translation v12 (#46460), which writes
every `gt` call as a tagged template (`` gt`Add project` ``,
`` gt({ context: "…" })`Back` ``, `` gt`Edit ${{ name }}` ``); `msg("…")` call
form still exists upstream. Fork copy inside upstream files that is already
wrapped follows the new form; write any new fork `gt` that way.

### `vi.mock` in fork-only suites

Upstream's `t3code/no-mock-soup-in-tests` lint rule arrived in the 2026-12-12
merge with an allowlist of upstream's own legacy suites
(`oxlint-plugin-t3code/legacy-mock-soup-allowlist.json`). Four fork-only test
files mock modules with `vi.mock`: `apps/web/src/AppRoot.test.tsx`,
`apps/web/src/browser/WebBrowserHost.test.tsx`,
`apps/web/src/components/preview/PreviewView.frame.browser.test.tsx` and
`apps/web/src/fork/MoatlessArtifactChip.browser.test.tsx`. They still run and
pass; what is missing is the shape upstream asks for — pure logic with no
mocks, or a real-app scenario — so a mocked module can drift from the real one
without the test noticing. Holding it open: the `// Fork: fork-only suites`
override in the root `vite.config.ts`, which turns the rule off for those four
paths. Shrink it a file at a time: rewrite the file without `vi.mock`, delete
its path from the override, and `vp run check <path>` is the check. When the
list is empty, delete the override and its bullet under Root Vite Lint Delta.

### Upstream's GitHub star prompt asks Moatless users to star T3 Code

Upstream's `apps/web/src/components/GitHubStarPrompt.tsx` (#27832, #29922),
called from `useComposerSend.ts`, counts sent prompts and after the fifth asks,
once a session and when the viewer is idle, for a star on `pingdotgg/t3code`,
which `sourceControl.star` gives as the server's GitHub account. It asks only
when `sourceControl.starred` succeeds with "no". Moatless refuses that method,
and `alreadyStarred` reads a refusal as `undefined`, which returns before the
toast — so today no Moatless viewer sees it, held off by the refusal rather
than by anything here. Should Moatless ever serve `sourceControl.starred`,
every viewer would be asked to star T3 Code as Moatless's GitHub account. A
`FEATURES` surface would need the backend to list it in `unsupportedSurfaces`
too, so it is left for a person to decide.

- **Check:** `git grep -n 'recordPromptSent' apps/web/src` lists a call that
  no `FEATURES` gate guards.
- **Then here:** either gate `recordPromptSent`'s call on a new surface flag
  the backend opts out of before Moatless serves `sourceControl.starred`, or
  decide the prompt stays and delete this entry.

### Two union entries refuse conditionally; the other eleven were dropped

Eleven methods that declared `UnsupportedMethodError` and never refuse had it
removed once the deployed backend was confirmed to serve them: the seven
`terminal.*`, `subscribeTerminalEvents`, `subscribeTerminalMetadata`,
`git.runStackedAction` and `git.resolvePullRequest`. The check was the one this
entry used to ask for — deployed `serverVersion` is `0.0.31`, the same the
checkout implements; `main` dispatches all eleven with no `unsupported_exit` in
their arms; and terminals work in the deployed app, which is the live proof the
`terminal.*` half is served.

Two of the original thirteen kept the union member, because _dispatched_ is not
_never refuses_: their arm in `crates/t3code/src/lib.rs` still returns
`unsupported_exit` on a real branch, and a client that dropped the member would
fail to decode a refusal it will actually receive.

- `vcs.switchRef` — refuses when the thread already has a checkout. A branch is
  fixed at Task creation, so switching it on an existing thread is unsupported;
  only a draft thread's switch is served (it echoes the ref).
- `git.preparePullRequestThread` — refuses `WorktreeUnsupported`. This surface
  prepares a branch, never a worktree on disk.

- **Check before dropping either:** grep `unsupported_exit` in the method's arm.
  A method whose arm can still reach it keeps the union member; one whose arm
  never can, and which the deployment dispatches, drops it.

### Nothing checks a pull request

Every inherited workflow is `disabled_manually`, including `ci.yml`. The one
active workflow, `build-moatless-t3-image.yml`, builds and pushes the image and
runs no typecheck, lint or test. So a fork PR is green when nothing has been
run, which is how the two Effect-rule suppressions this fork carried reached
`main` unnoticed before they were fixed.

The disabling was deliberate — upstream's CI targets GitHub-hosted runners that
do not start in this fork, and re-enabling `ci.yml` as-is would fail on the
runner label alone. A fork-owned check job on `staging-runners-large` running
`pnpm check` and `pnpm test` is the missing piece, and it needs
the raised heap noted below.

### Three surfaces are decided out and still in the tree

The three are **Clerk / T3 Connect**, **device pairing**, and **T3 backend
session bootstrap**. Each has a tripwire in `docs/fork/inventory.json`, and each
tripwire currently matches — they exist to hold a count steady, not at zero.

For the current sizes, which is the number that decides whether a surface is
worth removing:

```bash
node .agents/skills/fork-upstream-merge/scripts/tripwires.mjs
```

Removing them shrinks the merge surface permanently, which is the argument for
doing it. The argument against doing it piecemeal is that a half-removed auth
path is worse than an unused one, so this wants to be one change per surface.

Pairing is also the largest of the three and the one that leaks into docs — see
below. It is no longer wholly unused: Moatless serves the mobile app's bearer
pairing and the Authorized clients section of `/settings/access`
(`moatless/crates/t3code/src/access.rs`), so removing pairing keeps those and
drops the bundled server's side and `/pair`.

### Mobile testing against Moatless is undocumented because it is unverified

`.agents/skills/test-moatless-web/SKILL.md` is the fork-owned procedure for the
web client: proxy target, single-origin mode, and Moatless cookie sign-in at
`/login`, each verified against a running backend. `test-t3-app` and
`test-t3-mobile` are upstream files kept byte-identical apart from a scope note
at the top routing Moatless web work to the new skill — a rewrite of either
would be a permanent conflict on a doc upstream still maintains, bought for
nothing the note does not already buy.

What stays open is mobile. `test-t3-mobile` pairs a device against the bundled
server, and whether this fork's mobile client can reach a Moatless backend at
all is unknown — so its scope note says the assumption is unverified rather
than substituting a procedure nobody has run. Answering that question is the
work; documenting it is the easy part that follows.

The 2026-09-19 merge widened it. Upstream rewrote `test-t3-app` around a Browser
panel driven from the desktop app (#12414) and gave the mobile client a device
panel that views and controls an agent's devices over a device stream (#12531,
`apps/mobile/src/features/devices/`). Both are paired-device surfaces: each
assumes the bundled server brokering between a client and a registered device,
which is what device pairing is decided out for above. The scope notes were
re-applied over the rewritten skills rather than extended — saying more would
mean asserting something about Moatless that nobody has checked.

### Merges must be merge commits

The 2026-08-02 merge was applied as four cherry-picks. `git merge-base` never
advanced past `0ad91b6e`, so the 2026-08-06 merge replayed 63 commits where 59
were new, re-conflicted 17 files that were already identical to upstream, and
needed a hand reconciliation of the file counts before they made sense.

Nothing is broken now — the base is correct again as of the 2026-08-06 merge
commit. This is a rule, not a repair: **land upstream with a merge commit.** A
cherry-pick moves the code without moving the base, and every later merge pays
for it.

A squash merge does the same. #323 (upstream `fc5ddf3d3c`) was squash-merged
as `f455503fd`, so the 2026-12-03 merge forecast 1013 commits and 180
conflicts instead of 301 and 5. That merge repaired it with
`git merge -s ours fc5ddf3d3c` (tree unchanged) before merging upstream. The
check: `git merge-base main upstream/main` names the upstream commit the latest
tracker entry names. Nothing closes this but merging merge PRs with "Create a
merge commit"; a repository setting that forbids squash would.

### knip reports the fork's unused exports, so the pre-commit hook fails

`vp staged` runs `vp run knip:check` over the whole workspace for any staged
TypeScript or manifest file, and its `--exports` pass finds 27 unused exports
(28 from the 2026-11-19 merge until the 2026-12-06 one),
every one of them fork-owned or fork-reached: the `WsSandbox*Rpc`,
`WsScripts*Rpc`, `WsThreads{GetShell,Browse}Rpc`, `WsSubtasksListRpc`,
`WsArtifactsSetVisibilityRpc` and `WsProjectsGoToDefinitionRpc` consts in
`packages/contracts/src/rpc.ts`, the `*_REFRESH_INTERVAL_MS` / `*_STALE_TIME_MS`
consts in `packages/client-runtime/src/state/`, a few in `apps/web/src/fork/`,
and `buildPairingUrl` / `renderTerminalQrCode` in `apps/server/src/startupAccess.ts`
(left exported when the fork deleted `cli/pair.ts`), with `DEFAULT_TAILSCALE_SERVE_PORT` in
`packages/tailscale/src/tailscale.ts` orphaned by the same deletion.

What it costs: every commit that stages TypeScript fails the hook, so commits
go in with `--no-verify`, which also skips the format and lint the hook would
have run. The 2026-10-30 merge commit was made that way; `verify.mjs` ran format
and lint instead.

What holds it open: the exports themselves. Un-export each, or list the
contract consts in `knip.jsonc`'s ignore, and delete this entry when
`vp run knip:check` exits 0 on `main`.

### The thread details card offers to show rows the fork hides

Upstream's "Choose what to show" menu (#26904, `chat/threadDetailsItems.ts`)
lists every row, including Automations (hidden by `FEATURES.scheduledTasks`) and
Open in editor (hidden by `FEATURES.openInEditor`). Toggling either does
nothing visible. The fork's sandbox row follows the "Environment and worktree"
toggle, since it stands in for that row. Closes with those flags; until then,
filtering `THREAD_DETAILS_ITEMS` in `ThreadDetailsItemsMenu.tsx` by the same
flags is the additive fix.

### `pnpm test` does not test every package

`vp run -r test` leaves packages out, and it exits 0 without them. On
2026-09-07 it reached eleven and never started `t3` (`apps/server`), whose 293
test files cover the whole backend this fork talks to. Which packages it drops
changes between merges: it dropped `apps/web` through 2026-08-16.

It also stops the packages still running as soon as one of them fails. That day
a `@t3tools/desktop` failure truncated `apps/web` and `@t3tools/mobile` after
each had reported hundreds of passing files and before either printed a
summary. Four failing web tests went unreported.

What it costs: a merge that breaks a test in a dropped or truncated package is
green. The 2026-08-16 merge landed four broken web tests that `verify.mjs`
reported nothing about.

What holds it open: nothing fork-owned — root `package.json` has no fork delta,
so this is upstream's task graph, not a fork decision. `verify.mjs` does not use
it: it runs each package that declares a test script as its own
`vp run --filter <pkg> test`, four at a time, lets every one finish, and reruns
only the ones that failed. So run the check, not the raw command:

```bash
node .agents/skills/fork-upstream-merge/scripts/verify.mjs --only test
```

- **Closes when:** `pnpm test` reaches every package that declares a test script
  and lets the packages still running finish.
- **Then here:** delete this entry; `verify.mjs` can go back to `vp run -r test`.

### Node 25 breaks the prompt-stash tests

`apps/web/src/promptStashStore.test.ts` fails with
`TypeError: baseStashStorage.setItem is not a function` — eight tests, on a
file byte-identical to upstream and untouched by any merge. `resolveBaseStorage`
takes the `localStorage` branch because `typeof localStorage !== "undefined"`,
and on Node 25 that global exists as a stub until `--localstorage-file` is
given a valid path, which the runner does not do. The repo pins
`"node": "^24.13.1"`; the machine that hit this ran v25.6.0, and `pnpm` warns
about it on every command.

- **Package:** `@t3tools/web`
- **Open while:** `node -e 'process.exit(process.version.startsWith("v24") ? 0 : 1)'`
  — the gap is the machine's node, so the marker appears on exactly the machines
  that have it.
- **Check:** run the file on Node 24. It passes.
- **Then here:** nothing to delete — this is a version mismatch, not fork code.
  Listed so the next reader does not chase it as a merge regression.

### The desktop suite needs libsecret, which the sandbox does not have

`apps/desktop/scripts/browser-secret-native.test.mjs` fails with
`Command failed: pkg-config --cflags --libs libsecret-1`. The test compiles the
bundled `t3-browser-secret` helper, which reads Chromium's cookie keys from the
Linux keyring, and the sandbox image ships neither `libsecret-1` nor its
pkg-config file. The file is byte-identical to upstream and predates every merge
that has hit it, so `verify.mjs` reports `@t3tools/desktop` failing alone on a
clean tree.

Nothing here is a fork target: `electron-desktop` in `inventory.json` says the
desktop app is kept in tree and is not a compliance target.

- **Package:** `@t3tools/desktop`
- **Open while:** `pkg-config --exists libsecret-1` — it exits nonzero exactly
  when the library the suite needs is absent, so the marker retires itself the
  day the image carries it.
- **Check:** `pkg-config --exists libsecret-1`. Installing `libsecret-1-dev`
  makes the suite green.
- **Then here:** nothing to delete — this is a missing system library, not fork
  code. Listed so the next merge does not chase it as a regression, and so a
  reader knows `@t3tools/desktop` is expected red until the image carries it.

### The sandbox's `/tmp` has no sticky bit, so the Codex token broker refuses it

`apps/server/src/provider/CodexChatGptAuth.test.ts` and
`CodexManagedRuntime.test.ts` fail with `Untrusted IPC parent`. Upstream's
`CodexManagedTokenBroker` (#21786) puts its socket under `os.tmpdir()` only
when that directory is root-owned and sticky, or owned by the user and not
group- or world-writable. The sandbox's `/tmp` was mode `2777`: world-writable
with no sticky bit. On 2026-12-02 it is `1777` but owned by `moatless`, not
root, so the broker still correctly refuses it.

- **Package:** `t3`
- **Open while:** `node -e 'const s = require("fs").statSync(require("os").tmpdir()); process.exit(s.mode & 0o1000 && s.uid === 0 ? 0 : 1)'`
- **Check:** run both files with `TMPDIR` pointing at a `0700` directory the
  user owns. They pass (58 tests on 2026-10-23).
- **Then here:** nothing to delete. The fix is a sticky `/tmp` in the sandbox
  image.

### The sandbox already runs at an OOM score above the one agents raise to

`packages/shared/src/AgentScope.test.ts` (upstream #45874, 2026-12-02 merge)
expects `agentScopeCommand` to raise the child's `oom_score_adj` to
`AGENT_OOM_SCORE_ADJ` (300). Every process in this sandbox already starts at
609, and an unprivileged process cannot lower its score, so the child reads 609. The file is byte-identical to upstream.

- **Package:** `@t3tools/shared`
- **Open while:** `test "$(cat /proc/self/oom_score_adj)" -le 300`
- **Then here:** nothing to delete. The fix is the sandbox's starting score.

### The sandbox's Node predates `Uint8Array.fromBase64`

`apps/server/src/preview/ServerBrowserPage.test.ts`'s "glides the agent cursor
to its target and rings the click on arrival" (upstream #52993, 2026-12-11
merge) runs `recordingEncoderScript` in a Node VM, and the script decodes each
frame with `Uint8Array.fromBase64`. The repository pins Node `26.14.0`; the
sandbox runs `v24.23.0`, which lacks it, so the case throws `TypeError`. In
production the script runs in the preview's browser, which has it. The file is
byte-identical to upstream.

- **Package:** `t3`
- **Open while:** `node -e 'process.exit(typeof Uint8Array.fromBase64 === "function" ? 1 : 0)'`
- **Check:** the case passes under the pinned Node.
- **Then here:** nothing to delete. The fix is the sandbox image's Node.

### The sandbox's own `agy` answers the Antigravity runtime-health test

`apps/server/src/provider/Drivers/AntigravityRuntimeHealth.test.ts`'s
"reports error for an incompatible PATH agy" case expects its fake `agy` 1.5.0
and gets the sandbox image's `/usr/local/bin/agy` 1.5.13, which reports a
healthy runtime. It failed alone on the 2026-12-07 and 2026-12-08 merges; the
file and its driver are byte-identical to upstream.

- **Package:** `t3`
- **Open while:** `! command -v agy >/dev/null`
- **Then here:** nothing to delete. The fix is the sandbox image, or an
  upstream test that does not reach a real `agy`.

### The sandbox's DNS resolves every name, so the peer name-lookup tests fail

`apps/server/src/peer/PeerLinks.test.ts`'s "reaches a peer saved under a host
name while other peers' names do not resolve" and "reaches a peer by host name
while unseen slow names are held and more names queue" (upstream #51284) need
an unknown host to fail to resolve. Here every name, `.invalid` included,
resolves to the egress gateway, so both time out. Both failed alone on the
2026-12-09 merge; the fork has no delta under `apps/server/src/peer`.

- **Package:** `t3`
- **Open while:** `! getent hosts nonexistent-host.invalid >/dev/null`
- **Then here:** nothing to delete. The fix is the sandbox's resolver, or an
  upstream test that stubs name resolution.

### ProcessRunner's busy-server helper test times out in this sandbox

`apps/server/src/processRunner.test.ts`'s "keeps a helper whose replies wait
behind a busy server" (added upstream with #45965, 2026-12-02 merge) fails
alone here: the spawn proxy does not answer within its 1000 ms deadline. The
file and `processRunner.ts` are byte-identical to upstream, and the cause in
the sandbox is not established. The next merge should check whether it still
fails alone, then give this entry an **Open while:** predicate or strike it.

- **Then here:** nothing to delete.

### The sandbox's PID 1 does not reap orphans, so a killed SSH server stays alive

`packages/ssh/src/tunnel.test.ts`'s "a newer client still replaces an older
managed server" (upstream, #29428) asserts the older server is gone with
`process.kill(pid, 0)`. The server is detached, so once killed it is reparented
to PID 1, and the sandbox's PID 1 (`sandbox`) never reaps it: the zombie keeps
its PID and the probe still succeeds. `packages/ssh` carries no fork delta.

- **Package:** `@t3tools/ssh`
- **Open while:** `test "$(ps -p 1 -o comm=)" = sandbox`
- **Check:** run the file under an init that reaps (`tini`, `docker run --init`).
- **Then here:** nothing to delete. The fix is a reaping PID 1 in the sandbox
  image.

### The sandbox's global `insteadOf` rewrites the remote URLs the git tests build

`apps/server/src/vcs/GitVcsDriver.test.ts`, `GitVcsDriverCore.test.ts`
(`ensureRemote` cases), `project/RepositoryIdentityResolver.test.ts` and (since
2026-11-17) `orchestration-v2/RunFinalizationService.test.ts`'s remote-identity
case fail here: the Moatless sandbox's `~/.gitconfig` rewrites `https://github.com/` and
`git@github.com:` to `git+https://github.com/`, so a remote a test adds reads
back as a different URL and `ensureRemote` picks a new name (`origin-1`,
`pingdotgg`) instead of reusing `origin`.

- **Package:** `t3`
- **Open while:** `test -z "$(git config --global --get-regexp '^url\..*\.insteadof$')"`
- **Check:** run the four files with `GIT_CONFIG_GLOBAL=/dev/null`. They pass
  (248 tests on 2026-10-30; `RunFinalizationService.test.ts` 10/10 on
  2026-11-17).
- **Then here:** nothing to delete. The fix is in the sandbox's git setup, or
  `verify.mjs` running the `t3` tests with `GIT_CONFIG_GLOBAL=/dev/null`.

### The sandbox's managed MCP config drops `--strict-mcp-config` from Claude text generation

`apps/server/src/textGeneration/ClaudeTextGeneration.test.ts` fails here with
"text generation must not load configured MCP servers". The sandbox image
carries `/etc/claude-code/managed-mcp.json`, and upstream's
`hasClaudeManagedMcpConfig` (`provider/Drivers/ClaudeHome.ts`) omits
`--strict-mcp-config` whenever that file exists, which the test's fake CLI
rejects. It fails the same way with a cleared environment (2026-12-04).

- **Package:** `t3`
- **Open while:** `test ! -e /etc/claude-code/managed-mcp.json`
- **Check:** `vp test run src/textGeneration/ClaudeTextGeneration.test.ts` in
  `apps/server`.
- **Then here:** nothing to delete. The fix is in the image, or in the test
  stubbing `hasClaudeManagedMcpConfig`.

### Two upstream server tests fail on fork `main` in this sandbox, cause unknown

`apps/server/src/orchestration-v2/CheckpointRollbackService.taskFolder.test.ts`
("symlinked worktrees", both cases: `api` is rewound to `[]` rather than
`['a.txt']`, after about 60s) and `apps/server/src/cloud/serviceProtection.test.ts`
("writes and removes only its drop-ins…": `stderr` carries a path under `/tmp`)
fail alone, with the merged tree and with pre-merge `main`'s `apps/server/src`
(2026-12-04), and with `GIT_CONFIG_GLOBAL=/dev/null`. Neither file nor its
subject is in the fork delta, and neither changed in the 28a4a03a51 range, so
they are not merge regressions; the sandbox cause is not established.

- **Package:** `t3`
- **Check:** run both files in `apps/server`; strike this entry when they pass.
- **Then here:** nothing to delete.

### The sandbox ships a different Playwright headless shell than the lockfile pins

The web package's browser tests launch the `chromium_headless_shell` build the
lockfile's Playwright pins (1248 at 1.64.1); the sandbox image ships whatever
its own Playwright wants under `/opt/playwright-browsers` (1255 on 2026-11-28).
Run bare, every browser test file fails at `browserType.launch: Executable
doesn't exist`. `verify.mjs` compensates: before the test step it asks
`playwright install --dry-run` where the pinned build lives, and when that is
absent it fetches it into `node_modules/.cache/ms-playwright` (about 10 seconds)
and points `PLAYWRIGHT_BROWSERS_PATH` there. A `vp test run` by hand outside
`verify.mjs` still needs the same variable. On 2026-12-02 the sandbox's egress
refused the download (403 from `cdn.playwright.dev`), so every browser file
failed again. Symlinking the image's `chromium_headless_shell-1255` (and
`ffmpeg-1013`) into `node_modules/.cache/ms-playwright` as `-1248` let
`verify.mjs` skip the fetch, and 766 of 768 web files passed against it.
Closes when the image's revision
matches the lockfile's (`ls /opt/playwright-browsers` lists the revision
`pnpm exec playwright install --dry-run chromium-headless-shell` names in
`apps/web`); nothing to delete here then.

### The full suite needs a raised heap

`pnpm test` and `pnpm check` OOM on an 8-core sandbox under `vp`'s default
concurrency. Exit code 137 from a package is the OOM killer and not a failure —
each one passes run on its own, and `nativeReviewDiffHighlighter` in
`apps/mobile` fails only under that pressure.

`NODE_OPTIONS="--max-old-space-size=12288"` is the workaround, and it is a
prerequisite for the CI job above.

Lowering concurrency in the repo is the tempting fix and is not ours to make.
Root `package.json` has no fork delta at all, and upstream leaves `test` at
`vp`'s default concurrency with the flag in hand, so it is a choice, not an
oversight. (`pnpm check` peaked at 13 GiB of anonymous memory on 2026-12-12.)
Capping `test` here would open a fresh delta on a hot upstream file to pay for
one machine size. Raise it upstream, or keep it in the environment.

### OpenCode process-group cleanup tests fail in this sandbox

`packages/provider-opencode/src/server/OpenCodeServerLedger.test.ts` reports
five failures even when run as a single file: killed groups remain visible to
`groupExists`, including an already-exited wrapper and interrupted startup.
This blocks a green full verification; it is not yet established whether the
cause is sandbox process reaping or upstream runtime behavior. The upstream test
and implementation are unchanged by the fork. Do not suppress the assertions.
Close by running that file successfully in the supported runtime and sandbox,
or identifying and fixing the cleanup defect, then delete this entry. No gate or
contract declaration stands in for it.

### CI and the image build run Node 24, not `engines.node`

Upstream pins `engines.node` to Node 26 (#23165). The fork's
`.github/workflows/typecheck.yml` and `docker/Dockerfile` both pin 24.18.1
instead. Node 26's Linux binary needs `libatomic.so.1`, which the
`staging-runners-large` image does not carry, and Node 26 ships no corepack,
which both use to install pnpm. So CI typechecks on a different Node from
the one a developer following `engines.node` runs. Nothing the fork ships needs
26: only upstream's single-executable build does.

The sandbox runs Node 24 too, and since the 2026-11-13 merge upstream's server
tests lean on Node 26: `ProjectionStore.test.ts` and (since 2026-11-15)
`Orchestrator.control-reads.test.ts` call `StatementSync.stat`,
`026_CanonicalizeModelSelectionOptions.test.ts` expects Node 26's SQLite JSON
decoding, `outboundHttp.test.ts` expects fetch to call `setTypeOfService`, and
(since 2026-11-30) `preview/ServerBrowser.test.ts`'s recording cases reach
`Uint8Array.fromBase64`.
None of them is in the fork delta, so each fails here and nowhere else.

- **Closes when:** the runner image carries `libatomic1`, so
  `node-version-file: package.json` starts Node 26, and pnpm is installed
  without corepack.
- **Then here:** restore `node-version-file: package.json` in `typecheck.yml`
  and raise the Dockerfile's `NODE_VERSION` to match.

`apps/web/vite.config.ts` reads the fork's `T3CODE_ALLOWED_HOSTS` beside
upstream's `T3CODE_DEV_ALLOWED_HOSTS`. It stays until deployments inject
upstream's name, at which point it is one line out of Web Vite Delta.
