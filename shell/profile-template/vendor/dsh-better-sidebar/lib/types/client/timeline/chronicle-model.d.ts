/**
 * Unified Chronological Stream (`时间脉络`) model.
 *
 * Merges all three timestamped Timeline data streams onto one reverse-chronological
 * axis (newest first):
 * 1. Interval Reports (`TimelineReport`) — using real active burst windows (`report.ranges`)
 *    and collapsing degenerate 1-to-1 single-child rollup chains (`unwrapDegenerateRollup`)
 * 2. Task Milestones (`task.history` revisions & synthetic task transitions) — clustered
 *    into 5-minute work bursts so even fresh (<15m) sessions have a rich, live timeline
 * 3. Discussions & Control Requests (`TimelineAnnotation`) — interleaved at exact timestamps
 *
 * Also computes hiatus dividers (`>= 30m` gaps) and a non-linear Episode Scrubber so
 * multi-day idle gaps never compress active work into invisible 1-pixel specks.
 */
import { type TimelineAnnotation, type TimelineReport, type TimelineReportBranch, type TimelineStatus, type TimelineView, type TimelineWindowTaskEvent } from './model.ts';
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
