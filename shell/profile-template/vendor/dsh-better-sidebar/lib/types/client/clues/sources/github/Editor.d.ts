import type { ClueFormatRenderer } from '../../../../clues/types.ts';
/** Whether one source id is one of the built-in GitHub sources. */
export declare function isGithubSource(sourceId: string): boolean;
/**
 * The `text/markdown` renderer: GitHub title+body, otherwise the S6 text
 * carrier. Never saves by itself.
 */
export declare const githubMarkdownRenderer: ClueFormatRenderer;
