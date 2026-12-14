/**
 * Structured document presentation for the public window host. Source renderers
 * receive their original data. The optional mode switch presents a read-only
 * preview or an editor from ONE controlled draft; no renderer owns persistence.
 * Unknown formats stay read-only and never acquire a generic save path.
 */
import { type ReactNode } from 'react';
import { type MarkdownPathImages } from '@deepseek-ai/dsh-client-ui-primitives/client';
import type { ClueFormatRenderer, JsonValue } from '../../clues/types.ts';
import type { WindowDocumentContent } from './types.ts';
export interface FormatRendererRegistry {
    getFormatRenderer(format: string): ClueFormatRenderer | undefined;
    subscribe(listener: () => void): () => void;
}
export interface ClueFormatHostProps extends WindowDocumentContent {
    readonly registry: FormatRendererRegistry;
}
/** Whether the host can offer an editable surface without inventing a format. */
export declare function supportsWindowEditing(registry: FormatRendererRegistry, format: string, data: JsonValue): boolean;
export interface TextDocumentContentProps {
    readonly text: string;
    readonly readOnly: boolean;
    readonly markdown?: boolean;
    readonly pathImages?: MarkdownPathImages;
    readonly saving?: boolean;
    onChange(text: string): void;
}
/** Lightweight editor plus the same Markdown renderer used elsewhere in DSH. */
export declare function TextDocumentContent(props: TextDocumentContentProps): ReactNode;
/** Keep SVG and remote diagrams in image context, never an inline document. */
export declare function DocumentImage({ url, alt, original }: {
    url?: string;
    alt: string;
    original?: string;
}): ReactNode;
export declare function ClueFormatHost(props: ClueFormatHostProps): ReactNode;
