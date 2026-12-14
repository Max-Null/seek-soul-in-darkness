/**
 * Theme-token glyphs for the two Feishu sources.
 *
 * Every visible shape paints with `currentColor`; the multi-color look comes
 * from the per-layer classes in `../source-icons.module.css`. That keeps the
 * glyph readable when a consumer paints the outer slot neutral, and it keeps
 * the two sources distinct: docs = blue filled sheet + green fold +
 * surface-colored text, tasks = amber frame/body + a surface halo under an ink
 * check.
 *
 * The host icon contract accepts a size-aware factory (`ClueDisplayIcon`), so
 * these stay plain functions, not component refs.
 */
import type { ReactNode } from 'react';
/** Props of one glyph. */
export interface FeishuGlyphProps {
    readonly size?: number;
}
/** Docx glyph: blue sheet, light blue underlay, green fold, cut-out text lines. */
export declare function FeishuDocsGlyph({ size }: FeishuGlyphProps): ReactNode;
/** Task glyph: amber frame + body, surface halo, ink check. */
export declare function FeishuTasksGlyph({ size }: FeishuGlyphProps): ReactNode;
/** Size-aware factory accepted by `ClueSourceDisplayDescriptor.icon`. */
export declare function feishuDocsIcon(size: number): ReactNode;
/** Size-aware factory accepted by `ClueSourceDisplayDescriptor.icon`. */
export declare function feishuTasksIcon(size: number): ReactNode;
