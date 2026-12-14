import type { Locator } from '../../types.ts';
import { type FeishuDocLocator, type FeishuDocProjection, type FeishuDriveFolderLocator, type FeishuTaskLocator, type FeishuWikiLocator, type FeishuWikiSpaceLocator } from './format.ts';
/** A Docx URL/token recognized in free text. */
export interface ParsedDocxText {
    readonly kind: 'docx';
    readonly docToken: string;
    readonly url?: string;
}
/** A wiki URL/token recognized in free text (still a NODE token). */
export interface ParsedWikiText {
    readonly kind: 'wiki';
    readonly wikiToken: string;
    readonly url?: string;
}
/** A wiki-space URL recognized in free text (a browsing scope, not a node). */
export interface ParsedWikiSpaceText {
    readonly kind: 'wiki-space';
    readonly spaceId: string;
    readonly url?: string;
}
/** A Drive folder URL/token recognized in free text (a browsing scope). */
export interface ParsedDriveFolderText {
    readonly kind: 'drive-folder';
    readonly folderToken: string;
    readonly url?: string;
}
/** One recognized document text form. */
export type ParsedDocText = ParsedDocxText | ParsedWikiText | ParsedWikiSpaceText | ParsedDriveFolderText;
/** One recognized task text form. */
export type ParsedTaskText = {
    readonly kind: 'applink';
    readonly guid: string;
    readonly url: string;
} | {
    readonly kind: 'display-id';
    readonly value: string;
};
/** Whether a value is a displayed task number rather than a GUID. */
export declare function isDisplayTaskId(value: string): boolean;
/** Parse one document URL or token from user text. */
export declare function parseFeishuDocText(text: string): ParsedDocText | undefined;
/** Parse one task applink from user text; display numbers are reported so an explicit call can fail loudly. */
export declare function parseFeishuTaskText(text: string): ParsedTaskText | undefined;
/** The host of one URL (display/portable metadata only, never an auth bound). */
export declare function hostOf(url: string | undefined): string | undefined;
/**
 * Parse one canonical document locator.
 * @throws {ClueError} `invalid-request` for a malformed/unsupported locator.
 */
export declare function parseDocLocator(value: Locator): FeishuDocLocator;
/** Whether a locator denotes a wiki space (a scope picker row, not a document). */
export declare function isWikiSpaceLocator(locator: FeishuDocLocator): locator is FeishuWikiSpaceLocator;
/** Whether a locator denotes a Drive folder (a browsing scope, not a document). */
export declare function isDriveFolderLocator(locator: FeishuDocLocator): locator is FeishuDriveFolderLocator;
/** Canonicalize one document locator (the source owns resource identity). */
export declare function normalizeDocLocator(locator: Locator): Locator;
/** Stable equality key of one document locator. */
export declare function docLocatorKey(locator: Locator): string;
/** The projection a document read should use. */
export declare function docProjectionOf(locator: FeishuDocLocator): FeishuDocProjection;
/** A stable display title for a locator that has not been read yet. */
export declare function docLocatorTitle(locator: FeishuDocLocator): string;
/**
 * Parse one canonical task locator. The display number is always rejected —
 * it can never update or read a task.
 * @throws {ClueError} `invalid-request` for a malformed locator.
 */
export declare function parseTaskLocator(value: Locator): FeishuTaskLocator;
/** Canonicalize one task locator. */
export declare function normalizeTaskLocator(locator: Locator): Locator;
/** Stable equality key of one task locator. */
export declare function taskLocatorKey(locator: Locator): string;
/** A wiki locator (resolved or not). */
export declare function isWikiLocator(locator: FeishuDocLocator): locator is FeishuWikiLocator;
