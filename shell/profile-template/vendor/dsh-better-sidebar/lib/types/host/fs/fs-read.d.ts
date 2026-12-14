import { type EditLimitReason } from '../../shared/editor-limits.ts';
import { type TextEncoding } from './text-encoding.ts';
/** How many leading bytes a binary read returns for client-side detect sniffing. */
export declare const READ_HEAD_LIMIT = 4096;
/** One file read, in the shape the client's viewer dispatch consumes. */
export type SidebarReadResult = {
    kind: 'text';
    content: string;
    size: number;
    mtimeMs: number;
} | {
    kind: 'binary';
    size: number;
    mtimeMs: number;
    head: string;
} | {
    kind: 'too-large';
    size: number;
    mtimeMs: number;
    head: string;
    reason: EditLimitReason;
};
/**
 * Read one file for the editor host.
 *
 * Three outcomes, and the size policy is deliberately about EDITING rather
 * than about transfer:
 *
 * - at or below {@link MAX_EDITABLE_BYTES}: the whole document (or the binary
 *   verdict + a 4 KiB sniff head);
 * - above it: `too-large` (reason `size`), carrying only the 4 KiB head;
 * - at or below it, but with a line at or above `MAX_EDITABLE_LINE_CHARS` in
 *   the document head: also `too-large`, with reason `line` (#1165). CodeMirror
 *   virtualizes by line, so one line of a few hundred KB is laid out in one
 *   frame and hangs the renderer — the explicit probe is what keeps such a
 *   document out of the edit buffer even though it passes the byte limit.
 *
 * Every `too-large` carries only the 4 KiB head. The client answers it with
 * the read-only paged preview, and the head still lets a `detect`-based
 * third-party viewer claim the file — which is also what keeps the binary
 * path (images, office documents) intact for a file of any size.
 *
 * There is no truncation outcome any more. The old capped read handed the
 * editor a partial document it could neither trust nor save (issue #732);
 * "too big to edit" is now its own state instead of a quietly damaged one.
 *
 * Text encoding is detected before the NUL-based binary verdict, so UTF-16 /
 * UTF-32 / GBK text stays text.
 */
export declare function readText(path: string): Promise<SidebarReadResult>;
/** One page of a large text file: whole lines, plus where to continue. */
export interface ReadPageResult {
    kind: 'text';
    text: string;
    offset: number;
    nextOffset: number;
    eof: boolean;
    size: number;
    mtimeMs: number;
    encoding: TextEncoding;
}
/**
 * Read one byte window of a text file, trimmed back to the last newline so a
 * page is a whole number of lines — and, for a JSONL file, a whole number of
 * records.
 *
 * A window with no newline at all (one line longer than {@link PAGE_BYTES}) is
 * returned untrimmed: the client stitches consecutive pages back together and
 * gives up on a single record past its own bound.
 *
 * @param path - absolute, already resolved path.
 * @param offset - byte offset to start at (`0` for the first page).
 * @throws {SidebarError} fs-error for an unreadable path or a bad offset.
 */
export declare function readPage(path: string, offset: number): Promise<ReadPageResult>;
