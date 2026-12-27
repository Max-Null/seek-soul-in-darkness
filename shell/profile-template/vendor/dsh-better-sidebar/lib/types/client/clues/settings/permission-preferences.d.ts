import type { SidebarSettingsClient } from '../../shell/prefs.ts';
export interface CluePermissionPreferences {
    load: (connectionId: string) => Promise<readonly string[] | undefined>;
    save: (connectionId: string, capabilities: readonly string[]) => Promise<void>;
}
/** Persist only the next requested capability ids; OAuth credentials stay with lark-cli. */
export declare function createCluePermissionPreferences(settings?: SidebarSettingsClient): CluePermissionPreferences;
export declare const cluePermissionPreferences: CluePermissionPreferences;
