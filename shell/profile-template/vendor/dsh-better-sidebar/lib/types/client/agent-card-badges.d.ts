import type { ComponentType } from 'react';
import type { TasksAgentNode } from './tasks/tasks-model.ts';
/** A Tasks card exposes only the actual DSH session identity. */
export interface AgentCardBadgeProps {
    readonly sessionId: string;
}
export type AgentCardBadgeComponent = ComponentType<AgentCardBadgeProps>;
/** Inline, non-interactive content contributed to a Tasks agent card. */
export interface AgentCardBadgeDescriptor {
    readonly id: string;
    readonly Component: AgentCardBadgeComponent;
}
export declare function createAgentCardBadges(): {
    register: (descriptor: AgentCardBadgeDescriptor) => () => void;
    Badges: AgentCardBadgeComponent;
    dispose: () => void;
};
export declare function agentCardSessionId(node: Pick<TasksAgentNode, 'id' | 'depth' | 'childAddress'>): string | undefined;
