/** Explicit local-file → native files-tree navigation. No cwd/root inference or host reveal API. */
import type { Context } from '../../shared/context-types.ts';
import type { ClueCandidate, Locator } from '../../clues/types.ts';
import { type SidebarStore } from '../shell/state.ts';
import type { BetterSidebarService } from '../service.ts';
export type FileRevealResult = {
    readonly status: 'revealed' | 'queued';
    readonly sessionId: string;
} | {
    readonly status: 'unavailable';
    readonly reason: 'locator' | 'workspace' | 'session' | 'tree-root-mismatch' | 'changed' | 'host';
};
/** Resolve a workspace-relative locator. Backslash-literal POSIX names cannot be faithfully revealed by the current tree. */
export declare function fileRevealPathOf(locator: Locator, root: string): string | undefined;
/** Queue/reveal a path in its own workspace session; never switch the current conversation. */
export declare function revealClueFile(input: {
    readonly ctx: Context;
    readonly store: SidebarStore;
    readonly service: Pick<BetterSidebarService, 'openTab' | 'isTabEnabled'>;
    readonly candidate: ClueCandidate;
    readonly sessionId: string;
}): Promise<FileRevealResult>;
