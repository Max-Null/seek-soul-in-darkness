/**
 * The session media catalogue's host half: fold a conversation's durable event
 * log into the media rows the viewer lists.
 *
 * `media.list` is the one method this layer exposes today. The raw byte route
 * and the durable thumbnail slots build on the same catalogue in follow-up
 * changes, which is why the fold and its cache live here rather than inside a
 * single route handler.
 */
import type { Context } from '../../shared/context-types.ts';
import type { MediaListValue } from '../../shared/session-media.ts';
import type { MediaCaches } from './media-cache.ts';
/**
 * Build the JSON method that lists one session's media history.
 * @param ctx - host plugin context.
 * @param caches - this mount's cache set.
 * @returns the `/sidebar/api` method this layer adds.
 */
export declare function buildMediaApi(ctx: Context, caches?: MediaCaches): {
    'media.list': (payload: unknown) => Promise<MediaListValue>;
};
