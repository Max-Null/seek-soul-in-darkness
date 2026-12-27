/** The base z-index of the floating layer (the value the old window CSS used). */
export declare const WINDOW_LAYER_BASE_Z = 90;
/** A mounted window's handle on the layer (raise/dispose/z lookup). */
export interface WindowLayerRegistration {
    /** Move this window to the top of the shared z-order. */
    raise: () => void;
    /** Remove this window from the layer (called on unmount). */
    dispose: () => void;
    /** The current z-index slot, bottom = {@link WINDOW_LAYER_BASE_Z}. */
    zIndex: () => number;
}
/** Register one mounted floating window. The returned registration owns its entry. */
export declare function registerWindowLayer(options: {
    /** Stable identity for imperative `raiseWindowLayer` calls (window host ids). */
    key?: string;
    /** How Escape closes THIS window (must run its own draft guard). */
    close: () => void;
}): WindowLayerRegistration;
/** Subscribe to z-order / membership changes. */
export declare function subscribeWindowLayer(listener: () => void): () => void;
/** Raise one keyed window (the public handle's `focus()`); false when unknown. */
export declare function raiseWindowLayer(key: string): boolean;
/**
 * React binding for one floating window: registers on mount (with an
 * optional stable key), exposes the live z-index and returns a raise callback
 * for pointer/focus events.
 */
export declare function useWindowLayer(options: {
    enabled?: boolean;
    key?: string;
    close: () => void;
}): {
    zIndex: number;
    raise: () => void;
};
