import { type ClueDefaultScopeResult, type JsonValue } from '../../clues/types.ts';
import type { BetterSidebarCluesClientFace } from './registry.ts';
export declare function isGithubClueSource(sourceId: string | undefined): boolean;
export declare function useDefaultClueScope(options: {
    face: BetterSidebarCluesClientFace;
    workspaceId: string;
    sourceId: string | undefined;
    explicitScope: JsonValue | undefined;
    visible: boolean;
}): {
    scope: JsonValue | undefined;
    loading: boolean;
    failed: boolean;
    reason?: ClueDefaultScopeResult['reason'];
    refresh(): void;
};
