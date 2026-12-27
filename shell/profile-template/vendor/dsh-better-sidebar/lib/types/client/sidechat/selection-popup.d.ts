import type { MutableRefObject, RefObject } from 'react';
/**
 * The floating "add to conversation" action: payload + viewport anchor.
 * The payload type belongs to the caller; the hook only carries it through.
 */
export interface SelectionPopup<T = string> {
    insert: T;
    /** Raw source selection, separate from a compact chip or shortened projection. */
    selection: string;
    left: number;
    top: number;
    /** Lower edge of the selection band (viewport Y), so below-placement clears multi-line selections. */
    bottom: number;
}
export interface SelectionPopupOptions<T = string> {
    /** Commit the payload into the composer draft (button click). */
    onCommit: (insert: T) => void;
    /**
     * The DOM surface that must stay on screen for the popup to live: the
     * markdown preview container in preview mode, the CodeMirror host
     * otherwise. Called lazily (refs are null until the content loads).
     */
    getSurface: () => HTMLElement | null;
}
export interface SelectionPopupControls<T = string> {
    /** The current popup (null = hidden). */
    popup: SelectionPopup<T> | null;
    /** Attach to the portaled button element. */
    buttonRef: RefObject<HTMLButtonElement>;
    /**
     * Attach to the whole portaled popup surface (a multi-action menu's
     * container). An outside mousedown must not dismiss the menu before its
     * item's click lands.
     */
    popupRef: MutableRefObject<HTMLElement | null>;
    /** Anchor the popup outside a selection's [top, bottom] band (viewport-clamped). */
    show: (insert: T, left: number, top: number, selection?: string, bottom?: number) => void;
    /** Hide the popup (idempotent). */
    hide: () => void;
    /** The button's click: commit the stored payload, then hide. */
    commit: () => void;
}
export declare function useSelectionPopup<T = string>(options: SelectionPopupOptions<T>): SelectionPopupControls<T>;
