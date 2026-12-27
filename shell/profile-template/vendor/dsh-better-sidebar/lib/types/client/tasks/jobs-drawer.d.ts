import type { ReactNode } from 'react';
import type { SidebarClientJobsService, SidebarJobView, SidebarObservedJob } from '../../shared/context-types.ts';
import type { ContextDiagnosticTarget } from '../shell/context-diagnostics-controller.ts';
import type { TreeJob } from './subagent-jobs.ts';
/** The agent count at which the drawer starts collapsed. */
export declare const JOBS_DRAWER_COLLAPSE_AT = 8;
export interface JobsDrawerProps {
    rows: readonly TreeJob[];
    /** The host client jobs service; absent → no kill control is offered. */
    jobs: SidebarClientJobsService | undefined;
    /** The observed output of the job whose panel is open (host stream). */
    observed: SidebarObservedJob | undefined;
    /** Agent count of the tree (root included) — the auto-collapse signal. */
    agentCount: number;
    /** Follow the agent-count collapse rule unless the reader overrides it. */
    autoCollapse?: boolean;
    /** Open the output popover of one row (anchor = the row's main button). */
    onOpenOutput: (row: TreeJob, anchor: HTMLElement) => void;
    /** The job whose output popover is currently open (row highlight). */
    openJobId?: string;
    /**
     * Whether the page hosting the drawer is really on screen (the native tab's
     *  own `visible`). Omitted = assume it is: a parked Tasks tab must not keep a
     *  per-second clock running.
     */
    visible?: boolean;
}
export declare function JobsDrawer(props: JobsDrawerProps): ReactNode;
/**
 * The output WINDOW of one job: what the host streams for an observer of this
 * job, inside the plugin's persistent floating window. The window owns the
 * frame, the geometry and the dismissal contract; this component owns the
 * content (status header rows, the terminal tail) and the footer controls
 * (follow-latest, two-click kill).
 */
export declare function JobOutputWindow(props: {
    /** The host client jobs service (absent → the panel only reports that). */
    jobs: SidebarClientJobsService | undefined;
    job: SidebarJobView;
    /** The owner session the roster carried the job under (kill + observation). */
    ownerSessionId: string;
    /** The host's streamed observation of THIS job (undefined until it arrives). */
    observed: SidebarObservedJob | undefined;
    /**
     * The diagnostics target of the conversation that OWNS this job, resolved by
     * the caller from the tree model (`undefined` = the owner is not in this
     * tree, or the page has no such capability): the window never derives it
     * from `ownerSessionId`, which names the session the roster was WATCHED
     * under, not the session that owns the job.
     */
    diagnostics?: ContextDiagnosticTarget | undefined;
    /** The row's main button — where the window first appears. */
    anchor?: HTMLElement | null;
    /** Close the window (the close button, or Escape). */
    onClose: () => void;
}): ReactNode;
