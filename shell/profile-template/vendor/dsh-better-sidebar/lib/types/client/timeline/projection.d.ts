import type { Context } from '../../shared/context-types.ts';
import type { TimelineSettings, TimelineView } from './model.ts';
export declare const OFFICIAL_TIMELINE_PLUGIN_ID = "@deepseek-ai/dsh-timeline";
export declare const TIMELINE_PROJECTION = "timeline";
export declare const TIMELINE_CONFIG_ID = "timeline-experimental";
interface ProjectionFace {
    getSnapshot: () => unknown;
    subscribe: (listener: () => void) => () => void;
}
/** Whether the official `@deepseek-ai/dsh-timeline` plugin currently holds `timeline`. */
export declare function officialTimelineInstalled(ctx: Context): boolean;
export declare function timelineFaceOf(ctx: Context, sessionId: string): ProjectionFace | undefined;
/**
 * Subscribe to one session's `timeline` projection.
 * Uses the host slot's `hostView` when passed by `useProjection('timeline')`,
 * falling back to `sessions.binding(sessionId)` and `sessions.list` published values.
 */
export declare function useTimelineView(ctx: Context, sessionId: string, hostView?: unknown): {
    view: TimelineView | null;
    available: boolean;
};
/** Read official `@deepseek-ai/dsh-timeline` settings (`timeline-experimental`) reactively. */
export declare function useTimelineSettings(ctx: Context): TimelineSettings;
/**
 * Visibility-gated minute clock (`setTimeout` aligned to minute boundary,
 * zero `setInterval` timers so steady-state timer ledger stays clean).
 */
export declare function useMinuteClock(active: boolean): number;
export {};
