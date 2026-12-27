import type { TimelineAnnotation, TimelineReport, TimelineReportBranch, TimelineStatus, TimelineView, TimelineWindowTaskEvent } from './model.ts';
export type ChronicleFilter = 'all' | 'reports' | 'milestones' | 'discussions';
export interface ChronicleMilestoneEvent {
    treeId: string;
    treeTitle: string;
    taskId: string;
    taskTitle: string;
    status: TimelineStatus;
    fromProgress: number | null;
    toProgress: number;
    note: string;
    at: number;
}
export interface ChronicleReportEntry {
    kind: 'report';
    id: string;
    at: number;
    windowStart: number;
    windowEnd: number;
    isBurstWindow: boolean;
    report: TimelineReport;
    collapsedLevels: readonly number[];
    subBranches: readonly TimelineReportBranch[];
    inspectableChildren: readonly TimelineReportBranch[];
    correlatedTasks: readonly TimelineWindowTaskEvent[];
    discussionCount: number;
    gapAfterMs: number;
}
export interface ChronicleMilestoneEntry {
    kind: 'milestone';
    id: string;
    at: number;
    startAt: number;
    events: readonly ChronicleMilestoneEvent[];
    gapAfterMs: number;
}
export interface ChronicleDiscussionEntry {
    kind: 'discussion';
    id: string;
    at: number;
    annotation: TimelineAnnotation;
    gapAfterMs: number;
}
export type ChronicleEntry = ChronicleReportEntry | ChronicleMilestoneEntry | ChronicleDiscussionEntry;
export interface ChronicleScrubberSlot {
    id: string;
    entryId: string;
    at: number;
    kind: ChronicleEntry['kind'];
    tone: 'active' | 'done' | 'alert' | 'quiet';
    weight: number;
    hasGapBefore: boolean;
    summary: string;
}
export interface ChronicleModel {
    entries: readonly ChronicleEntry[];
    scrubber: readonly ChronicleScrubberSlot[];
    counts: {
        all: number;
        reports: number;
        milestones: number;
        discussions: number;
    };
}
export interface BuildChronicleOptions {
    view: TimelineView;
    filter: ChronicleFilter;
    reportLevelFilter: 'all' | number;
    showNoActivity: boolean;
}
export declare function buildChronicleModel(options: BuildChronicleOptions): ChronicleModel;
