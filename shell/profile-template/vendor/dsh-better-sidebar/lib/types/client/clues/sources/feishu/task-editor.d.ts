import type { ReactNode } from 'react';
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
