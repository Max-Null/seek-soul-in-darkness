import type { PluginEntry } from '../../shell/plugins-shared.ts';
/** One curated source-plugin entry (same shape as the tab/viewer catalogs). */
export interface ClueSourceCatalogEntry extends PluginEntry {
    /** Source category heading (GitHub, Feishu, …), always present here. */
    readonly category: string | (() => string);
}
/**
 * The curated source-plugin catalogue, in display order.
 *
 * `id` is a stable CATALOG identity (not necessarily an npm package name: the
 * two built-in source families share the `dsh-better-sidebar` package). The
 * UI uses it as the React row key and as the copy-feedback key.
 */
export declare const builtinClueSourcePlugins: readonly ClueSourceCatalogEntry[];
