import type { Context } from '../../shared/context-types.ts';
import type { WindowHostController } from './types.ts';
export declare const WINDOW_SIDEBAR_KIND = "better-sidebar-window";
export declare function windowSidebarAddress(sessionId: string, id: string): string;
/** Install once in client/index beside registerNativeSurface, and dispose on teardown. */
export declare function registerWindowSidebarSurface(ctx: Context, host: WindowHostController): () => void;
