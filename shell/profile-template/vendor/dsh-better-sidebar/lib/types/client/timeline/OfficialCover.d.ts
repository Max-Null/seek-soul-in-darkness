/**
 * Slot-shadowing integration for the official `@deepseek-ai/dsh-timeline` tab.
 *
 * Registers an occupant on `sidebar.right.pane.tab` with:
 * - `key: '@deepseek-ai/dsh-timeline'` (matching the official tab type id)
 * - `priority: -1` (lower than the official plugin's default `0`, so `SlotCore`
 *   sorts ours first and shadows the official tab body without duplicating
 *   tabs, Start Page cards, or `TaskDock` controls)
 *
 * When the user disables `pluginSettings.timeline.takeover`, this registration
 * is immediately disposed so the official Timeline body resumes without a reload.
 */
import type { ReactNode } from 'react';
import type { Context } from '../../shared/context-types.ts';
import type { SidebarStore } from '../shell/state.ts';
import { type TimelineViewStore } from './view-store.ts';
export interface OfficialTimelineSlotProps {
    ctx: Context;
    store: SidebarStore;
    sessionId: string;
    viewStore: TimelineViewStore;
    useProjection?: (key: string) => unknown;
    useSession?: <T>(selector: (session: {
        running?: boolean;
    }) => T) => T;
    useTabInfo?: () => {
        tab?: {
            visible?: boolean;
        };
        sidebar?: {
            expanded?: boolean;
        };
    } | undefined;
}
export declare function OfficialTimelineCover({ ctx, store, sessionId, viewStore, useProjection, useSession, useTabInfo, }: OfficialTimelineSlotProps): ReactNode;
/**
 * Conditionally cover the official `@deepseek-ai/dsh-timeline` tab body while
 * `timelineTakeoverOf(prefs)` is enabled.
 */
export declare function registerOfficialTimelineCover(ctx: Context, store: SidebarStore): () => void;
