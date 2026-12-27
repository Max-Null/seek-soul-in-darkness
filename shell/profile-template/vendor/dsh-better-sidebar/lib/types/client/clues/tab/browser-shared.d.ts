import type { ReactNode } from 'react';
import type { ClueCandidate, ClueSourceDescriptor, ClueSourceDisplayDescriptor, JsonValue } from '../../../clues/types.ts';
/** Stable row key of one candidate (the locator is source-normalized JSON). */
export declare function candidateKey(candidate: ClueCandidate): string;
/** Render one source glyph (a factory receives the standard 16px). */
export declare function sourceIcon(sourceId: string, displays: readonly ClueSourceDisplayDescriptor[], size?: number): ReactNode;
/** Local resources use the host's file-type artwork; registrations still win. */
export declare function resourceIcon(candidate: Pick<ClueCandidate, 'sourceId' | 'typeId' | 'locator' | 'title'>, displays: readonly ClueSourceDisplayDescriptor[], size?: number): ReactNode;
/** Folder/scope rows navigate one level; they are never unreadable documents. */
export declare function folderScopeOf(candidate: Pick<ClueCandidate, 'sourceId' | 'typeId' | 'locator'>): JsonValue | undefined;
/** Shared single source selector for the browser and pack member browser. */
export declare function SourceNavigation(props: {
    readonly sources: readonly ClueSourceDescriptor[];
    readonly displays: readonly ClueSourceDisplayDescriptor[];
    readonly activeId: string;
    onChange: (sourceId: string) => void;
}): ReactNode;
/** Whether a LIST request still lacks an explicitly chosen range. */
export declare function listNeedsScope(sourceId: string, scope: JsonValue | undefined): boolean;
/**
 * Whether a SEARCH request still lacks a SEARCHABLE range.
 *
 * A GitHub range is searchable as soon as it names a repository. The Feishu
 * drive root and the wiki-space list are BROWSE-only ranges: the source can
 * list their children but cannot search "everything" without a concrete
 * folder / wiki node. Sending the browse range to search would fail as an
 * `invalid-request`, so the UI asks for the narrower range first.
 *
 * One exception is deliberate: Feishu docs accepts a keyword with NO range at
 * all (`drive +search --query` without a filter searches everything the
 * account can see). The caller passes the query so this global search is
 * allowed; the UI then shows the explicit account-wide range hint.
 */
export declare function searchNeedsScope(sourceId: string, scope: JsonValue | undefined, query?: string): boolean;
/** Whether one input text is a resource URL/path rather than a keyword. */
export declare function looksLikeResource(text: string): boolean;
/** The structured range a scope editor saves for one source. */
export interface ScopeForm {
    repo: string;
    state: 'open' | 'closed' | 'all';
    docsKind: 'drive-root' | 'drive' | 'wiki' | 'wiki-spaces';
    docsToken: string;
    docsSpace: string;
    filesPath: string;
}
export declare const EMPTY_FORM: ScopeForm;
/** Derive the editor's text fields from the persisted scope value. */
export declare function formOf(sourceId: string, scope: JsonValue | undefined): ScopeForm;
/** Build the persisted scope value from the editor form, or a validation error. */
export declare function scopeOfForm(sourceId: string, form: ScopeForm): {
    scope?: JsonValue;
    error?: string;
};
/** A short, human range summary for the bar. */
export declare function scopeSummary(sourceId: string, scope: JsonValue | undefined): string | undefined;
/** The per-source range editor fields. */
export declare function ScopeFields(props: {
    readonly sourceId: string;
    readonly form: ScopeForm;
    onChange: (next: ScopeForm) => void;
}): ReactNode;
