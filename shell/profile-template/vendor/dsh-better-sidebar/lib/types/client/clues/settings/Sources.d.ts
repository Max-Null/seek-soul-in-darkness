import type { ClueSourceDescriptor, ClueSourceDisplayDescriptor } from '../../../clues/types.ts';
import type { SidebarPrefs } from '../../../shared/prefs-shared.ts';
import type { ClueWindowSurface } from '../../shell/prefs.ts';
import type { ClueSourceStatus } from './status.ts';
/** Props of the whole sources panel. */
export interface ClueSourcesPanelProps {
    readonly sources: readonly ClueSourceDescriptor[];
    readonly displays: readonly ClueSourceDisplayDescriptor[];
    /** Derived state per source id (absent = unchecked, never fabricated ready). */
    readonly statuses: ReadonlyMap<string, ClueSourceStatus>;
    /**
     * The full shared preferences object. The "absent entry means ON" rule is
     * S1's (`prefs-shared.ts`); the panel calls those helpers instead of
     * re-deriving `!== false` locally, so a future default change is one edit.
     */
    readonly prefs: SidebarPrefs;
    /** Row-addressed save failures (`source:<id>`, `packs`, `batch`). */
    readonly writeErrors?: Readonly<Record<string, string>>;
    readonly loading: boolean;
    /** The catalogue request failed; Retry is offered. */
    readonly error: string | null;
    /**
     * A status probe failed even though the catalogue may be known. Unlike
     * `error`, this line does NOT pretend the source list itself is unknown:
     * the affected rows already say request-failed.
     */
    readonly statusError: string | null;
    /**
     * Whether the catalogue was actually read. Before that, the stored
     * preference maps cannot be classified as "configured but unloaded" — doing
     * so would falsely label every known source as a missing plugin.
     */
    readonly catalogueLoaded: boolean;
    onToggleSource: (sourceId: string, next: boolean) => void;
    onToggleMention: (sourceId: string, next: boolean) => void;
    onTogglePacksMention: (next: boolean) => void;
    onChangeWindowSurface?: (surface: ClueWindowSurface) => void;
    onEnableAll: () => void;
    onDisableAll: () => void;
    onMentionAll: () => void;
    onMentionNone: () => void;
    onConfigure: (sourceId: string) => void;
    onAddSource: () => void;
    onReload: () => void;
}
/** Whether a source declares something the configuration page can show. */
export declare function hasSourceConfiguration(source: ClueSourceDescriptor): boolean;
/**
 * The display name of one source (client override → descriptor → id).
 *
 * ONE fallback chain for every surface: the source table row AND the S6
 * configuration window title both call this, so a whitespace-only override
 * can never produce an empty window title while the row shows a name.
 */
export declare function sourceDisplayName(source: ClueSourceDescriptor, display: ClueSourceDisplayDescriptor | undefined): string;
/**
 * Render the source table + the advanced disclosure + the add-source entry.
 * @param props - inventory, preferences, derived statuses and handlers.
 */
export declare function ClueSourcesPanel(props: ClueSourcesPanelProps): import("react").JSX.Element;
