/**
 * The session media catalogue: every image / video / audio / document one
 * conversation ever carried, folded out of its durable event log.
 *
 * Why this exists: DSH renders media only where the chat happens to show it
 * (a message bubble, one tool result), so there has never been a way to look
 * at "everything this conversation saw". The log does hold every reference —
 * a `{ type: 'image', attachment }` content block, or a `deliverables/presented`
 * file list — but nothing enumerates it. This module is that enumeration: a
 * pure fold over events, with no I/O, so both the live session store and a
 * cold persisted log feed it through the same code.
 *
 * Identity:
 *  - an attachment-backed item is keyed by its `attachmentId` (`sha256:<hex>`),
 *    the content address DSH's store already deduplicates on;
 *  - a delivered workspace file is keyed by its absolute `path`, because the
 *    same picture can be handed over repeatedly across turns.
 */
import type { SidebarSessionEvent } from './context-types.ts';
/** What one media row is, decided from its media type or its file extension. */
export type SessionMediaKind = 'image' | 'video' | 'audio' | 'document' | 'other';
/** Where the media entered the conversation. */
export type SessionMediaSource = 'user' | 'tool' | 'inbox' | 'presented';
/** One durable attachment reference as the log stores it (image form). */
export interface SessionMediaAttachmentRef {
    attachmentId: string;
    mediaType?: string;
    bytes?: number;
    width?: number;
    height?: number;
    name?: string;
}
/** One media row of a session. */
export interface SessionMediaItem {
    /** Stable identity: `attachmentId` for attachments, `path` for delivered files. */
    id: string;
    kind: SessionMediaKind;
    source: SessionMediaSource;
    /** `image` / `file` for attachment rows; absent for delivered files. */
    block?: 'image' | 'file';
    /** MIME type when the log carried one (attachment rows only). */
    mediaType?: string;
    /** Display name (attachment `name`, or the delivered file's basename). */
    name?: string;
    /** Byte length when the log carried one. */
    bytes?: number;
    width?: number;
    height?: number;
    /** Absolute workspace path of a delivered file. */
    path?: string;
    /** `seq` of the event that introduced the media (first sighting). */
    seq: number;
    /** Epoch ms of the introducing event. */
    time: number;
    /** 1-based turn of the introducing event, when the event carried one. */
    turn?: number;
}
/**
 * Classify one media type (attachment rows) or one file extension (delivered
 * files).
 * @param mediaType - the MIME type the log carried, when it carried one.
 * @param nameOrPath - the display name or absolute path.
 * @returns the coarse kind the viewer groups by.
 */
export declare function mediaKindOf(mediaType: string | undefined, nameOrPath: string | undefined): SessionMediaKind;
/** Whether a delivered workspace file is media the viewer should list at all. */
export declare function isMediaCandidate(path: string): boolean;
/** The accumulator handed to {@link foldSessionMedia}. */
export declare class SessionMediaIndex {
    private readonly rows;
    /**
     * Record one media occurrence. A later occurrence NEVER replaces the
     * introducing event's metadata: the first sighting is the one whose `seq`
     * the viewer deep-links to, and a repeated reference carries the same
     * content address anyway. It only fills fields the first sighting lacked
     * (a tool result may know the byte length the message did not).
     * @param item - the row as this event reported it.
     */
    add(item: SessionMediaItem): void;
    /** Every row seen so far, newest first (the viewer's default order). */
    drain(): SessionMediaItem[];
}
/**
 * Fold one session's events into its media catalogue.
 *
 * The events read, and why:
 *  - `user/message` — everything the user attached (images and verbatim files);
 *  - `tool/result` — everything a tool handed back (`read_image`, a screenshot,
 *    a rendered frame). The block shape is identical to the user's;
 *  - `agent/inbox/spliced` — the PTC / subagent replay of those same blocks.
 *    It duplicates what the other two already carry, which the content address
 *    makes harmless;
 *  - `deliverables/presented` — workspace files (`present`) that are NOT in the
 *    attachment store at all, so they need their own identity (`path`).
 *
 * `assistant/message` is read too: the block type is role-neutral in DSH's
 * message model, and an imported or forked log can legitimately hold one.
 * @param events - the session log, in `seq` order (order is not required).
 * @returns the catalogue, newest first.
 */
export declare function foldSessionMedia(events: readonly SidebarSessionEvent[]): SessionMediaItem[];
/**
 * Whether a catalogue row is attachment-backed (as opposed to a delivered
 * workspace file). `path` rows are identity-by-path and never touch the
 * attachment store.
 * @param item - one catalogue row.
 * @returns true for a row read out of a `{ type: 'image' | 'file' }` block.
 */
export declare function isAttachmentItem(item: SessionMediaItem): boolean;
/** The leaf name of one path, under either separator style. */
export declare function leafOf(path: string): string;
/** The `media.list` value. */
export interface MediaListValue {
    rows: SessionMediaItem[];
}
