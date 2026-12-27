import type { ReactNode } from 'react';
import type { Context, SidebarSubagentAddress } from '../../shared/context-types.ts';
import type { AgentCardBadgeComponent } from '../agent-card-badges.tsx';
import type { SidebarStore } from '../shell/state.ts';
/**
 * The sidebar's Tasks page.
 * @param props - current session id, visibility, the client context, the
 *   shared store (the prefs drive the default view mode), and the optional
 *   jump-notify hook fired right before `openSubagent`.
 */
export declare function SubagentView(props: {
    AgentCardBadges?: AgentCardBadgeComponent;
    sessionId: string;
    active: boolean;
    ctx: Context;
    store?: SidebarStore;
    onOpenChild?: (address: SidebarSubagentAddress) => void;
}): ReactNode;
