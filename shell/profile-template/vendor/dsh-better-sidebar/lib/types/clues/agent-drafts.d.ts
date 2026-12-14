/** Fixed loopback POST for an explicitly initiated, already prepared draft. No arbitrary write dispatcher. */
import type { SidebarWebRoute, SidebarWebServer } from '../shared/context-types.ts';
import type { ClueDraftManager } from './drafts.ts';
export declare const CLUE_AGENT_COMMIT_ROUTE_PATH = "/sidebar/agent/clues/commit";
export interface ClueAgentDraftDeps {
    readonly drafts: ClueDraftManager;
    readonly getWebServer: () => {
        readonly port?: number;
    } | undefined;
}
export declare function createClueAgentDraftRoute(deps: ClueAgentDraftDeps): SidebarWebRoute;
/** Parent entry installs this only beside its explicit user-action start handler. */
export declare function installClueAgentDrafts(ctx: {
    readonly webServer: SidebarWebServer;
}, deps: ClueAgentDraftDeps): () => void;
