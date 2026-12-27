import type { ReactNode } from 'react';
import type { SidebarSubagentAddress } from '../../shared/context-types.ts';
import type { TasksAgentNode, TasksWorkflowNode } from './tasks-model.ts';
/**
 * The agent node detail popover.
 *
 * The merged activity is a SUBTITLE, not a fact: it sits under the title in
 * the card's smallest voice instead of filling a row of the key/value grid
 * (where the right-aligned value column ellipsised it at 280px and the label
 * "最近活动" spent a third of the width saying what the position already says).
 * With no process data at all the block renders nothing — a settled node must
 * never claim to be analysing a request.
 */
export declare function AgentNodePopover(props: {
    node: TasksAgentNode;
    /**
     * Whether the host can host a child transcript in its right column. Without
     * it (no `subagentchat` tab type, no right column) the footer is a single
     * main-view button — the choice simply does not exist.
     */
    asideAvailable: boolean;
    onJump: (node: TasksAgentNode, place: 'right' | 'side' | 'main') => void;
    /** Open the shared task window for one of the node's tasks. */
    onOpenTask: (taskId: string, anchor: HTMLElement) => void;
    onClose: () => void;
}): ReactNode;
/** The workflow run detail popover (phases with clickable member rows). */
export declare function WorkflowNodePopover(props: {
    node: TasksWorkflowNode;
    onJumpMember: (address: SidebarSubagentAddress) => void;
}): ReactNode;
