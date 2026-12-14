/**
 * Unified Timeline graph/tree model: transforms one `TimelineTree` +
 * `measureAll` + `prioritiesOf` + discussion counts + fold/collapse sets
 * into a single pre-order list of nodes (`plan`, `task`, `fold`) consumed by
 * BOTH `TimelineGraph` and `TimelineTree` so switching views preserves fold
 * and collapse states identically.
 */
import type { TimelineFoldLevel } from '../../shared/prefs-shared.ts';
import type { TimelineAnnotation, TimelineMeasure, TimelineMode, TimelinePriority, TimelineStatus, TimelineTask, TimelineTree } from './model.ts';
export interface TimelinePlanNode {
    kind: 'plan';
    id: string;
    parentId: undefined;
    depth: 0;
    tree: TimelineTree;
    status: TimelineStatus;
    measure: TimelineMeasure;
    leafDone: number;
    leafTotal: number;
    discussionCount: number;
    unresolvedDiscussionCount: number;
}
export interface TimelineTaskNode {
    kind: 'task';
    id: string;
    parentId: string;
    depth: number;
    task: TimelineTask;
    measure: TimelineMeasure;
    effectivePriority: TimelinePriority | null;
    inheritedPriority: TimelinePriority | null;
    isGroup: boolean;
    childCount: number;
    doneLeafCount: number;
    totalLeafCount: number;
    hasEqualSiblingWeights: boolean;
    collapsed: boolean;
    siblingIndex: number;
    weightShare: number;
    estimatedRemainingMs: number | null;
    parentMode: TimelineMode;
    discussionCount: number;
    unresolvedDiscussionCount: number;
}
export interface TimelineFoldNode {
    kind: 'fold';
    id: string;
    parentId: string;
    depth: number;
    count: number;
    memberIds: readonly string[];
    previews: readonly string[];
    parentMode: TimelineMode;
}
export type TimelineGraphNode = TimelinePlanNode | TimelineTaskNode | TimelineFoldNode;
export interface TimelineGraphEdge {
    from: string;
    to: string;
    mode: TimelineMode;
    isFold: boolean;
}
export declare function planNodeId(treeId: string): string;
export declare function foldNodeId(parentKey: string): string;
export type TimelineStatusFilter = 'all' | 'unfinished' | 'active' | 'blocked';
export interface BuildTimelineGraphOptions {
    tree: TimelineTree;
    measures: ReadonlyMap<string | null, TimelineMeasure>;
    priorities: ReadonlyMap<string, TimelinePriority | null>;
    annotations: readonly TimelineAnnotation[];
    /** Preferred fold aggressiveness (`'stage'` collapses completed main tasks + sibling leaves; `'leaf'` folds leaves only; `'none'` disables auto-fold). */
    foldLevel?: TimelineFoldLevel;
    statusFilter?: TimelineStatusFilter;
    unwrapSingleRoot?: boolean;
    foldedIds: ReadonlySet<string>;
    expandedGroups: ReadonlySet<string>;
    collapsedIds: ReadonlySet<string>;
    toggledStageIds?: ReadonlySet<string>;
}
/**
 * Build the ordered node list for Outline and Flow views.
 * - `plan` node is always depth 0 (`plan:${tree.id}`)
 * - Retired tasks are excluded (same as `measureAll`)
 * - Optional `statusFilter` keeps matching leaves and their ancestor groups
 * - Optional `unwrapSingleRoot` hoists a lone root group whose title matches
 *   `tree.title` to eliminate triple title repetition and an extra indent level
 * - Completed sibling leaves fold in-place per contiguous run when `statusFilter === 'all'`
 */
export declare function buildTimelineGraphModel(options: BuildTimelineGraphOptions): TimelineGraphNode[];
export declare function timelineEdges(nodes: readonly TimelineGraphNode[]): TimelineGraphEdge[];
