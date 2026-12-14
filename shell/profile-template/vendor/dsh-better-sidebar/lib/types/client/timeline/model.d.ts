/**
 * Timeline data model, projection parser, weighted progress calculation,
 * priority inheritance, control-request reconciliation, and duration helpers.
 *
 * All algorithms mirror `@deepseek-ai/dsh-timeline` (`records.ts`, `tasks.ts`,
 * `controls.ts`, `periods.ts`, `policy.ts`, `checkpoint.ts`) so every metric,
 * percentage cap (`0.9999`), control status, and checkpoint validation agrees
 * byte-for-byte with the host plugin without importing it.
 */
export type TimelineStatus = 'pending' | 'active' | 'paused' | 'blocked' | 'done' | 'retired';
export type TimelinePriority = 'P0' | 'P1' | 'P2' | 'P3';
export declare const TIMELINE_PRIORITIES: readonly TimelinePriority[];
export type TimelineMode = 'serial' | 'parallel';
export declare const PROGRESS_STATES: readonly ["done", "active", "pending", "blocked"];
export type TimelineProgressState = (typeof PROGRESS_STATES)[number];
export type TimelineProgressParts = Record<TimelineProgressState, {
    fraction: number;
    leaves: number;
    titles: string[];
}>;
export interface TimelineMeasure {
    progress: number;
    remaining: number | null;
    status: TimelineStatus;
    parts?: TimelineProgressParts;
}
export interface TimelineTaskRevision {
    parent: string | null;
    title: string;
    description: string;
    status: TimelineStatus;
    progress: number;
    previousProgress: number | null;
    done: readonly [number, number];
    weight: number;
    note: string;
    details: string;
    priority: TimelinePriority | null;
    at: number;
}
export interface TimelineTask {
    id: string;
    parent: string | null;
    title: string;
    description: string;
    status: TimelineStatus;
    done: readonly [number, number];
    timeShare: number;
    remaining: number | null;
    mode: TimelineMode;
    note: string;
    details: string;
    priority: TimelinePriority | null;
    createdAt: number;
    updatedAt: number;
    history: readonly TimelineTaskRevision[];
}
export interface TimelineTree {
    id: string;
    title: string;
    description: string;
    tasks: readonly TimelineTask[];
    createdAt: number;
    lastTaskUpdate?: number;
}
export interface TimelineControlOutcome {
    status: 'applied' | 'completed' | 'unavailable' | 'answered' | 'superseded';
    at: number;
}
export interface TimelineControl {
    action: 'pause' | 'resume';
    delivery: 'sending' | 'accepted' | 'unknown';
    outcome: TimelineControlOutcome | null;
}
export type TimelineAnnotationTarget = {
    kind: 'tree';
    tree: string;
} | {
    kind: 'task';
    tree: string;
    task: string;
} | {
    kind: 'report';
    report: string;
};
export type TimelineControlTarget = Exclude<TimelineAnnotationTarget, {
    kind: 'report';
}>;
export interface TimelineAnnotation {
    id: string;
    target: TimelineAnnotationTarget;
    text: string;
    createdAt: number;
    reply: {
        text: string;
        createdAt: number;
    } | null;
    control?: TimelineControl;
}
export interface TimelineReportSummary {
    progress: readonly string[];
    uncertainties: readonly string[];
    userActions: readonly string[];
}
export interface TimelineReport {
    id: string;
    level: number;
    start: number;
    end: number;
    createdAt?: number;
    policy: string;
    children: readonly string[];
    source: 'model' | 'no-activity';
    toolCount: number;
    covered: number;
    contextSeq: number;
    workMs?: number;
    ranges?: readonly (readonly [number, number])[];
    summary: TimelineReportSummary;
}
export interface TimelineView {
    trees: readonly TimelineTree[];
    annotations: readonly TimelineAnnotation[];
    activeTreeId: string | null;
    reports: readonly TimelineReport[];
    error: string | null;
}
export type TimelineProgressPrecision = 0 | 1 | 2 | 3;
export interface TimelineSettings {
    progressDecimals: TimelineProgressPrecision;
    segmentedProgress: boolean;
    reportsEnabled: boolean;
    intervalMs: number;
    rollupFactors: readonly number[];
}
export declare const MINUTE_MS = 60000;
export declare const CONTROL_WAIT_MS: number;
export declare const CHECKPOINT_BYTES: number;
export declare const DEFAULT_TIMELINE_SETTINGS: TimelineSettings;
/** Parse the host `timeline` projection wire payload safely. */
export declare function parseTimelineView(raw: unknown): TimelineView | null;
/**
 * Exact port of `@deepseek-ai/dsh-timeline` `measureAll`:
 * computes weighted completion, status rollup, serial/parallel remaining work,
 * and optional 4-segment breakdown (`ProgressParts`) for every task and the virtual root (`null`).
 */
export declare function measureAll(tasks: readonly TimelineTask[], withParts?: boolean): ReadonlyMap<string | null, TimelineMeasure>;
/** Effective priority of each task (inherits ancestor priority unless overridden). */
export declare function prioritiesOf(tasks: readonly TimelineTask[]): ReadonlyMap<string, TimelinePriority | null>;
export declare function latestControl(annotations: readonly TimelineAnnotation[], target: TimelineControlTarget): TimelineAnnotation | undefined;
export declare function controlTargetsOverlap(left: TimelineAnnotationTarget, right: TimelineAnnotationTarget, trees: readonly TimelineTree[]): boolean;
export declare function pendingControl(annotations: readonly TimelineAnnotation[], target: TimelineControlTarget, trees: readonly TimelineTree[], now: number): TimelineAnnotation | undefined;
/** Keep incomplete work below 100% at the chosen precision. */
export declare function formatProgress(value: number, decimals?: TimelineProgressPrecision): string;
export declare function formatWeight(weight: number): string;
export declare function savedPeriod(report: TimelineReport): number | undefined;
export declare function reportPeriods(cadence: {
    intervalMs: number;
    rollupFactors: readonly number[];
}): number[];
export declare function formatPeriod(ms: number): string;
export declare function formatDuration(ms: number): string;
export declare function formatMinutes(minutes: number): string;
export declare function formatRelativeTime(ms: number, now: number, zh: boolean): string;
export declare function formatDateTimeRange(start: number, end: number): string;
export interface TreeTimingEstimate {
    elapsedMs: number;
    activeWorkMs: number | null;
    remainingMs: number | null;
    estimatedEndAt: number | null;
    estimatedTotalMs: number | null;
    working: boolean;
    showEstimate: boolean;
    estimateBasis: 'explicit' | 'active' | 'elapsed' | 'none';
}
export interface ReportEffectiveWindow {
    start: number;
    end: number;
    isBurst: boolean;
}
/**
 * Resolve the actual active execution window of a report.
 * When `report.ranges` is present, its min..max reflects the real turn burst
 * rather than the multi-day idle watermark stored in `report.start .. report.end`.
 */
export declare function reportEffectiveWindow(report: Pick<TimelineReport, 'start' | 'end' | 'ranges'>): ReportEffectiveWindow;
/**
 * Compute actual active agent work duration for a plan, excluding multi-hour/day
 * idle hiatuses between sessions.
 */
export declare function computeActiveWorkMs(tree: TimelineTree, reports: readonly TimelineReport[], working: boolean, now: number): number | null;
export declare function estimateTreeTiming(tree: TimelineTree, overall: TimelineMeasure | undefined, running: boolean, now: number, reports?: readonly TimelineReport[]): TreeTimingEstimate;
/**
 * Distribute remaining time budget from plan root (`null`) down through
 * serial and parallel subtrees onto unfinished non-retired tasks.
 */
export declare function estimateTaskRemainingMap(tree: TimelineTree, measures: ReadonlyMap<string | null, TimelineMeasure>, planRemainingMs: number | null): ReadonlyMap<string, number>;
export interface TimelineWindowTaskEvent {
    treeId: string;
    treeTitle: string;
    taskId: string;
    taskTitle: string;
    status: TimelineStatus;
    fromProgress: number | null;
    toProgress: number;
    at: number;
    note: string;
}
/** Find tasks whose revision history or update timestamp falls inside the report's active window. */
export declare function correlateTasksForReport(trees: readonly TimelineTree[], report: Pick<TimelineReport, 'start' | 'end' | 'ranges'>): TimelineWindowTaskEvent[];
/** Find active reports whose time window contains any revision or activity timestamp of `task`. */
export declare function correlateReportsForTask(task: TimelineTask, reports: readonly TimelineReport[]): TimelineReport[];
export interface TimelineReportBranch {
    report: TimelineReport;
    children: TimelineReportBranch[];
}
/**
 * Group reports by rollup hierarchy: higher-level reports contain their child
 * reports when present in `reports`, while unrolled newest reports appear at root.
 */
export declare function buildReportHierarchy(reports: readonly TimelineReport[]): TimelineReportBranch[];
export interface UnwrappedReportRollup {
    primary: TimelineReport;
    collapsedLevels: number[];
    subBranches: TimelineReportBranch[];
    /** Direct child branches of `primary`, preserved so the user can always expand rollup hierarchy on demand. */
    inspectableChildren: TimelineReportBranch[];
}
/**
 * Collapse degenerate 1-to-1 single-child rollup chains (e.g. a 4h rollup wrapping
 * a single 1h rollup wrapping a single 15m report over the exact same single turn)
 * so the timeline never displays 3 stacked copies of the same summary, while keeping
 * `inspectableChildren` available for on-demand hierarchy inspection.
 */
export declare function unwrapDegenerateRollup(branch: TimelineReportBranch): UnwrappedReportRollup;
export interface TimelineStageSegment {
    id: string;
    title: string;
    index: number;
    status: TimelineStatus;
    progress: number;
    weightShare: number;
    doneLeaves: number;
    totalLeaves: number;
    isGroup: boolean;
    mode: TimelineMode;
}
/**
 * Build top-level proportional stage segments for the interactive Stage Ribbon.
 * Respects single-root unwrapping when a lone root group duplicates `tree.title`.
 */
export declare function buildStageSegments(tree: TimelineTree, measures: ReadonlyMap<string | null, TimelineMeasure>): TimelineStageSegment[];
export interface AnnotationStatusMeta {
    labelKey: 'timelineControlApplied' | 'timelineTaskCompleted' | 'timelineControlUnavailable' | 'timelineControlAnswered' | 'timelineControlSuperseded' | 'timelineControlWaiting' | 'timelineControlDeliveryUnknown' | 'timelineAnnotationOpen' | 'timelineAnnotationResolved';
    tone: 'success' | 'warning' | 'neutral' | 'info';
}
export declare function annotationStatusMeta(annotation: TimelineAnnotation): AnnotationStatusMeta;
export interface CheckpointPreview {
    title: string;
    taskCount: number;
    progress: number;
}
/** Validate a `.timeline.json` file client-side before sending to `/timeline` import RPC. */
export declare function validateCheckpointPreview(content: string): CheckpointPreview;
export declare function minuteAt(time: number): number;
