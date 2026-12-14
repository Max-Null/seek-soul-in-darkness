import type { Context } from '../../shared/context-types.ts';
import type { CluesService } from '../service.ts';
import { type SidebarPrefs } from '../../shared/prefs-shared.ts';
import { type ClueToken } from './tokens.ts';
/**
 * The plugin's producer-owned message source kind.
 *
 * Session format v4 rejects the bare `plugin` catch-all; a plugin identifies
 * itself with `plugin:<name>`, which is also what DSH's own v3→v4 migration
 * derives for rows this plugin wrote earlier.
 */
export declare const CLUE_CONTEXT_SOURCE_KIND = "plugin:dsh-better-sidebar";
/** Durable marker carried by every injected context message. */
export interface ClueContextMarker {
    /** The workspace whose bindings/references produced this message (stable host id). */
    readonly workspaceId: string;
    /** Fingerprint of the effective reference list (see {@link clueBindingsFingerprint}). */
    readonly fingerprint: string;
    /**
     * Durable marker kind. `bindings` (or absent, for rows written before this
     * field existed) is the first-turn catalogue; `reference` acknowledges one
     * claimed user message's explicit tokens.
     */
    readonly kind?: 'bindings' | 'reference';
    /** Stable user-message ids acknowledged by a `reference` row. */
    readonly messages?: readonly string[];
}
declare module '@deepseek-ai/dsh-llm' {
    interface MessageSourceMap {
        /**
         * S5 workspace-binding context. The same producer-owned `kind` is shared
         * with side-chat injections; only this variant carries the durable
         * `clueContext` marker used to suppress duplicate injection.
         */
        'dsh-better-sidebar-clue-context': {
            readonly kind: typeof CLUE_CONTEXT_SOURCE_KIND;
            readonly form: 'catalog';
            readonly clueContext: ClueContextMarker;
        };
    }
}
/** One effective reference row of an injection. */
export interface ClueContextEntry {
    readonly kind: 'clue' | 'pack';
    /** The model-facing stable token. */
    readonly token: string;
    /** Escaped display title (never part of the token). */
    readonly title: string;
    /** Current members of a pack binding (empty for a clue row). */
    readonly members?: readonly {
        readonly token: string;
        readonly title: string;
    }[];
}
/** Options of {@link installClueInjection}. */
export interface InstallClueInjectionOptions {
    /**
     * Live side-card preferences (S9 wires the host settings face). Defaults to
     * "every source enabled", which is the documented absent-entry semantics.
     */
    readonly readPrefs?: () => SidebarPrefs;
    /** Maximum binding rows rendered in one message (default 50). */
    readonly maxBindings?: number;
    /** Maximum members listed for one pack (default 20). */
    readonly maxMembersPerPack?: number;
    /** Maximum characters of the injected text (default 4000). */
    readonly maxContextChars?: number;
}
/**
 * Fingerprint one workspace's effective binding list.
 * @param workspaceId - the owning workspace.
 * @param tokens - every effective token (clue + pack), in any order.
 * @returns a short stable digest; order-independent by construction.
 */
export declare function clueBindingsFingerprint(workspaceId: string, tokens: readonly string[]): string;
/**
 * Read the durable marker of one injected message source.
 * @param source - a message source value of unknown provenance.
 */
export declare function readClueContextMarker(source: unknown): ClueContextMarker | undefined;
/** Rendering bounds plus the dynamic local reader identity. */
export interface ClueContextRenderOptions {
    /** Maximum binding rows rendered in one message (default 50). */
    readonly maxBindings?: number;
    /** Maximum members listed for one pack (default 20). */
    readonly maxMembersPerPack?: number;
    /** Maximum characters of the injected binding text (default 4000). */
    readonly maxContextChars?: number;
    /** Root URL of the local reader route (e.g. `http://127.0.0.1:3080`). */
    readonly origin?: string;
    /** The workspace the injected message is scoped to. */
    readonly workspaceId?: string;
    /** The current agent session id sent with every read. */
    readonly sessionId?: string;
}
/**
 * One runnable local read command. The fixed route is the ONLY reader; the
 * agent supplies one exact token and the current session id.
 */
export declare function renderClueReadCommand(input: {
    readonly origin?: string;
    readonly workspaceId?: string;
    readonly sessionId?: string;
    readonly reference: string;
}): string;
/**
 * Render the metadata-only binding catalogue plus the local curl contract.
 * @param entries - effective binding rows, already de-duplicated.
 * @param options - rendering bounds and the local reader identity.
 * @returns the text, or '' when no binding row survived.
 */
export declare function renderClueBindingContext(entries: readonly ClueContextEntry[], options?: ClueContextRenderOptions): string;
/**
 * Render the small per-message read hint for explicit tokens in a claimed
 * user message. No body, no catalogue, no library search.
 */
export declare function renderClueReadHint(tokens: readonly ClueToken[], options?: ClueContextRenderOptions): string;
/**
 * Install the first-step injection listener.
 *
 * @param ctx - host plugin context (events + workspace registry).
 * @param clues - the live clue service.
 * @param options - prefs + rendering bounds.
 * @returns a disposer removing the listener and clearing the re-entry guard.
 */
export declare function installClueInjection(ctx: Context, clues: CluesService, options?: InstallClueInjectionOptions): () => void;
