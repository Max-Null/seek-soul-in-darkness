import type { ReactNode } from 'react';
import type { EditLimitReason } from '../../shared/editor-limits.ts';
import type { SessionScope } from '../shell/api.ts';
/**
 * How many rows the preview will append before it stops and points at the
 * download instead.
 *
 * This is a DOM budget, not a byte budget: the rows are real elements, and one
 * page of short JSONL lines is a few thousand of them. 50k keeps the worst case
 * (a JSONL log read end to end) at a couple of seconds of layout while still
 * covering any file a person reads in a side panel — the 6 MB reference log
 * lands around 35k records, comfortably inside it.
 */
export declare const MAX_PREVIEW_ROWS = 50000;
/**
 * The read-only preview of one over-limit file.
 *
 * @param props.scope - the session scope.
 * @param props.path - the file being previewed.
 * @param props.size - the file's size in bytes (from the read that refused it).
 * @param props.reason - why the file stayed out of the edit buffer: the byte
 *   limit (`size`, also the fallback when absent) or the long-line probe
 *   (`line`, #1165). The notice names the actual limit.
 * @param props.visible - whether the tab is on screen; a parked tab stops reading.
 * @param props.revision - bumped by the host's refresh to restart from page one.
 * @param props.maxRows - row ceiling (defaults to {@link MAX_PREVIEW_ROWS}).
 * @returns the preview.
 */
export declare function LargeFileView(props: {
    scope: SessionScope;
    path: string;
    size: number;
    reason?: EditLimitReason;
    visible: boolean;
    revision: number;
    maxRows?: number;
}): ReactNode;
