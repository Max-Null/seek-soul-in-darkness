/**
 * S9 host assembly: install the COMPLETE clue stack for one plugin mount.
 *
 * S1–S8 each export an independently tested installer; this module is the ONE
 * place that composes them into the running host, so no sub-spec had to edit
 * the plugin entry (`src/index.ts`) while the others were still in flight.
 *
 * Wiring order is fixed by the service construction cycle (EXEC-CONTRACTS §3):
 * 1. build the built-in source registrations FIRST, capturing a LAZY runtime
 *    getter — they are passed into `installClues`, which constructs the clue
 *    service, while the runtime that serves them is built afterwards;
 * 2. `installClues(ctx, { builtinSources })` — durable store, local-file
 *    source, `clues.*` API seam and the `betterSidebarClues` service;
 * 3. `installCluesRuntime(ctx, clues)` — the one shared dependency/connection
 *    runtime plus `clues.dependencies.*` / `clues.connections.*`;
 * 4. register the GitHub/Feishu dependency + connection definitions on it;
 * 5. the first-turn context injection (the read route itself is mounted by the
 *    plugin entry because it is the one deliberate loopback auth exception);
 * 6. the share service and its four raw `/sidebar/clues/share/*` routes;
 * 7. one read-only workspace lookup for the client (session → workspace id).
 *
 * Lifecycle: every registration is owned by a `ctx.effect` disposer (the
 * installers register their own; this module registers the rest), so an HMR
 * reload releases the previous mount before the new one starts. Persisted
 * clues, packs, pins, bindings and snapshots are never touched by teardown.
 *
 * Nothing here logs secrets, reads a credential, installs a CLI or authorizes
 * an account: those are explicit S2 operations.
 */
import type { Context, SidebarHttpRequest } from '../shared/context-types.ts';
import type { SidebarPrefs } from '../shared/prefs-shared.ts';
import type { CluesService } from './service.ts';
import type { ClueRuntime } from './runtime/types.ts';
import { type CluesShareService } from './share/index.ts';
import { type GithubSourcesInstall } from './sources/github/index.ts';
import type { FeishuSourcesBundle } from './sources/feishu/types.ts';
/**
 * The client-facing workspace lookup (session → host workspace id).
 *
 * Clue APIs address a workspace by its STABLE host id, and the browser's
 * workspace list exposes the id too on DSH 0.2.1; older/trimmed shells expose
 * only path + session membership. This method is the authoritative fallback:
 * the HOST resolves the session's registered workspace through the same
 * `workspaceRegistry.resolveByPath` the S5 injection uses (a registry lookup,
 * not a cwd guess — an unregistered directory answers "no workspace").
 *
 * It is read-only and returns only the id, never a path, so it grants no
 * filesystem capability a caller did not already have.
 */
export declare const CLUES_WORKSPACE_FOR_SESSION_API = "clues.workspaceForSession";
/** Result of {@link CLUES_WORKSPACE_FOR_SESSION_API}. */
export interface CluesWorkspaceForSessionResult {
    /** The registered workspace id, or null when the session has none. */
    readonly workspaceId: string | null;
}
/** Options of {@link installClueStack}. */
export interface InstallClueStackOptions {
    /**
     * Live Side card preferences. Read at injection time (never captured), so a
     * source switch applies to the next new session without a reload. Omitting
     * it keeps the documented "absent entry = enabled" semantics.
     */
    readonly readPrefs?: () => SidebarPrefs;
    /**
     * The plugin's browser-trust fence. Applied to EVERY share route PER
     * REQUEST (never once at mount), exactly like the plugin's other routes.
     */
    readonly fence: (req: SidebarHttpRequest) => boolean;
}
/** Everything {@link installClueStack} installed (integration tests inspect it). */
export interface InstalledClueStack {
    readonly clues: CluesService;
    readonly runtime: ClueRuntime;
    readonly share: CluesShareService;
    readonly github: GithubSourcesInstall;
    readonly feishu: FeishuSourcesBundle;
}
/**
 * Install the whole clue feature for one host mount.
 * @param ctx - the host plugin context (profile home, sessions, webServer, tools).
 * @param options - live prefs + the per-request browser-trust fence.
 * @returns the live services (also published on the context by the installers).
 */
export declare function installClueStack(ctx: Context, options: InstallClueStackOptions): InstalledClueStack;
