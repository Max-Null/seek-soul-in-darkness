/**
 * The client half of the clue extension face (S1).
 *
 * The host catalogue carries only serializable source metadata (`icon` is a
 * string id); the React renderer stays in the plugin that owns the source and
 * is registered HERE. This registry deliberately has no UI: S9 composes the
 * surfaces, S1 only fixes the public seam.
 *
 * Preference reads use the shared "absent entry means ON" helpers
 * (`prefs-shared.ts`), so a source the user never toggled is enabled and an
 * explicit `false` is the only disable.
 */
import type { ClueFormatRenderer, ClueSourceDisplayDescriptor } from '../../clues/types.ts';
import type { SidebarPrefs } from '../../shared/prefs-shared.ts';
import type { CluesClientApi } from './api.ts';
/** The clue extension face published as `ctx.betterSidebar.clues`. */
export interface BetterSidebarCluesClientFace {
    /**
     * Register the client renderer metadata (name override / icon) of one
     * source. A duplicate `sourceId` is rejected explicitly — registration
     * order never silently wins. The returned disposer only removes this
     * registration (a re-registration after disposal is accepted again).
     */
    registerSourceDisplay: (descriptor: ClueSourceDisplayDescriptor) => () => void;
    /** Every registered display, in registration order. */
    getSourceDisplays: () => readonly ClueSourceDisplayDescriptor[];
    /**
     * Register the React renderer of one content format (S6 composes the
     * editor/floating window). A duplicate format is rejected explicitly and
     * the returned disposer removes exactly this registration.
     */
    registerFormatRenderer: (format: string, renderer: ClueFormatRenderer) => () => void;
    /** The renderer registered for one format, if any. */
    getFormatRenderer: (format: string) => ClueFormatRenderer | undefined;
    /** Every format renderer, in registration order (a copy). */
    getFormatRenderers: () => ReadonlyMap<string, ClueFormatRenderer>;
    /** Subscribe to display/format-renderer registration/disposal. */
    subscribe: (listener: () => void) => () => void;
    /** Whether a clue source is enabled (absent pref entry = ON). */
    isSourceEnabled: (sourceId: string) => boolean;
    /** Whether a source contributes @ candidates (absent = ON; a disabled source is effectively off). */
    isSourceMentionEnabled: (sourceId: string) => boolean;
    /** Whether the local pack library contributes @ candidates (absent = ON). */
    isPacksMentionEnabled: () => boolean;
    /** The typed wire methods of the clue surface. */
    readonly api: CluesClientApi;
}
/**
 * Create the client clue registry.
 * @param getPrefs - live access to the bound store's current prefs.
 */
export declare function createCluesClientRegistry(getPrefs: () => SidebarPrefs): BetterSidebarCluesClientFace;
