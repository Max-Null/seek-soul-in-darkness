import type { ReactNode } from 'react';
import type { TimelineFoldNode, TimelineGraphNode } from './graph-model.ts';
import type { TimelineProgressPrecision, TimelineTask } from './model.ts';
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
