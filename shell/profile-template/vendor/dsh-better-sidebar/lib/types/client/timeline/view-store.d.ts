/**
 * Bounded per-session UI state for the Timeline tab.
 *
 * The official `timeline` tab does not declare `keepMounted: true`, so switching
 * tabs unmounts its body. Keeping view choices, fold state, and per-target
 * discussion drafts here preserves them across tab switches within the same
 * activation while bounding memory (`MAX_SESSIONS = 32`, FIFO eviction).
 */
import type { TimelineFoldLevel } from '../../shared/prefs-shared.ts';
import type { ChronicleFilter } from './chronicle-model.ts';
import type { TimelineAnnotationTarget } from './model.ts';
export type TimelineSection = 'tasks' | 'reports';
export type TimelineDetailTarget = TimelineAnnotationTarget | {
    kind: 'tree';
    tree: string;
};
export interface AnnotationDraft {
    open: boolean;
    text: string;
    id: string | null;
    busy: boolean;
    messageKey: 'timelineAnnotationSaved' | 'timelineAnnotationNotifyFailed' | 'timelineAnnotationSaveFailed' | null;
}
export declare const EMPTY_DRAFT: AnnotationDraft;
export interface TimelineSessionViewState {
    selectedTreeId: string | null;
    section: TimelineSection;
    foldLevelOverride?: TimelineFoldLevel;
    collapsedTaskIds: ReadonlySet<string>;
    toggledStageIds: ReadonlySet<string>;
    expandedFoldGroups: ReadonlySet<string>;
    foldedTaskIds: ReadonlySet<string>;
    chronicleFilter: ChronicleFilter;
    reportLevelFilter: 'all' | number;
    showNoActivity: boolean;
    discussionsOpen: boolean;
    drafts: Readonly<Record<string, AnnotationDraft>>;
}
export declare function targetDraftKey(target: TimelineDetailTarget): string;
export interface TimelineViewStore {
    get: (sessionId: string) => TimelineSessionViewState;
    update: (sessionId: string, patch: Partial<TimelineSessionViewState>) => void;
    updateDraft: (sessionId: string, key: string, patch: Partial<AnnotationDraft>) => void;
    resetDraft: (sessionId: string, key: string) => void;
    subscribe: (listener: () => void) => () => void;
    forgetTree: (sessionId: string, treeId: string) => void;
}
export declare function createTimelineViewStore(): TimelineViewStore;
/** Shared per-activation fallback store when callers do not inject one. */
export declare const sharedTimelineViewStore: TimelineViewStore;
