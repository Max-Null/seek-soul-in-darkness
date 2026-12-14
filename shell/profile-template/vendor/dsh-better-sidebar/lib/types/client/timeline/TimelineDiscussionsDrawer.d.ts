/**
 * Collapsible bottom Discussions Drawer modeled directly on `JobsDrawer.tsx`.
 * Uses Sidebar unified `ActionButton`, `Chip`, and `StatusBadge`.
 */
import { type ReactNode } from 'react';
import { type TimelineAnnotationTarget, type TimelineView } from './model.ts';
export interface TimelineDiscussionsDrawerProps {
    view: TimelineView;
    open: boolean;
    onToggleOpen: (open: boolean) => void;
    onSelectTarget: (target: TimelineAnnotationTarget) => void;
}
export declare function TimelineDiscussionsDrawer({ view, open, onToggleOpen, onSelectTarget, }: TimelineDiscussionsDrawerProps): ReactNode;
