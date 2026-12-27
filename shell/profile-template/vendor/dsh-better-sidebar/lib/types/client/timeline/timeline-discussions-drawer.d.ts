import type { ReactNode } from 'react';
import type { TimelineAnnotationTarget, TimelineView } from './model.ts';
export interface TimelineDiscussionsDrawerProps {
    view: TimelineView;
    open: boolean;
    onToggleOpen: (open: boolean) => void;
    onSelectTarget: (target: TimelineAnnotationTarget) => void;
}
export declare function TimelineDiscussionsDrawer({ view, open, onToggleOpen, onSelectTarget, }: TimelineDiscussionsDrawerProps): ReactNode;
