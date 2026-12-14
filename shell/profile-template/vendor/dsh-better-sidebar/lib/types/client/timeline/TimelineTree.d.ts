/**
 * Unified Timeline Task View (`v7`):
 *
 * Single cohesive hierarchy for ALL tasks (no dual `tree` vs `graph` mode split):
 * - L1 Top-level stages render as crisp `bg-layer-1` section bars with a 2px
 *   bottom progress hairline, chevron toggle, optional weight share, and tabular
 *   progress + leaf count. Completed stages auto-collapse by default under the
 *   highest fold level (`foldLevel === 'stage'`).
 * - L2+ Serial children render on `bg-base` with crisp `border-l2` tree elbow
 *   connectors (`├─` / `└─`), quiet hover quick actions, and subtle 2px left
 *   status indicator on active/blocked leaves.
 * - Parallel groups (`task.mode === 'parallel'`) natively fan out their children
 *   into responsive 2-column side-by-side swimlanes right in place (gracefully
 *   stacking to 1 column on narrow viewports).
 * - Full keyboard navigation (`ArrowUp`/`ArrowDown`/`ArrowLeft`/`ArrowRight`/`Home`/`End`/`Enter`/`Space`).
 */
import { type ReactNode } from 'react';
import { type TimelineProgressPrecision, type TimelineTask } from './model.ts';
import type { TimelineFoldNode, TimelineGraphNode } from './graph-model.ts';
import type { TimelineDetailTarget } from './view-store.ts';
export interface TimelineTreeProps {
    visible?: boolean;
    treeId: string;
    nodes: readonly TimelineGraphNode[];
    decimals: TimelineProgressPrecision;
    selectedKey?: string;
    autoFoldStages?: boolean;
    onSelectTarget: (target: TimelineDetailTarget) => void;
    onQuickComment?: (target: TimelineDetailTarget) => void;
    onQuickControl?: (task: TimelineTask, action: 'pause' | 'resume') => void;
    onToggleCollapse: (taskId: string, isAutoFoldedDoneStage?: boolean) => void;
    onExpandGroup: (group: TimelineFoldNode) => void;
}
export declare function TimelineTree(props: TimelineTreeProps): ReactNode;
