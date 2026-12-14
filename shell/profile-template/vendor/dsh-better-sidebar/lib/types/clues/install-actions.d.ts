import type { Context } from '../shared/context-types.ts';
import { type ClueDraftManager } from './drafts.ts';
import { type ClueActionDelivery, type ClueLocalFileResolver } from './actions.ts';
import type { CluesService } from './service.ts';
import type { ClueRuntime } from './runtime/types.ts';
/**
 * Detect an editable `builtin.files` target and answer the canonical absolute
 * path an agent should edit in place. A remote (or unknown) resource answers
 * `undefined` and keeps the existing draft + fixed-commit flow.
 *
 * The locator is authoritative: a direct resource already carries it, while a
 * clue id is read from the durable library instead of trusting a caller path.
 * `loadEdit` remains the single workspace/session/edit-capability gate, so
 * binary, directory, oversized and non-editable sources are rejected before a
 * prompt exists.
 */
export declare function createLocalFileTargetResolver(clues: Pick<CluesService, 'loadEdit' | 'listClues'>, resolveWorkspacePath: (workspaceId: string) => string | undefined): ClueLocalFileResolver;
export interface InstallClueActionsOptions {
    readonly clues: CluesService;
    readonly runtime: ClueRuntime;
    readonly deliver: (input: ClueActionDelivery) => Promise<{
        readonly deliveryId?: string;
    } | void>;
}
export declare function installClueActions(ctx: Context, options: InstallClueActionsOptions): {
    readonly drafts: ClueDraftManager;
};
