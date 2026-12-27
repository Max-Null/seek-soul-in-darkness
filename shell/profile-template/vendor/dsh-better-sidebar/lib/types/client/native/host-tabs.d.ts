/**
 * The tab types this plugin does NOT own, as the Side card settings inventory
 * lists them.
 *
 * The settings grid is driven by this plugin's own registry
 * (`BetterSidebarService.getTabs()`), so a type the HOST contributes — the
 * built-in terminal, browser and files pages, plus anything a third-party
 * plugin registers into `ctx.sidebarRightTabs` directly — never appeared:
 * the user could not even see that those pages exist, and the grid's count
 * disagreed with what the right column actually offers (#874).
 *
 * Only PAGE types are listed: a type that declares resource globs is a file
 * viewer (the host's document previewers, our own `code` catch-all), and those
 * belong to the viewer inventory rather than this grid.
 *
 * `ctx.sidebarRightTabs.entries()` is the only complete list, and it is
 * READ-ONLY for this plugin: a kind exists exactly while its registrant holds
 * it, the registry has no per-kind visibility switch, and hiding entries at
 * the DOM layer was prototyped and rejected upstream (a hidden kind still
 * opens, and an active-but-hidden tab leaves a blank pane). These rows are
 * therefore an INVENTORY, not a switch — the section labels them as provided
 * by the host / another plugin so the missing toggle is explained instead of
 * looking like a broken feature.
 */
import type { ComponentType } from 'react';
import type { Context } from '../../shared/context-types.ts';
/** One tab type this plugin does not own. */
export interface HostTabEntry {
    /** The kind `openTab` accepts. */
    readonly kind: string;
    /** The implementation id that registered the type. */
    readonly providerId: string;
    /** Page title in the active language. */
    readonly title: () => string;
    /** Guide card glyph, when the type contributes one. */
    readonly icon?: ComponentType<{
        size?: number;
    }>;
}
/** The catalog face the settings section consumes. */
export interface HostTabCatalog {
    /** Reference-stable snapshot of the registered foreign types. */
    getSnapshot: () => readonly HostTabEntry[];
    /** Observe registry changes. */
    subscribe: (listener: () => void) => () => void;
}
/**
 * Create the catalog and wait for the host registry.
 * @param ctx - the client context.
 * @returns the catalog plus the disposer releasing its registry subscription.
 */
export declare function createHostTabCatalog(ctx: Context): {
    catalog: HostTabCatalog;
    dispose: () => void;
};
