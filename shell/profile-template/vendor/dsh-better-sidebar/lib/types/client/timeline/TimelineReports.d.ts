/**
 * Structured 2-Column Chronological Stream (`时间脉络` — `v6`):
 *
 * - Day section dividers (`12月2日 周三 ────────`)
 * - Fixed 44px left time gutter (`20:40` / `58s`) + crisp 1px border-l2 spine
 *   with type-differentiated markers (filled dot = Report, square = Milestone, ring = Discussion)
 * - Three visually distinct single-layer surfaces (zero boxes inside boxes):
 *   1. Report Card (`bg-layer-1` + `1px border-l2`): header with cadence badge (`4h`/`1h`/`15m`)
 *      + tool count, clean summary body, and an always-inspectable Rollup Hierarchy footer
 *      (`查看下级汇总: 1h · 15m`) so the 4h → 1h → 15m hierarchy is visible & navigable on demand
 *   2. Task Milestone Block (`bg-base` + `1px border-l1`): leaf-only progress list with
 *      interactive `展开其余 N 项` toggle
 *   3. Discussion Card (`bg-base` + `1px border-l1` + left quote bar): target + status + Q&A preview
 */
import { type ReactNode } from 'react';
import { type ChronicleFilter } from './chronicle-model.ts';
import { type TimelineAnnotationTarget, type TimelineSettings, type TimelineView } from './model.ts';
export interface TimelineReportsProps {
    view: TimelineView;
    settings: TimelineSettings;
    now: number;
    chronicleFilter: ChronicleFilter;
    levelFilter: 'all' | number;
    showNoActivity: boolean;
    onChronicleFilterChange: (filter: ChronicleFilter) => void;
    onLevelFilterChange: (filter: 'all' | number) => void;
    onShowNoActivityChange: (show: boolean) => void;
    onSelectReport: (reportId: string) => void;
    onSelectTask: (treeId: string, taskId: string) => void;
    onSelectTarget: (target: TimelineAnnotationTarget) => void;
}
export declare function TimelineReports({ view, settings, now, chronicleFilter, levelFilter, showNoActivity, onChronicleFilterChange, onLevelFilterChange, onShowNoActivityChange, onSelectReport, onSelectTask, onSelectTarget, }: TimelineReportsProps): ReactNode;
