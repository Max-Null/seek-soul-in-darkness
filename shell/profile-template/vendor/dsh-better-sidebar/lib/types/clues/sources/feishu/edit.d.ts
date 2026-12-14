/**
 * Pure Docx-XML block parsing/serialization for the docs editor (S4).
 *
 * `docs +fetch --detail full` returns one XML document whose top-level elements
 * are the Docx blocks, with `id="blk..."` on the blocks that can be targeted by
 * `docs +update --command block_replace --block-id`. This module turns that XML
 * into the editable model and turns one edited block back into the exact
 * `<tag attrs>inner</tag>` payload of `block_replace`.
 *
 * It is deliberately forgiving about what it DOES NOT understand: any container
 * or resource block (table, callout, grid, image, whiteboard, …) is classified
 * read-only and never serialized for a write. The editor cannot silently
 * rebuild it. Text blocks keep their original inline XML, so an untouched
 * `<b>`/`<a>`/`<cite>` survives a surrounding text edit verbatim.
 *
 * This is a scanner for the well-formed subset lark-cli emits, not a general
 * XML parser: it tracks quotes and nested same-name tags, skips comments/CDATA
 * and refuses clearly malformed input (returning no blocks) rather than
 * inventing a lossy structure.
 */
import type { FeishuDocEditBlock, FeishuDocReadOnlyBlock } from './format.ts';
/** The parsed edit model of one document. */
export interface ParsedDocEdit {
    readonly title: string;
    readonly titleBlockId?: string;
    readonly titleAttrs: string;
    readonly blocks: FeishuDocEditBlock[];
    readonly readOnlyBlocks: FeishuDocReadOnlyBlock[];
    /**
     * Whether every top-level element was parsed. A malformed tail leaves this
     * false; the caller must refuse the edit instead of silently dropping the
     * unparsed remainder.
     */
    readonly complete: boolean;
}
/**
 * Decode the XML entities lark-cli emits in text nodes.
 *
 * Numeric references are decoded in the SAME pass as the named entities, so a
 * decoded `&` can never be re-consumed by a later `&amp;` replacement
 * (`&#38;amp;` must become `&amp;`, not `&`).
 */
export declare function decodeXmlEntities(text: string): string;
/** Escape text for an XML text node (never escape the tags themselves). */
export declare function escapeXmlText(text: string): string;
/** Strip tags and decode entities (display-only projection of a complex block). */
export declare function plainTextOf(xml: string): string;
/**
 * Whether a block id is a safe argv token (never a shell string).
 *
 * A leading `-` is rejected because lark-cli parses some `--block-id` values
 * as flags (`-1` means "end of document"); a real Docx block id never starts
 * with a dash.
 */
export declare function isSafeBlockId(id: string): boolean;
/**
 * Parse one `docs +fetch --detail full` XML document into the edit model.
 * @param content - `data.document.content`.
 * @returns the parsed model; title/blocks are empty for malformed content, so
 * the caller can refuse an edit instead of writing a guessed structure.
 */
export declare function parseDocEditXml(content: string): ParsedDocEdit;
/** Character span of one top-level element. */
export interface TopLevelSpan {
    readonly start: number;
    readonly end: number;
}
/**
 * Character spans of the top-level elements of one Docx XML document.
 * Returns `undefined` when the document is not a complete sequence of
 * elements (the caller must not treat a malformed prefix as the document).
 */
export declare function topLevelSpans(content: string): TopLevelSpan[] | undefined;
/** Whether a tag may be serialized as an editable text block. */
export declare function isEditableBlockTag(tag: string): boolean;
/**
 * The safe inner XML of one edited block.
 *
 * `plain` blocks (title/code) are always escaped. XML blocks keep their
 * well-formed inline tags/attributes/entities and escape only text nodes. A
 * structurally invalid fragment throws `invalid-request`; the caller refuses
 * the save before issuing any write.
 */
export declare function normalizeDocBlockInner(block: FeishuDocEditBlock, text: string): string;
/**
 * Serialize one edited block to the `block_replace --content` payload.
 *
 * A list item is serialized as a bare `<li>` because `block_replace` targets
 * ONE existing block (the list group is not targetable). The XML skill's
 * "new list items must be wrapped in `<ul>/<ol>`" rule applies to insertion,
 * which this source never performs.
 */
export declare function buildDocBlockXml(block: FeishuDocEditBlock, text: string): string;
/** Serialize the edited document title. */
export declare function buildDocTitleXml(titleAttrs: string, title: string): string;
