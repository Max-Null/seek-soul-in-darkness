import type { Context, SidebarHttpRequest } from '../../shared/context-types.ts';
import { type ArchiveTasks } from '../archive/archive-route.ts';
import type { AgentOpenRegistry } from './agent-opens.ts';
import type { ApiMethod } from './api-dispatch.ts';
/** Content type served by /sidebar/file and /sidebar/html; unknowns use a binary-safe fallback. */
export declare function mediaTypeForPath(path: string): string;
export interface RegisterSidebarRoutesOptions {
    ctx: Context;
    fence: (req: SidebarHttpRequest) => boolean;
    api: Record<string, ApiMethod>;
    archiveTasks: ArchiveTasks;
    agentOpenRegistry: AgentOpenRegistry;
    disposeOpenTools: () => void;
}
/**
 * Register every `/sidebar/*` HTTP route and WebSocket upgrade handler on
 * `ctx.webServer`, along with teardown of the WebSocket servers and registries.
 */
export declare function registerSidebarRoutes({ ctx, fence, api, archiveTasks, agentOpenRegistry, disposeOpenTools, }: RegisterSidebarRoutesOptions): void;
