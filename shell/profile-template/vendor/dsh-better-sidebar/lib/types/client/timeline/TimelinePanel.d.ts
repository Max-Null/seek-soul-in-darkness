/**
 * Main Timeline replacement page (`v7` — Unified Hierarchy & Sidebar UI Kit):
 * - Flush 36px underline-tab Header (`任务` / `时间脉络`), multi-plan switcher
 *   (only when >1 plan), whole-plan Play/Pause, and overflow menu
 * - Calm 3-line Plan Summary on `bg-layer-1`: Title + `StatusBadge` + tabular %,
 *   ONE continuous 4px `SegmentedProgress` bar, and honest Active Work + ETA line
 * - Unified Sidebar `Chip` filter strip + compact fold-level `Menu` (`stage` / `leaf` / `none`)
 * - Single-line `待操作` notice only when latest report has `userActions`
 * - ONE unified task presentation (`TimelineTree`) supporting both serial elbows and
 *   native 2-column parallel swimlanes
 * - Bottom Discussions Drawer shown on `任务` tab (hidden on `时间脉络` where
 *   discussions are already inline)
 * - Hidden `<span className="dsh-timeline" data-timeline-dock-open={...} hidden />`
 *   for composer `TaskDock` synchronization
 */
import { type ReactNode } from 'react';
import type { Context } from '../../shared/context-types.ts';
import type { SidebarStore } from '../shell/state.ts';
import { type TimelineViewStore } from './view-store.ts';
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
