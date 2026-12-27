/** One fetched local resource, already in memory. */
export interface InlineResource {
    readonly bytes: Uint8Array;
    readonly mediaType: string;
}
/**
 * Fetch one same-origin resource. The caller decides how (the component uses
 * `fetch` with same-origin credentials and an abort signal); returning
 * undefined means "leave the authored reference alone".
 */
export type FetchInlineResource = (url: string) => Promise<InlineResource | undefined>;
/**
 * Resolve a same-origin resource reference. Returns undefined for empty /
 * fragment destinations, external origins, and every non-http(s)/non-custom
 * protocol this preview cannot inline.
 */
export declare function inlineableUrl(reference: string, baseUrl: string): URL | undefined;
/**
 * Whether a resolved resource URL lies inside the previewed file's own folder:
 * same origin, the document is a `/sidebar/html/<session>/...` route, and the
 * resource path is the document's folder prefix followed only by plain name
 * segments. Each segment is checked DECODED, because the route decodes it
 * before joining the path: an empty, `.` or `..` segment, or one hiding a `/`
 * or `\` (`%2F`, `%5C`, or a raw backslash, which a non-special scheme keeps
 * in the path), is refused. Everything else — a walk out of the folder,
 * another session's route, `/sidebar/file` or any other same-origin endpoint —
 * is never fetched. The folder comes from `documentUrl`, never from an
 * authored `<base>`, so a page cannot widen it.
 * @param resourceUrl - The absolute resource URL about to be fetched.
 * @param documentUrl - The previewed file's absolute route URL.
 * @returns true only for a file at or below the document's folder.
 */
export declare function insidePreviewFolder(resourceUrl: string, documentUrl: string): boolean;
/**
 * Base64 in bounded chunks so a multi-megabyte asset cannot overflow the
 *  argument stack through `String.fromCharCode(...bytes)`.
 */
export declare function bytesToBase64(bytes: Uint8Array): string;
/**
 * Build the self-contained document for one HTML file.
 * @param html - The authored HTML text.
 * @param documentUrl - The file's absolute route URL (the base for relatives).
 * @param fetchResource - Resource fetcher (injected; may fail); only called
 *  for URLs inside the document's own folder.
 * @returns The rewritten, UTF-8, self-contained HTML.
 */
export declare function inlineHtmlDocument(html: string, documentUrl: string, fetchResource: FetchInlineResource): Promise<string>;
