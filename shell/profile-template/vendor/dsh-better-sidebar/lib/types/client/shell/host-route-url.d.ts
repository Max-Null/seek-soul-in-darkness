/**
 * The channel prefix host routes must carry on THIS page, or ''.
 *
 * A paired remote page reaches the Host through the remote Web UI plugin's
 * `/remote` gateway. The harness browser-auth cookie is authority-bound and a
 * phone never holds one, so the plugin's own fence (`connection.admit`) answers
 * 403 to every `/sidebar/*` request that does not ride that channel. Fetch,
 * WebSocket and resource `src` traffic is rewritten for us; a NAVIGATION — a
 * download anchor, `window.open`, a link the user middle-clicks — cannot be,
 * because the page cannot attach a header to it. Naming the channel in the URL
 * is the only way such a request arrives, and the pairing cookie a navigation
 * carries authenticates it.
 *
 * The seat is read as an opaque global rather than imported, so this package
 * keeps no compile-time dependency on a plugin that may be absent, retired, or
 * replaced: no seat means the page is local (or reaches the Host by some other
 * means) and every route keeps its plain path.
 * @returns `/remote` while the channel seat is installed, otherwise ''.
 */
export declare function channelRoutePrefix(): string;
/**
 * Resolve one HTTP host route against the injected base.
 * @param path - The route, with or without a leading slash
 * (`sidebar/api/fs.tree`, `sidebar/file?sessionId=…`).
 * @param baseUrl - Override for the shared transport base; specs pass a static
 * prefix so resolution stays pure.
 * @returns The absolute route URL (the base's origin + any prefix included).
 */
export declare function hostRouteUrl(path: string, baseUrl?: string): URL;
/**
 * Resolve one host route the browser will NAVIGATE to — a download anchor, a
 * `window.open` target, a preview iframe — on the channel when this page rides
 * one.
 *
 * Deliberately separate from {@link hostRouteUrl}: a fetched route must stay on
 * its plain path so the channel's own fetch patch still rewrites it AND attaches
 * the cookieless device credential. A URL that already carries the channel
 * prefix is skipped by that patch, so pre-prefixing a fetch would silently drop
 * the credential and break a paired browser that blocks cookies. A navigation
 * has the opposite constraint — the page cannot attach a header to it at all —
 * so naming the channel in the URL is the only way it arrives, authenticated by
 * the pairing cookie it carries.
 * @param path - The route, with or without a leading slash
 * (`sidebar/file?sessionId=…&download=1`, `sidebar/html/s/ws/index.html`).
 * @param baseUrl - Override for the shared transport base.
 * @returns The absolute route URL, channel-prefixed when the channel is
 * installed (never doubled).
 */
export declare function hostNavigationUrl(path: string, baseUrl?: string): URL;
/**
 * {@link hostRouteUrl} with the `ws:`/`wss:` scheme `WebSocket` requires.
 *
 * Deliberately WITHOUT the channel prefix: the gated twins of these sockets are
 * the fixed list the channel registers upgrade routes for, and a prefix on any
 * other path only turns the fence's 403 into a 404.
 * @param path - The socket route (`sidebar/ws/fs-watch`).
 * @param baseUrl - Override for the transport base.
 * @returns The absolute `ws:`/`wss:` URL.
 */
export declare function hostWebSocketUrl(path: string, baseUrl?: string): URL;
