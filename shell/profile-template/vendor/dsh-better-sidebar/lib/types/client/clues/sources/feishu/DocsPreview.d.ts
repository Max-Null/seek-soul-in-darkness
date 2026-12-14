/**
 * Feishu document renderer (`feishu.docs.xml` / `feishu.docs.markdown`).
 *
 * Two payload shapes share the format:
 * - a READ result (`FeishuDocReadData`): immutable XML/Markdown projection,
 *   rendered as escaped text (never HTML) with freshness/source metadata;
 * - an EDIT load (`FeishuDocEditData`): a controlled block editor whose save
 *   callback stays with S6/the source's `saveEdit`. Only text blocks are
 *   editable; complex containers are shown read-only. Markdown is never a
 *   write input.
 *
 * The text is React-escaped, links/commands inside the document remain
 * untrusted source data, and the component never calls the CLI itself.
 * When `onSave` is supplied this renderer owns the ONE Save control (the S6
 * host forwards the callback but renders no action button); S9 must not add a
 * second save action for the same document.
 */
import { type ReactNode } from 'react';
import type { ClueFormatRendererProps } from '../../../../clues/types.ts';
import { type FeishuDocEditBlock, type FeishuDocEditData, type FeishuDocReadData } from '../../../../clues/sources/feishu/format.ts';
import type { FeishuClientLabels } from './labels.ts';
/** Props of {@link FeishuDocsPreview}. */
interface FeishuDocsPreviewProps extends ClueFormatRendererProps {
    readonly labels: FeishuClientLabels;
    /** App-locale date/time formatter (S9 supplies it; fallback is the browser locale). */
    readonly formatDateTime?: (value: string) => string;
    /**
     * The host's detail chrome already shows the title, freshness/source stamp
     * and source link. Embedded previews keep the readable body + the collapsed
     * raw XML only; standalone mounts keep the full metadata projection.
     */
    readonly embedded?: boolean;
}
/**
 * The XML/Markdown document renderer (read preview or block editor).
 *
 * The editable form is only dispatched for the XML format. A client-side
 * payload mix-up (an edit document under `feishu.docs.markdown`) must not
 * expose a form whose save the source will reject.
 * @param props - the document renderer props plus localized labels.
 */
export declare function FeishuDocsPreview(props: FeishuDocsPreviewProps): ReactNode;
/** The editable-block contract is exported for S9 renderer wiring/tests. */
export type { FeishuDocEditBlock, FeishuDocEditData, FeishuDocReadData };
