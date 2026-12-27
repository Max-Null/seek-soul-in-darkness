import type { Extension, StateEffect } from '@codemirror/state';
/** The search panel chrome on design tokens (no hardcoded colors). */
export declare const cmSearchTheme: Extension;
/**
 * The scheme-independent part of the find-in-file wiring: the top-pinned
 * panel, its theme, and the upstream search keymap. The localized phrases
 * are added separately through {@link CmSearchPhrases} (they are the only
 * piece a language switch reconfigures).
 */
export declare function cmSearchExtensions(): Extension[];
/**
 * A Compartment holding the localized `phrases` facet. Created once per
 * editor view; a language switch dispatches `reconfigure()` on it, which
 * rebuilds the panel copy on its next open without touching the document,
 * undo history, or keymaps.
 */
export declare class CmSearchPhrases {
    private readonly compartment;
    /** `of(...)` payload for EditorState.create. */
    of(): Extension;
    /** Re-resolve the panel copy for the current language. */
    reconfigure(): StateEffect<unknown>;
}
