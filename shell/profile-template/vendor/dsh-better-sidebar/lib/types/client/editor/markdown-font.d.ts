import type { SidebarPrefs } from '../../shared/prefs-shared.ts';
import type { SidebarStore } from '../shell/state.ts';
/** Minimum markdown font size, px. */
export declare const MARKDOWN_FONT_MIN = 10;
/** Maximum markdown font size, px. */
export declare const MARKDOWN_FONT_MAX = 32;
/** Default size for both surfaces (px), matching the pre-existing 13px body. */
export declare const MARKDOWN_FONT_DEFAULT = 13;
/**
 * The two independent surfaces named by issue #1153. `live` edits in the
 *  CodeMirror surface, so it shares the editable size.
 */
export type MarkdownFontSurface = 'preview' | 'edit';
/** One persisted size pair. */
export interface MarkdownFontSizes {
    preview: number;
    edit: number;
}
/** Clamp any stored or requested value into the supported 10–32 band. */
export declare function clampMarkdownFont(value: unknown): number;
/** The persisted pair; absent / malformed entries fall back to 13px each. */
export declare function markdownFontSizesOf(prefs: SidebarPrefs): MarkdownFontSizes;
/** Size of one surface. */
export declare function markdownFontSizeOf(prefs: SidebarPrefs, surface: MarkdownFontSurface): number;
/**
 * The store selector used by both the editor and the host header. Returns a
 *  primitive number so `useSyncExternalStore` sees a stable snapshot.
 */
export declare function useMarkdownFontSize(store: SidebarStore, surface: MarkdownFontSurface): number;
/**
 * Persist one surface's new size. The store updates optimistically so every
 *  mounted markdown tab (and the header) follows the click immediately; the
 *  queued write sends the latest pair, and a reply never rolls back a newer
 *  click. Failures are logged and keep the chosen value for this session.
 */
export declare function setMarkdownFontSize(store: SidebarStore, surface: MarkdownFontSurface, value: number): void;
