/**
 * Feishu task form editor (`feishu.task.document`).
 *
 * The renderer is a CONTROLLED form: every keystroke emits the source-owned
 * document through `onChange`; saving stays with the host (`onSave`), which
 * routes to the source's `saveEdit`. The form never calls the CLI itself.
 * When `onSave` is supplied this renderer owns the ONE Save control (the S6
 * host forwards the callback but renders no action button); S9 must not add a
 * second save action for the same document.
 *
 * Local rules mirrored from the host save path (`validateTaskDocument`):
 * - a non-empty title;
 * - a parseable start/due instant;
 * - start <= due (compared as instants; an all-day flag is preserved, never
 *   silently converted to a timed value).
 *
 * Completion is part of the document, but the HOST submits it as a separate
 * `+complete` / `+reopen` action — the form does not invent a second write
 * path. Read-only preview mode renders the same fields as static text.
 */
import { type ReactNode } from 'react';
import type { ClueFormatRendererProps } from '../../../../clues/types.ts';
import type { FeishuClientLabels } from './labels.ts';
/** Props of {@link FeishuTaskEditor}. */
export interface FeishuTaskEditorProps extends ClueFormatRendererProps {
    readonly labels: FeishuClientLabels;
    /** App-locale date/time formatter (S9 supplies it; fallback is the browser locale). */
    readonly formatDateTime?: (value: string) => string;
    /**
     * The host's detail chrome already shows the title, source link and shared
     * metadata header: keep only the task body + completion, never a second
     * title/badge stack. Standalone mounts keep the full static projection.
     */
    readonly embedded?: boolean;
}
/**
 * The editable task form (or its static read-only projection).
 * @param props - document renderer props plus localized labels.
 */
export declare function FeishuTaskEditor(props: FeishuTaskEditorProps): ReactNode;
