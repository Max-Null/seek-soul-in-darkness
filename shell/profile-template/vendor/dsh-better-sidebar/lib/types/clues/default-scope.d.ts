import { type ClueDefaultScopeResult } from './types.ts';
/** Reduce supported clone transports to a credential-free canonical repo reference. */
export declare function githubRepoOfRemote(value: string): string | undefined;
/** Resolves without running gh/lark, so it also works before installing either dependency. */
export declare function inferClueDefaultScope(sourceId: string, workspacePath: string | undefined): Promise<ClueDefaultScopeResult>;
