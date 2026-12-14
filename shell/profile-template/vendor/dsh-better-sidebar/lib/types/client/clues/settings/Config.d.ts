import { type ClueRuntimeApi } from '../runtime-api.ts';
import type { CluePermissionPreferences } from './permission-preferences.ts';
/** Props of the configuration page (S6 window content). */
interface SourceConfigPageProps {
    readonly sourceId: string;
    readonly sourceName: string;
    readonly dependencyIds: readonly string[];
    readonly connectionId?: string;
    readonly permissionPreferences?: CluePermissionPreferences;
    /**
     * One-shot intent supplied by a USER-CLICKED entry point (the browser's
     * install CTA). After the first completed status read, the page generates
     * the install plan for the first missing/incompatible dependency. The plan
     * is still only a proposal: starting the install keeps its explicit
     * confirmation step. A regular settings open omits this and performs no
     * automatic plan.
     */
    readonly initialAction?: 'install';
    /** Test/exotic-host seam; production uses the plugin's one wire wrapper. */
    readonly runtime?: ClueRuntimeApi;
}
/**
 * Render the source configuration page.
 * @param props - source identity/needs plus the injectable runtime wrapper.
 */
export declare function SourceConfigPage(props: SourceConfigPageProps): import("react").JSX.Element;
export {};
