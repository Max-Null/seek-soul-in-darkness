import type { ReactNode } from 'react';
import type { SidebarTeamTaskView } from '../../shared/context-types.ts';
import type { TeamMemberRow } from './team-projection.ts';
export interface TeamBoardProps {
    rootId: string;
    members: readonly TeamMemberRow[];
    tasks: readonly SidebarTeamTaskView[];
    /** Open the shared task window (undefined = create) anchored at the click. */
    onOpenTask: (task: SidebarTeamTaskView | undefined, anchor: HTMLElement) => void;
    /** The strip's own collapse state (the reader's choice, remembered while mounted). */
    collapsed: boolean;
    onToggleCollapsed: () => void;
}
export declare function TeamBoard(props: TeamBoardProps): ReactNode;
