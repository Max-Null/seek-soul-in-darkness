import type { JsonValue } from '../../types.ts';
import type { ClueSourceRegistration } from '../../service.ts';
import type { ClueRuntime } from '../../runtime/types.ts';
/** The explicit browsing ranges of the docs source. */
export type DocsListScope = {
    readonly kind: 'drive';
    readonly folderToken: string;
} | {
    readonly kind: 'drive-root';
} | {
    readonly kind: 'wiki';
    readonly spaceId: string;
    readonly parentNodeToken?: string;
} | {
    readonly kind: 'wiki-spaces';
};
/** The range filter a document search may carry. */
export type DocsSearchScope = {
    readonly kind: 'drive';
    readonly folderToken: string;
} | {
    readonly kind: 'wiki';
    readonly spaceId: string;
};
/** Parse one list scope; absent/invalid is a typed empty-state failure, never "all documents". */
export declare function parseDocsListScope(value: JsonValue | undefined): DocsListScope;
/** Parse one optional search filter. */
export declare function parseDocsSearchScope(value: JsonValue | undefined): DocsSearchScope | undefined;
/**
 * Create the `builtin.feishu.docs` source registration.
 * @param getRuntime - lazy runtime accessor (never called at construction).
 */
export declare function createFeishuDocsSource(getRuntime: () => ClueRuntime): ClueSourceRegistration;
