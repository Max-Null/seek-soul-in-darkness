import type { ReactNode } from 'react';
import type { Context } from '../../shared/context-types.ts';
import type { SidebarStore } from '../shell/state.ts';
import type { TimelineViewStore } from './view-store.ts';
export interface TimelinePanelProps {
    ctx: Context;
    store?: SidebarStore;
    sessionId: string;
    /** Host projection view when mounted inside `sidebar.right.pane.tab`. */
    hostView?: unknown;
    /** Host session running flag when supplied. */
    hostRunning?: boolean;
    /** Whether the tab is currently visible to the user. */
    active?: boolean;
    /** Whether the right sidebar is expanded AND this tab is visible (for TaskDock sync). */
    dockOpen?: boolean;
    /** Injectable per-activation state store (defaults to sharedTimelineViewStore). */
    viewStore?: TimelineViewStore;
}
export declare function TimelinePanel({ ctx, store, sessionId, hostView, hostRunning, active, dockOpen, viewStore, }: TimelinePanelProps): ReactNode;
