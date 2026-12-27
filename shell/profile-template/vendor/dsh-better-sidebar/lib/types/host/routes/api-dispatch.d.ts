import type { Context } from '../../shared/context-types.ts';
import type { ArchiveTasks } from '../archive/archive-route.ts';
import type { ResolvedSidebarConfig } from '../config.ts';
import type { SidebarFsEntry } from '../fs/fs-tree.ts';
import type { MediaCaches } from '../media/media-cache.ts';
import type { SidebarSettingsFace } from '../settings-face.ts';
/** One level of an `fs.trees` batch: either a listing or that level's failure. */
export interface SidebarFsLevel {
    path: string;
    entries: SidebarFsEntry[];
    truncated: boolean;
    /** Present only when THIS level failed (the batch itself still succeeded). */
    error?: string;
}
/** One API method dispatch table entry. */
export type ApiMethod = (payload: unknown, signal?: AbortSignal) => Promise<unknown> | unknown;
export declare function buildApi(ctx: Context, resolved: ResolvedSidebarConfig, getSettings: () => SidebarSettingsFace | undefined, archiveTasks: ArchiveTasks, mediaCaches: MediaCaches): Record<string, ApiMethod>;
