import type { Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
/** Per-editor capabilities the widgets need (image paths, copy button copy). */
export interface LivePreviewOptions {
    resolveImage?: (destination: string) => string | undefined;
    copyLabel?: string;
}
/**
 * One controller per editor view: the live StateField is bound to this
 *  editor's image resolver / copy label, and its compartment toggles the layer
 *  without rebuilding the view (document, undo history and scroll survive).
 */
export declare function createLivePreview(options?: LivePreviewOptions): {
    extension: (on: boolean) => Extension;
    set: (view: EditorView, on: boolean) => void;
};
