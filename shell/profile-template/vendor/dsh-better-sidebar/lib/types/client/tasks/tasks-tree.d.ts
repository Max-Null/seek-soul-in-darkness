import type { ReactNode } from 'react';
import type { AgentCardBadgeComponent } from '../agent-card-badges.tsx';
import type { TasksAgentNode, TasksFoldNode, TasksNode, TasksWorkflowNode } from './tasks-model.ts';
export interface TasksTreeProps {
    AgentCardBadges?: AgentCardBadgeComponent;
    visible?: boolean;
    nodes: readonly TasksNode[];
    folded: boolean;
    /**
     * Nodes whose SUBTREE the reader folded away (the tree's own disclosure, one
     * axis beside the page's settled-leaf rule). A parent not listed here shows
     * its children.
     */
    collapsedIds: ReadonlySet<string>;
    /** One row's disclosure control. */
    onToggleCollapse: (nodeId: string) => void;
    /** 全部收起: hide every subtree. */
    onCollapseAll: () => void;
    /** 全部展开: show every subtree again. */
    onExpandAll: () => void;
    onNodeInfo: (node: TasksAgentNode, anchor: HTMLElement) => void;
    onWorkflowInfo: (node: TasksWorkflowNode, anchor: HTMLElement) => void;
    /** Open the shared task window for one task id. */
    onOpenTask: (taskId: string, anchor: HTMLElement) => void;
    /** The control cluster's page-level fold switch. */
    onToggleFold: () => void;
    /** A fold row's own click: reveal THIS group's members only. */
    onExpandGroup: (node: TasksFoldNode) => void;
    mode: 'graph' | 'tree';
    onModeChange: (mode: 'graph' | 'tree') => void;
    /** Fallback loading row while the root catalog hydrates. */
    loading?: boolean;
}
export declare function TasksTree(props: TasksTreeProps): ReactNode;
