import type { ReactNode } from 'react';
import type { AgentCardBadgeComponent } from '../agent-card-badges.tsx';
import type { TasksAgentNode, TasksFoldNode, TasksNode, TasksWorkflowNode } from './tasks-model.ts';
export interface TasksGraphProps {
    AgentCardBadges?: AgentCardBadgeComponent;
    nodes: readonly TasksNode[];
    folded: boolean;
    /** Re-fit trigger: the topology root id (a reroot re-centers). */
    rootId: string | undefined;
    onNodeInfo: (node: TasksAgentNode, anchor: HTMLElement) => void;
    onWorkflowInfo: (node: TasksWorkflowNode, anchor: HTMLElement) => void;
    /** Open the shared task window for one task id. */
    onOpenTask: (taskId: string, anchor: HTMLElement) => void;
    /** The control cluster's global fold switch (settled leaves). */
    onToggleFold: () => void;
    /** The fold AGGREGATE's click: reveal THIS group's members only. */
    onExpandGroup: (node: TasksFoldNode) => void;
    /** Fold ONE settled node into its parent's aggregate (the bar's chevron). */
    onFoldNode: (node: TasksAgentNode) => void;
    mode: 'graph' | 'tree';
    onModeChange: (mode: 'graph' | 'tree') => void;
    /**
     * Fallback hint while the root catalog hydrates (the graph twin of
     *  TasksTree's loading row: the same copy key, the same "nothing to show
     *  yet" condition).
     */
    loading?: boolean;
}
/**
 * The shared view-mode toggle (glyph + label) both modes render in their
 *  bottom-right control cluster.
 */
export declare function ViewModeToggle(props: {
    mode: 'graph' | 'tree';
    onModeChange: (mode: 'graph' | 'tree') => void;
}): ReactNode;
/** The fold toggle (expand / re-collapse the settled aggregates). */
/**
 * The cluster's fold switch. Its glyph names the action it will take, not the
 * state it is in: while the settled nodes are folded the button offers to
 * EXPAND (chevron down), and while they are open it offers to FOLD (chevron
 * up, the same collapse direction the cards' own bar buttons wear). The old
 * single checklist glyph read identically in both states, which is what the
 * reader reported as "折叠按钮和展开一样".
 */
export declare function FoldToggleButton(props: {
    folded: boolean;
    onToggleFold: () => void;
}): ReactNode;
export declare function TasksGraph(props: TasksGraphProps): ReactNode;
