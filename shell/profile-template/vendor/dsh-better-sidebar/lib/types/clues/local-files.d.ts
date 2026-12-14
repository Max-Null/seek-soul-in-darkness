import { type ClueSourceDescriptor, type ClueTypeDescriptor, type Locator } from './types.ts';
import type { ClueSourceRegistration } from './service.ts';
/** Built-in source id (`builtin.files`). */
export declare const LOCAL_FILE_SOURCE_ID: "builtin.files";
/** The three content types the local source offers. */
export declare const LOCAL_FILE_TYPE_IDS: {
    readonly markdown: "builtin.files.markdown";
    readonly text: "builtin.files.text";
    readonly binary: "builtin.files.binary";
    readonly directory: "builtin.files.directory";
};
/** One local-file type id. */
export type LocalFileTypeId = (typeof LOCAL_FILE_TYPE_IDS)[keyof typeof LOCAL_FILE_TYPE_IDS];
/** Path dialect a locator was written in. */
export type LocalFileDialect = 'posix' | 'win32';
/** The resolution root of a local file reference. */
export type LocalFileRoot = {
    readonly kind: 'workspace';
    readonly workspaceId: string;
} | {
    readonly kind: 'external';
};
/** The source-owned stable address of one local file. */
export interface LocalFileLocator {
    readonly root: LocalFileRoot;
    /** Workspace-relative (workspace root) or absolute (external root) path. */
    readonly path: string;
    readonly dialect: LocalFileDialect;
}
/** Caller-supplied scope of one list/search (a directory). */
export type LocalFileScope = string | {
    readonly path?: string;
    readonly locator?: Locator;
} | null | undefined;
/** The source descriptor (stable host-side metadata; no React here). */
export declare function localFileSourceDescriptor(): ClueSourceDescriptor;
/** The three type descriptors the local source registers. */
export declare function localFileTypeDescriptors(): ClueTypeDescriptor[];
/** The dialect a raw user path is written in. */
export declare function dialectOfText(text: string): LocalFileDialect;
/** Whether `path` is absolute in `dialect` (never the host's own guess). */
export declare function isAbsoluteIn(dialect: LocalFileDialect, path: string): boolean;
/**
 * Parse and canonicalize an untrusted locator. The returned form is the
 * equality basis: every source operation normalizes before comparing.
 * @param locator - the raw locator.
 */
export declare function normalizeLocalFileLocator(locator: Locator): LocalFileLocator;
/** Stable equality key of a normalized locator (win32 paths fold case). */
export declare function localFileLocatorKey(locator: LocalFileLocator): string;
/** The type a path is listed/resolved as (extension heuristic, read sniffs). */
export declare function localFileTypeOf(path: string, dialect?: LocalFileDialect): LocalFileTypeId;
/**
 * Create the `builtin.files` source registration. The returned object is what
 * `CluesService.registerSource` takes; installing it is the caller's job.
 */
export declare function createLocalFileSource(): ClueSourceRegistration;
