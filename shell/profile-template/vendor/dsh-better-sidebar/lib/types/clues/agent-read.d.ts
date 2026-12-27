/**
 * The one fixed local read route for clue references (post-tool revision).
 *
 * `POST /sidebar/agent/clues/read`
 *
 * Body: `{ workspaceId, reference, sessionId, offset?, snapshotOffset?,
 * commentsCursor?, parentId? }`, where `reference` is exactly one
 * `[[dsh-clue:…]]`, `[[dsh-cluepack:…]]` or `[[dsh-clue-snapshot:…]]` token.
 * Any other body key, a non-empty query string, or a non-JSON content type is
 * refused. `commentsCursor` and `parentId` are clue-only discussion follow-ups:
 * they dispatch to the comments reader and do NOT re-read the resource body.
 * The response is the existing JSON envelope (`{ok:true,value}` /
 * `{ok:false,error}`); the value is produced by `./tools.ts`.
 *
 * SECURITY — a narrowly approved, fixed-route authentication exception:
 * the normal `/sidebar/api` fence is NOT applied here. A request may execute
 * only when ALL of the following are true:
 * - the method is POST (no GET/OPTIONS/HEAD, no CORS, no preflight);
 * - the URL is origin-form (an absolute-form proxy request is refused);
 * - `req.socket.remoteAddress` is a loopback address (`127/8`, `::1`, or an
 *   IPv4-mapped form) — the real peer socket, never a header;
 * - `req.socket.localPort` equals the listener's actual OS-bound
 *   `ctx.webServer.port` (read dynamically, never hard-coded);
 * - `Host` is a literal loopback name (`localhost` / `127/8` / `::1`) with
 *   exactly that listening port;
 * - there is no `Origin`, no `sec-fetch-*` header, and no
 *   `Forwarded` / `X-Forwarded-*` header (all are browser/proxy signals);
 * - `Content-Type` is `application/json`.
 *
 * Anything else is refused before the body is read. The route is deliberately
 * not an authorization model for remote callers: any other local process that
 * knows the port can read these references too. It only removes the login
 * requirement for this one read-only endpoint; every other `/sidebar` route
 * keeps the ordinary fence and still answers 403 without authentication.
 *
 * The body is bounded by the existing default `readJsonBody` limit (1 MiB).
 * The request/response close events abort a pending source read.
 */
import type { SidebarWebRoute, SidebarWebServer } from '../shared/context-types.ts';
import type { CluesService } from './service.ts';
import type { ClueReaderRegistry, ClueReaderValue } from './tools.ts';
import { CLUE_AGENT_READ_ROUTE_PATH, isLoopbackAddress } from './tools.ts';
export { CLUE_AGENT_READ_ROUTE_PATH, isLoopbackAddress };
/** The listener facts this route consumes (dynamic getters supply them). */
export interface ClueAgentReadWebServer {
    readonly port?: number;
    getOrigin?: () => string;
}
/** Dependencies of {@link createClueAgentReadRoute}. */
export interface ClueAgentReadDeps {
    readonly clues: CluesService;
    /**
     * Dynamic listener facts. Called per request so the route never captures a
     * stale port and never assumes a development default.
     */
    readonly getWebServer?: () => ClueAgentReadWebServer | undefined;
    /** Dynamic workspace registry (the service may appear after this plugin). */
    readonly getWorkspaceRegistry?: () => ClueReaderRegistry | undefined;
    readonly logger?: {
        warn?: (message: string) => void;
    };
}
/**
 * Create the fixed loopback clue read route.
 * @param deps - clue service plus dynamic listener/registry getters.
 */
export declare function createClueAgentReadRoute(deps: ClueAgentReadDeps): SidebarWebRoute;
/**
 * Install the fixed route on the host web server.
 *
 * @param ctx - host context (webServer + dynamic service lookup).
 * @param clues - the live clue service.
 * @returns the route disposer (Cordis effect owns it in the host entry).
 */
export declare function installClueAgentRead(ctx: {
    readonly webServer: SidebarWebServer;
    get?: (name: string) => unknown;
}, clues: CluesService): () => void;
/** Re-export the canonical value type for the route's test seam. */
export type { ClueReaderValue };
