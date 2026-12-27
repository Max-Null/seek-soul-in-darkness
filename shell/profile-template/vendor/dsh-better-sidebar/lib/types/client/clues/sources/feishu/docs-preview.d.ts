import type { ReactNode } from 'react';
import type { FeishuDocEditBlock, FeishuDocEditData, FeishuDocReadData } from '../../../../clues/sources/feishu/format.ts';
import type { ClueFormatRendererProps } from '../../../../clues/types.ts';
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
