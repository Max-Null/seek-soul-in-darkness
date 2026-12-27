/**
 * Live settings face binding for `dsh-better-sidebar`: identifies this plugin's
 * own Loader row, opts out of the native auto-form, checks mutual exclusion
 * with `aionui-panel`, and gates the model-facing `sidebar_open` tool on the
 * `agentOpenTools` preference.
 */
import type { Context } from '../shared/context-types.ts';
import type { SidebarPrefs } from './config.ts';
import type { AgentOpenRegistry } from './routes/agent-opens.ts';
/**
 * The live face of the side card settings namespace, bound to the settings
 * service when it is mounted. The DSH settings RPC domain only serves
 * allowlisted namespaces (api-proxy exposedNamespaces), so the client reads
 * and writes THIS namespace through the plugin's own fenced /sidebar routes,
 * which call the seam in-process — no configuration-client gate involved.
 */
export interface SidebarSettingsFace {
    /** The current resolved value + revision (undefined while the settings service is absent). */
    get: () => {
        value?: unknown;
        revision?: number;
    };
    /**
     * Whether the dsh-web-ui family's aionui-panel has been selected as the
     * right-panel provider (the `aionui-panel` settings namespace resolves
     * `rightPanel: 'aionui-panel'`). While true the sidebar must not mount —
     * the two right panels are mutually exclusive. False when the namespace is
     * absent (no aionui installed) or the provider is anything else.
     */
    externalDisable: () => boolean;
    /** Merge a patch (revision-guarded) and return the fresh resolved view. */
    update: (patch: Record<string, unknown>, expectedRevision?: number) => Promise<{
        value?: unknown;
        revision?: number;
    }>;
}
/**
 * The Loader entry id of this plugin's own row.
 *
 * DSH 0.1.7 addresses settings forms by profile entry id, and that id is a
 * mount choice rather than a package property: this bundle's patch uses
 * `better-sidebar`, while an aggregate bundle mounts the same package under
 * its own id. The row is therefore identified by the package name plus fiber
 * identity, with an enabled same-name row as the fallback for the moment
 * before the fiber is attached.
 * @param ctx - the plugin's own context.
 * @returns the row's configured id, or undefined when no row can be identified.
 */
export declare function ownEntryId(ctx: Context): string | undefined;
export interface BoundSettingsFace {
    getSettings: () => SidebarSettingsFace | undefined;
    readPrefs: () => SidebarPrefs;
    disposeOpenTools: () => void;
}
/**
 * Bind the settings service (when present) and synchronize the `agentOpenTools`
 * gate on mount and on every settings read/update.
 */
export declare function bindSidebarSettingsFace(ctx: Context, agentOpenRegistry: AgentOpenRegistry): BoundSettingsFace;
