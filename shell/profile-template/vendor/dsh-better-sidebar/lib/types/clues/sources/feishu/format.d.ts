/**
 * The S4 Feishu vocabulary shared by the host source adapters AND the client
 * preview/editor renderers.
 *
 * This module is deliberately node-free (types, constants and pure functions
 * only) so the browser bundle can import it without pulling a `node:*` import
 * in. It owns:
 * - the two source ids and the three type ids (`docx`, `wiki`, `task`);
 * - the content format ids the client registers renderers for;
 * - the JSON shapes a read/edit returns;
 * - pure task validation / diffing shared by the form editor and the host
 *   save path, so the UI and the write path can never disagree about the
 *   start-due rule.
 *
 * Editing: the docs source edits ONLY text blocks through lark-cli's native
 * block-scoped `docs +update block_replace` (the target block id comes from
 * `docs +fetch --detail full`). Tables, callouts, grids, images and other
 * complex containers stay read-only because rebuilding them is not a lossless
 * text-block operation. Markdown remains a read-only projection and is never a
 * save input. See {@link DOCS_EDIT_SCOPE_NOTE}.
 */
import { type JsonValue } from '../../types.ts';
/** The two built-in source ids this module implements. */
export declare const FEISHU_SOURCE_IDS: {
    readonly docs: "builtin.feishu.docs";
    readonly tasks: "builtin.feishu.tasks";
};
/** The three content type ids (docx, wiki, task) — no extra folder type. */
export declare const FEISHU_TYPE_IDS: {
    readonly docx: "builtin.feishu.docx";
    readonly wiki: "builtin.feishu.wiki";
    readonly task: "builtin.feishu.task";
};
/** One Feishu type id. */
export type FeishuTypeId = (typeof FEISHU_TYPE_IDS)[keyof typeof FEISHU_TYPE_IDS];
/**
 * Content format ids registered with `registerFormatRenderer`.
 *
 * XML is the default read format and the only structural document format; the
 * Markdown projection is read-only and never a save input.
 */
export declare const FEISHU_FORMATS: {
    readonly docsXml: "feishu.docs.xml";
    readonly docsMarkdown: "feishu.docs.markdown";
    readonly taskDocument: "feishu.task.document";
};
/** Which text-block surfaces the editor supports (surfaced to the UI). */
export declare const DOCS_EDIT_SCOPE_NOTE: string;
/**
 * The fixed detail shown when the lark-cli application configuration is missing.
 *
 * The pinned CLI's `config init --new` blocks until the browser flow finishes
 * and prints a verification URL before blocking. The S2 CLI runtime exposes only
 * a buffered run-to-exit call, so this adapter cannot stream that URL back to
 * the settings row; the explicit action stays the CLI's own flow in a terminal
 * (the user runs `config init --new`, opens the URL, and returns here).
 */
export declare const FEISHU_CONFIGURATION_DETAIL: string;
/** The CLI dependency / shared connection ids fixed by the S4 contract. */
export declare const FEISHU_DEPENDENCY_ID = "lark.cli";
export declare const FEISHU_CONNECTION_ID = "feishu.lark.auth";
export declare const FEISHU_CLI_COMMAND = "lark-cli";
export declare const FEISHU_PLUGIN_ID = "dsh-better-sidebar";
/** Official npm distribution (pinned; real installation is NOT verified here). */
export declare const LARK_CLI_PACKAGE = "@larksuite/cli";
export declare const LARK_CLI_VERSION = "1.0.55";
/**
 * Capability ids the shared connection grants once authorized.
 *
 * `docs.edit` and `wiki.read` are separate capabilities on purpose: a
 * read-only Docx grant must not advertise document writes, and the wiki
 * shortcuts (`wiki +node-get` / `+node-list` / `+space-list`) need their own
 * `wiki:*` scopes, which the `docs`/`drive` domains do not include.
 */
export declare const FEISHU_CONNECTION_CAPABILITIES: readonly ["docs.read", "docs.search", "docs.edit", "wiki.read", "tasks.read", "tasks.edit", "docs.comments.read", "docs.comments.write", "tasks.comments.read", "tasks.comments.write", "people.read"];
/** The `meta.role` marker of a browsing-range candidate (folder/wiki space). */
export declare const FEISHU_SCOPE_ROLE = "scope";
/** One declared connection capability. */
export type FeishuConnectionCapability = (typeof FEISHU_CONNECTION_CAPABILITIES)[number];
/** Which document surface a locator points at. */
export type FeishuDocProjection = 'xml' | 'markdown';
/** A direct Docx document reference. */
export type FeishuDocxLocator = {
    readonly kind: 'docx';
    readonly docToken: string;
    /** Original browser URL, when the resource arrived through one. */
    readonly url?: string;
    /** Explicit read projection; XML is the default. */
    readonly projection?: FeishuDocProjection;
};
/**
 * A wiki node reference. `wikiToken` is the NODE token and must never be
 * treated as a docx token; `objToken`/`objType` are the resolved underlying
 * object (only `docx` objects are supported as documents).
 */
export type FeishuWikiLocator = {
    readonly kind: 'wiki';
    readonly wikiToken: string;
    readonly objToken?: string;
    readonly objType?: string;
    readonly spaceId?: string;
    readonly url?: string;
    readonly projection?: FeishuDocProjection;
};
/** A wiki SPACE is a browsing scope, not a document (list picker only). */
export type FeishuWikiSpaceLocator = {
    readonly kind: 'wiki-space';
    readonly spaceId: string;
    readonly url?: string;
};
/**
 * A Drive FOLDER is a browsing scope, not a document. It carries the folder
 * token needed to list the direct children of one level; the user must choose
 * the folder explicitly to descend (no recursive scan).
 */
export type FeishuDriveFolderLocator = {
    readonly kind: 'drive-folder';
    readonly folderToken: string;
    readonly url?: string;
};
/** One document-surface locator (docx, wiki node, wiki space or Drive scope row). */
export type FeishuDocLocator = FeishuDocxLocator | FeishuWikiLocator | FeishuWikiSpaceLocator | FeishuDriveFolderLocator;
/** One task locator: the OpenAPI GUID, never the display number. */
export type FeishuTaskLocator = {
    readonly kind: 'task';
    readonly guid: string;
    readonly url?: string;
};
/** The `data` of one document read. */
export type FeishuDocReadData = {
    readonly kind: 'docx' | 'wiki';
    readonly title: string;
    readonly projection: FeishuDocProjection;
    readonly content: string;
    readonly docToken: string;
    readonly wikiToken?: string;
    readonly objToken?: string;
    readonly objType?: string;
    readonly sourceUrl?: string;
    readonly revisionId?: string;
    /**
     * Present when `content` is one window of a longer document: `blocks` means
     * only complete top-level XML blocks were included, `bytes` means the window
     * is a raw byte slice (a single block larger than the read window). Absent
     * means the content is the whole document.
     */
    readonly fragment?: 'blocks' | 'bytes';
};
/**
 * One editable text block of the XML edit model.
 *
 * `text` is the block's INNER XML (for title/code it is plain text). Sending
 * the inner XML back inside the original outer tag preserves inline styles and
 * unknown inline markup when the caller does not touch it. `baseline` is what
 * `loadEdit` returned; a save only writes blocks whose `text` differs.
 */
export interface FeishuDocEditBlock {
    /** The lark-cli block id (`--block-id` of `docs +update`). */
    readonly id: string;
    /** Outer XML tag (`p`, `h1`…`h9`, `li`, `checkbox`, `blockquote`, `pre`). */
    readonly tag: string;
    /** Original outer attributes EXCEPT `id` (align/done/lang/caption/…). */
    readonly attrs: string;
    /** Editable inner XML (plain text for title/code blocks). */
    readonly text: string;
    /** The text as loaded; used both for change detection and lossless diffs. */
    readonly baseline: string;
    /**
     * `plain` — `text` is escaped plain text (title/code);
     * `xml` — `text` is inner XML whose inline tags are preserved verbatim.
     */
    readonly kind: 'plain' | 'xml';
    /** Position in the document, used only to interleave read-only blocks. */
    readonly order: number;
}
/** The `data` of one document edit load (`docs +fetch --detail full`). */
export interface FeishuDocEditData {
    readonly kind: 'docx' | 'wiki';
    readonly docToken: string;
    readonly wikiToken?: string;
    readonly objToken?: string;
    readonly objType?: string;
    readonly sourceUrl?: string;
    readonly revisionId?: string;
    readonly title: string;
    /** The title exactly as loaded; a save compares against this baseline. */
    readonly baselineTitle: string;
    /** Editable only when `docs +fetch --detail full` gave the title block an id. */
    readonly titleEditable: boolean;
    readonly titleBlockId?: string;
    readonly titleAttrs: string;
    readonly blocks: readonly FeishuDocEditBlock[];
    /** Complex containers kept verbatim (read-only), in document order. */
    readonly readOnlyBlocks: readonly FeishuDocReadOnlyBlock[];
}
/** One non-editable block (complex container/resource) kept for context. */
export interface FeishuDocReadOnlyBlock {
    readonly tag: string;
    /** Outer attributes EXCEPT `id` (the resource URL/token lives here). */
    readonly attrs: string;
    /** Plain text projection of the block, for display only. */
    readonly text: string;
    readonly reason: string;
    /** Position in the document, used to interleave with editable blocks. */
    readonly order: number;
    /** A safe http(s) origin of the block (image/file/whiteboard link), when present. */
    readonly url?: string;
}
/** One task time. `timestamp` is an epoch-millisecond instant; `isAllDay` keeps the task's own semantics. */
export type FeishuTaskTime = {
    readonly timestamp: string;
    readonly isAllDay: boolean;
};
/** The `data` of one task read / edit document. */
export type FeishuTaskDocumentData = {
    readonly kind: 'task';
    readonly guid: string;
    readonly title: string;
    readonly description: string;
    readonly start: FeishuTaskTime | null;
    readonly due: FeishuTaskTime | null;
    readonly completed: boolean;
    readonly completedAt?: string;
    readonly updatedAt?: string;
    readonly url?: string;
};
/** One field-level validation failure the form can render. */
export type FeishuTaskField = 'title' | 'description' | 'start' | 'due' | 'completed';
/** Stable validation codes the client maps to localized copy. */
export type FeishuTaskValidationCode = 'title-required' | 'invalid-time' | 'start-after-due' | 'all-day-mismatch';
/** One validation failure. */
export interface FeishuTaskValidationError {
    readonly field: FeishuTaskField;
    readonly code: FeishuTaskValidationCode;
    /** English fallback used by the host (the client renders the code). */
    readonly message: string;
}
/** Whether a value is a plain JSON object. */
export declare function isRecord(value: unknown): value is Record<string, JsonValue>;
/** A non-empty string field, or undefined. */
export declare function stringOf(value: unknown): string | undefined;
/** A finite number or numeric string as a millisecond value. */
export declare function millisOf(value: unknown): number | undefined;
/**
 * An instant from either an epoch-millisecond value or an ISO/date string.
 *
 * The native task object uses millisecond strings; the `task +search` rows
 * expose `created_at`/`due_at`/`completed_at` values whose shape is not
 * guaranteed to be numeric, so both spellings normalize to one millisecond
 * instant here.
 */
export declare function instantMillisOf(value: unknown): number | undefined;
/** Strip the CLI's highlight tags from a search title. */
export declare function stripHighlight(value: string): string;
/** A stable display title when the response carries no title. */
export declare function fallbackTitle(token: string): string;
/**
 * Project one lark task record into the source-owned document shape.
 *
 * The GUID is part of the task identity, so a record without a non-empty GUID
 * is not a task document. There is deliberately no caller-supplied fallback:
 * a malformed `task tasks get` answer must be an error, never a blank task
 * fabricated from the requested locator.
 * @param value - the task object from `task tasks get` (or a list row).
 * @returns the document, or undefined when the record is not an object/`guid`.
 */
export declare function parseTaskDocument(value: JsonValue): FeishuTaskDocumentData | undefined;
/**
 * Render the model-facing text projection of one task.
 * @param task - the task document.
 */
export declare function taskText(task: FeishuTaskDocumentData): string;
/** Parse a document read payload from `data` (tolerant; returns undefined on garbage). */
export declare function parseDocReadData(value: JsonValue): FeishuDocReadData | undefined;
/**
 * Parse the `data` of one document edit load (the shape `FeishuDocsEditor`
 * consumes). Returns undefined for a read payload, so the renderer can dispatch
 * safely on the data shape.
 * @param value - the edit document's data.
 */
export declare function parseDocEditData(value: JsonValue): FeishuDocEditData | undefined;
/** Local start <= due and same-all-day validation, preserving each time's semantics. */
export declare function validateTaskDocument(data: FeishuTaskDocumentData): FeishuTaskValidationError[];
/** The API-shaped time payload (`is_all_day`, string timestamp). */
export declare function taskTimePayload(time: FeishuTaskTime): Record<string, JsonValue>;
/**
 * The `task.tasks.patch` body of one update.
 *
 * `task` carries only the changed values; `updateFields` lists every changed
 * name. A time the user CLEARED is listed in `updateFields` but omitted from
 * `task` — that is the API's documented way to clear a field. It is also why
 * this cannot use the `task +update` shortcut's `--data`: that shortcut treats
 * every key in `--data` as an update field and cannot express a field that is
 * named but absent.
 */
export interface FeishuTaskUpdatePayload {
    readonly task: {
        readonly summary?: string;
        readonly description?: string;
        readonly start?: Record<string, JsonValue>;
        readonly due?: Record<string, JsonValue>;
    };
    readonly updateFields: readonly string[];
}
/** Build the update body for the fields the user actually changed. */
export declare function taskUpdatePayload(current: FeishuTaskDocumentData, edited: FeishuTaskDocumentData): FeishuTaskUpdatePayload;
/** The changed API field names of one update payload (ordered). */
export declare function taskUpdateFields(payload: FeishuTaskUpdatePayload): string[];
/**
 * Check the task object the native PATCH returned against every changed field.
 * The native command returns `{task}`; that object is the server confirmation,
 * so a missing/mismatched field is never reported as success.
 * @returns the first field the answer did not confirm, or undefined when all match.
 */
export declare function taskUpdateUnconfirmedField(payload: FeishuTaskUpdatePayload, returned: FeishuTaskDocumentData): string | undefined;
