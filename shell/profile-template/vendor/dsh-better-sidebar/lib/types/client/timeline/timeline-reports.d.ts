import type { ReactNode } from 'react';
import type { ChronicleFilter } from './chronicle-model.ts';
import type { TimelineAnnotationTarget, TimelineSettings, TimelineView } from './model.ts';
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
