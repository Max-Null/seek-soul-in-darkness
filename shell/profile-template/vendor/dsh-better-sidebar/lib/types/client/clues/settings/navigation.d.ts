/**
 * S8 settings navigation (deep links) — node-free, no React dependency.
 *
 * The Side card section is reachable from more than one place: the DSH
 * settings shell's own nav (the existing entry) and the clue Tab's gear (S9),
 * which must land on the Clue sources group and can name one source to
 * configure. Both entry points render the SAME component and share the SAME
 * settings document; this module only carries the in-product navigation
 * intent, never a second store:
 *
 * - `openClueSettings(target)` publishes a one-shot target;
 * - a mounted section subscribes, switches the group and (with a source id)
 *   opens that source's S6 config window;
 * - the target is CONSUMED by the receiving section, so reopening the
 *   settings dialog later does not replay an old deep link.
 *
 * The state is module-level on purpose: the settings surface and the Tab live
 * in the same browser bundle (one client activation), and there is exactly one
 * settings dialog at a time. A throwing subscriber never blocks the rest.
 */
/** The settings groups, in navigation order (approved S8 spec §2). */
export declare const CLUE_SETTINGS_GROUPS: readonly ["general", "tabs", "viewers", "sources", "appearance"];
/** One settings group id. */
export type ClueSettingsGroup = (typeof CLUE_SETTINGS_GROUPS)[number];
/** A requested landing spot inside the section. */
export interface ClueSettingsTarget {
    readonly group: ClueSettingsGroup;
    /** Open this source's configuration window after switching groups. */
    readonly sourceId?: string;
}
type Listener = (target: ClueSettingsTarget) => void;
/**
 * Ask every mounted settings surface to land on `target`.
 * @param target - the group and optional source id to show.
 */
export declare function openClueSettings(target: ClueSettingsTarget): void;
/**
 * Observe deep links while a settings section is mounted.
 * @param listener - invoked with each published target.
 * @returns the disposer removing exactly this listener.
 */
export declare function subscribeClueSettingsTarget(listener: Listener): () => void;
/** The pending target without consuming it (render-time peek). */
export declare function peekClueSettingsTarget(): ClueSettingsTarget | undefined;
/**
 * Take the pending target (clears it so it is applied exactly once).
 * @returns the target, or undefined when no deep link is pending.
 */
export declare function consumeClueSettingsTarget(): ClueSettingsTarget | undefined;
export {};
