/**
 * dsh-better-sidebar host half entrypoint: exports the Cordis plugin contract
 * (`name`, `inject`, `Config`, `apply`), public package types, and wires the
 * host modules under `src/host/`.
 *
 * Every `/sidebar/*` route delegates admission to the same public Connection
 * service as the `/api` gateway (Host/Origin and browser authentication), read
 * per request. All operations are conversation-scoped.
 */
import type { Context } from './shared/context-types.ts';
import { FS_TREES_MAX_PATHS } from './shared/fs-batch.ts';
import { Config, type ResolvedSidebarConfig, type SidebarConfig } from './host/config.ts';
import { mediaTypeForPath } from './host/routes/http-routes.ts';
export { Config };
export type { SidebarReadResult } from './host/fs/fs-read.ts';
export type { SidebarConfig, ResolvedSidebarConfig };
export type { Context } from './shared/context-types.ts';
export type { BetterSidebarService, TabDescriptor, TabComponentProps, FileViewerDescriptor, FileViewerProps, FileFetchStrategy, } from './client/service.ts';
export { contentDispositionOf } from './host/archive/archive-route.ts';
/** Plugin identity for cordis.yml rows. */
export declare const name = "dsh-better-sidebar";
/** Row bound of one `fs.trees` batch request (a mount/refresh sends what it
 *  shows, split into cap-sized batches by the client — see `fs-batch.ts`). */
export { FS_TREES_MAX_PATHS };
export type { SidebarFsLevel } from './host/routes/api-dispatch.ts';
/** Services required before mounting: routes, sessions, native request admission, and tools. */
export declare const inject: string[];
export { mediaTypeForPath };
export type { SidebarSettingsFace } from './host/settings-face.ts';
/**
 * Plugin body: mount the fenced routes and the sidebar_open push socket.
 * @param ctx - host plugin context (webServer, sessions, connection).
 * @param config - deployment-provided limits; the Loader validates against
 * {@link Config} and fills defaults, direct callers get them from
 * {@link resolveSidebarConfig}.
 */
export declare function apply(ctx: Context, config?: SidebarConfig): void;
